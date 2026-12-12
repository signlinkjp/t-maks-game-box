#!/usr/bin/env node
/**
 * Security / external-communication scan of the packed box.
 *
 *   node tools/security-scan.mjs            # summary
 *   node tools/security-scan.mjs --json     # machine-readable
 *
 * The release checklist asks two things of every build, for every title:
 *   1. nothing outside the app is contacted except the online play a title
 *      declares (catalog `online: true`), and every one of those contacts is
 *      TLS;
 *   2. no secret that belongs on a server ships in the client (a store key, a
 *      service-role key, a private token).
 *
 * Only code that can actually make a request is counted — a URL in a comment,
 * an SVG namespace (http://www.w3.org/2000/svg), a credit link the player taps
 * (an <a href>) or the store URL the bridge writes all appear in a packed game
 * without ever being fetched by it. The patterns below are the request forms:
 * fetch(), XMLHttpRequest.open(), WebSocket(), EventSource(), sendBeacon(),
 * dynamic import(), and the loading attributes <script src>, <img src>,
 * <link href> (stylesheet/preconnect/dns-prefetch), <iframe src>, <audio>/<video src>.
 *
 * A publishable Supabase key (`sb_publishable_…`) or its project URL is not a
 * secret: it is designed to sit in a client and the Realtime channels it opens
 * carry no database rows. It is listed for the record, never failed.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, resolve, dirname, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WWW = join(ROOT, 'www');
const GAMES = join(WWW, 'games');
const asJson = process.argv.includes('--json');

const catalog = JSON.parse(await readFile(join(ROOT, 'catalog', 'catalog.json'), 'utf8'));
const online = new Map(catalog.games.map((game) => [game.id, Boolean(game.online)]));

const TEXT = new Set(['.html', '.htm', '.js', '.mjs', '.css', '.json', '.txt', '.svg', '.webmanifest']);
const LOOPBACK = /^(?:https?|wss?):\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?/i;

const REQUEST_PATTERNS = [
  { kind: 'fetch', re: /\bfetch\s*\(\s*[`'"]([^`'"]{4,300})[`'"]/g },
  { kind: 'xhr', re: /\.open\s*\(\s*[`'"](?:GET|POST|PUT|PATCH|DELETE)[`'"]\s*,\s*[`'"]([^`'"]{4,300})[`'"]/gi },
  { kind: 'websocket', re: /new\s+(?:WebSocket|EventSource)\s*\(\s*[`'"]([^`'"]{4,300})[`'"]/g },
  { kind: 'beacon', re: /sendBeacon\s*\(\s*[`'"]([^`'"]{4,300})[`'"]/g },
  { kind: 'import', re: /\bimport\s*\(\s*[`'"]([^`'"]{4,300})[`'"]/g },
  { kind: 'html-src', re: /<(?:script|img|iframe|audio|video|source)\b[^>]*\bsrc\s*=\s*["']((?:https?:)?\/\/[^"']{4,300})["']/gi },
  { kind: 'html-link', re: /<link\b[^>]*\bhref\s*=\s*["']((?:https?:)?\/\/[^"']{4,300})["']/gi }
];

const PRIVATE_PATTERNS = [
  { name: 'supabase service_role JWT', re: /\bservice_role\b/ },
  { name: 'JWT-like bearer token', re: /\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}\b/ },
  { name: 'secret key name', re: /\b(?:secret[_-]?key|private[_-]?key|api[_-]?secret)\b/i },
  { name: 'OpenAI-style key', re: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{30,}\b/ },
  { name: 'private key block', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'Apple ASC credentials', re: /\bAPPLE_(?:KEY_ID|ISSUER_ID|TEAM_ID)\b/ }
];

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

const findings = [];
const notes = [];
const hostsByGame = {};
const linksByGame = {};

for (const file of await walk(GAMES)) {
  if (!TEXT.has(extname(file).toLowerCase())) continue;
  if ((await stat(file)).size > 12 * 1024 * 1024) continue;
  const text = await readFile(file, 'utf8');
  const rel = relative(WWW, file).split('\\').join('/');
  const gameId = rel.split('/')[1];

  for (const pattern of REQUEST_PATTERNS) {
    for (const match of text.matchAll(pattern.re)) {
      let url = match[1];
      if (url.startsWith('//')) url = `https:${url}`;
      if (!/^[a-z]+:/i.test(url)) continue; // a relative path stays inside the app
      if (LOOPBACK.test(url)) continue;
      hostsByGame[gameId] = [...new Set([...(hostsByGame[gameId] || []), new URL(url).host])];
      if (/^(?:http|ws):/i.test(url)) {
        findings.push({ kind: `cleartext-${pattern.kind}`, game: gameId, file: rel, detail: url.slice(0, 120) });
      }
    }
  }

  // Links the player taps are not requests. Listed so the report can say so.
  for (const match of text.matchAll(/<a\b[^>]*\bhref\s*=\s*["']((?:https?:)?\/\/[^"']+)["']/gi)) {
    const url = match[1].startsWith('//') ? `https:${match[1]}` : match[1];
    linksByGame[gameId] = [...new Set([...(linksByGame[gameId] || []), new URL(url).host])];
  }

  for (const rule of PRIVATE_PATTERNS) {
    if (rule.re.test(text)) findings.push({ kind: 'private-key-pattern', game: gameId, file: rel, detail: rule.name });
  }

  if (online.get(gameId) === false && hostsByGame[gameId]?.length) {
    findings.push({ kind: 'network-in-offline-title', game: gameId, file: rel, detail: hostsByGame[gameId].join(', ') });
  }
}

for (const file of await walk(WWW)) {
  if (!TEXT.has(extname(file).toLowerCase()) || (await stat(file)).size > 4 * 1024 * 1024) continue;
  const text = await readFile(file, 'utf8');
  for (const match of text.matchAll(/sb_publishable_[A-Za-z0-9_-]{10,}/g)) {
    const note = `publishable key present: ${match[0].slice(0, 18)}…`;
    if (!notes.includes(note)) notes.push(note);
  }
}

const payload = { findings, notes, hostsByGame, linksByGame };
if (asJson) {
  console.log(JSON.stringify(payload, null, 2));
} else {
  console.log('hosts a packed game actually requests');
  if (!Object.keys(hostsByGame).length) console.log('  (none)');
  for (const [id, hosts] of Object.entries(hostsByGame).sort()) {
    console.log(`  ${id.padEnd(16)} ${hosts.sort().join(', ')}`);
  }
  console.log('\nhosts only reached when the player taps a link');
  if (!Object.keys(linksByGame).length) console.log('  (none)');
  for (const [id, hosts] of Object.entries(linksByGame).sort()) {
    console.log(`  ${id.padEnd(16)} ${hosts.sort().join(', ')}`);
  }
  for (const note of notes) console.log(`\nnote: ${note}`);
  if (findings.length) {
    console.log('\nfindings');
    for (const finding of findings) {
      console.log(`  FAIL ${finding.kind}  ${finding.game}  ${finding.file}  ${finding.detail}`);
    }
  } else {
    console.log('\nsecurity-scan: OK (no cleartext request, no private key, no network in an offline title)');
  }
}

process.exitCode = findings.length ? 1 : 0;
