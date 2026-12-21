#!/usr/bin/env node
/**
 * Verifies what the packer produced. Run after `npm run pack`; CI runs it too.
 *
 *   node scripts/check-pack.mjs
 *
 * Fails on: a missing bridge, an absolute path that would break under
 * games/{id}/, a referenced file that is not there, a service worker,
 * history.pushState, a missing/short manifest entry, a game over the size cap.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WWW = join(ROOT, 'www');
const GAMES = join(WWW, 'games');
const MAX_GAME_BYTES = 60 * 1024 * 1024; // a single game must stay far under Play's 200MB

const problems = [];
const report = [];
const catalog = JSON.parse(await readFile(join(ROOT, 'catalog/catalog.json'), 'utf8'));
const manifest = JSON.parse(await readFile(join(WWW, 'build-manifest.json'), 'utf8'));

const TEXT = new Set(['.html', '.htm', '.css', '.js', '.mjs', '.json', '.svg', '.txt']);

async function listFiles(dir) {
  const out = [];
  async function walk(current) {
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) await walk(full);
      else out.push(full);
    }
  }
  await walk(dir);
  return out;
}

const packed = (await readdir(GAMES, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name);
const playable = catalog.games.filter((g) => g.status === 'playable');
const expected = new Set(playable.map((g) => g.id));

for (const id of playable.map((g) => g.id)) {
  if (!packed.includes(id)) problems.push(`missing folder: www/games/${id} (playable in catalog but not packed)`);
}
for (const id of packed) {
  if (!expected.has(id)) problems.push(`www/games/${id} is packed but not playable in the catalog`);
}

const idPattern = /^(linezap|kachi|janken|eleven|code-duel|ice-wolf|dorokei|shootout|iai|monblo|stress-blast|pento-atlas|pento-dogs|pento-cats|tono|pento-vehicles|english-puzzle|five-punch|puzdebi|pazspin|pento-birds|pento-dinos|tiltotil)$/;

const ATTR = /\b(?:src|href)\s*=\s*["']([^"']+)["']/gi;
// A bare `url(...)` inside prose or a function named `qrUrl(code)` is not a
// stylesheet reference, so the name must stand alone.
const CSS_URL = /(?<![-\w])url\(\s*["']?([^"')]+)["']?\s*\)/gi;
// Only a real import/export statement names a module; the word "from" also
// appears in comments and in ordinary comparisons (from === self).
const JS_FROM = /\b(?:import|export)\s[^;]*?\bfrom\s*["']([^"']+)["']/g;
const JS_SIDE_EFFECT_IMPORT = /^\s*import\s*["']([^"']+)["']/gm;
const JS_IMPORT = /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g;

function isExternal(ref) {
  return /^(https?:|data:|blob:|mailto:|tel:|javascript:|#|about:)/i.test(ref) || ref.startsWith('//');
}

function resolveRef(file, ref) {
  const clean = ref.split('#')[0].split('?')[0];
  if (!clean) return null;
  if (clean.startsWith('/')) return { absolute: clean };
  return { path: resolve(dirname(file), clean) };
}

for (const id of packed) {
  const game = catalog.games.find((entry) => entry.id === id) || {};
  if (!idPattern.test(id)) problems.push(`${id}: folder name is not a known game id`);
  const dir = join(GAMES, id);
  const files = await listFiles(dir);
  const textFiles = files.filter((f) => TEXT.has(extname(f).toLowerCase()));

  const entryPath = join(dir, 'index.html');
  if (!existsSync(entryPath)) {
    problems.push(`${id}: index.html missing`);
    continue;
  }
  const entry = await readFile(entryPath, 'utf8');
  if (!entry.includes('tgb-game.js')) problems.push(`${id}: tgb-game.js not injected`);
  if (!entry.includes('shared/bridge.js')) problems.push(`${id}: shared/bridge.js not injected`);
  const firstScript = entry.indexOf('<script');
  const bridgeAt = entry.indexOf('shared/bridge.js');
  if (bridgeAt < 0 || bridgeAt < firstScript) {
    problems.push(`${id}: bridge is not the first script`);
  }
  if (!/viewport-fit=cover/.test(entry)) problems.push(`${id}: viewport-fit=cover missing (edge-to-edge)`);

  // A multi-screen game lists its other pages (ICE WOLF: 2d/, 3d/) as bridge
  // pages. Each must carry the bridge first, with the paths for its depth.
  for (const relative of game.bridgePages || []) {
    const pagePath = join(dir, relative);
    if (!existsSync(pagePath)) {
      problems.push(`${id}: bridge page missing: ${relative}`);
      continue;
    }
    const page = await readFile(pagePath, 'utf8');
    const depth = relative.split('/').length - 1;
    const wantConfig = `${'../'.repeat(depth)}tgb-game.js`;
    const wantBridge = `${'../'.repeat(depth + 2)}shared/bridge.js`;
    if (!page.includes(`src="${wantConfig}"`)) problems.push(`${id}/${relative}: ${wantConfig} not injected`);
    if (!page.includes(`src="${wantBridge}"`)) problems.push(`${id}/${relative}: ${wantBridge} not injected`);
    const pageFirstScript = page.indexOf('<script');
    const pageBridge = page.indexOf('shared/bridge.js');
    if (pageBridge < 0 || pageBridge < pageFirstScript) problems.push(`${id}/${relative}: bridge is not the first script`);
    if (!/viewport-fit=cover/.test(page)) problems.push(`${id}/${relative}: viewport-fit=cover missing (edge-to-edge)`);
  }

  let bytes = 0;
  for (const file of files) bytes += (await stat(file)).size;
  if (bytes > MAX_GAME_BYTES) problems.push(`${id}: ${(bytes / 1048576).toFixed(1)}MB exceeds the per-game cap`);

  for (const file of textFiles) {
    const text = await readFile(file, 'utf8');
    const rel = relative(dir, file);

    if (/serviceWorker\s*\.\s*register/.test(text)) problems.push(`${id}/${rel}: registers a service worker`);
    if (/history\s*\.\s*pushState/.test(text) && !game.allowsPushState) {
      problems.push(`${id}/${rel}: uses history.pushState without declaring allowsPushState in the catalog`);
    }

    const refs = [];
    if (/\.(html?|css|svg)$/i.test(file)) {
      for (const match of text.matchAll(ATTR)) refs.push(match[1]);
      for (const match of text.matchAll(CSS_URL)) refs.push(match[1]);
    }
    if (/\.(m?js)$/i.test(file)) {
      for (const match of text.matchAll(ATTR)) refs.push(match[1]);
      for (const match of text.matchAll(JS_FROM)) refs.push(match[1]);
      for (const match of text.matchAll(JS_SIDE_EFFECT_IMPORT)) refs.push(match[1]);
      for (const match of text.matchAll(JS_IMPORT)) refs.push(match[1]);
    }
    for (const ref of refs) {
      if (isExternal(ref)) continue;
      // Template literals and encoded values are built at runtime; checking them
      // as paths only produces noise.
      if (ref.includes('${') || ref.includes('%')) continue;
      const clean = ref.split('#')[0].split('?')[0];
      if (!clean) continue;
      if (/^(?:\.\.\/)+shared\/bridge\.js$/.test(clean)) continue; // the bridge itself (one level up per folder)
      // A bare module specifier (import("module") in a Node-only branch of a
      // shipped library) names a runtime built-in, not a file in the folder.
      if (!/^[./]/.test(clean)) continue;
      if (clean.startsWith('/')) {
        problems.push(`${id}/${rel}: absolute path "${ref}" would escape games/${id}/`);
        continue;
      }
      // A reference inside a JS string is usually inserted into the document, so
      // it resolves against the page, not against the module: the game root for
      // the entry, and the folder of each bridge page (2d/, 3d/) for a script
      // those pages share, such as ICE WOLF's mode-return.js.
      const candidates = [resolve(dirname(file), clean), resolve(dir, clean)];
      for (const page of game.bridgePages || []) candidates.push(resolve(dirname(join(dir, page)), clean));
      const inside = candidates.filter((candidate) => candidate.startsWith(dir));
      if (!inside.length) {
        problems.push(`${id}/${rel}: "${ref}" points outside the game folder`);
        continue;
      }
      if (!inside.some((candidate) => existsSync(candidate))) {
        problems.push(`${id}/${rel}: missing file for "${ref}"`);
      }
    }
  }
  const entryManifest = manifest.games && manifest.games[id];
  if (!entryManifest) {
    problems.push(`${id}: no build-manifest entry`);
  } else {
    const drift = Math.abs((entryManifest.bytes || 0) - bytes);
    if (drift > 1024) problems.push(`${id}: manifest says ${entryManifest.bytes} bytes, disk has ${bytes} — re-run pack`);
    if (!entryManifest.sha256) problems.push(`${id}: manifest entry has no hash`);
  }

  report.push({ id, files: files.length, bytes });
}

// The lobby itself.
for (const required of ['index.html', 'privacy.html', 'licenses.txt', 'app/lobby.js', 'app/lobby.css', 'app/i18n-data.js', 'shared/bridge.js', 'brand/feature.webp', 'brand/icon-192.png']) {
  if (!existsSync(join(WWW, required))) problems.push(`lobby file missing: www/${required}`);
}
const lobbyHtml = await readFile(join(WWW, 'index.html'), 'utf8');
if (!/viewport-fit=cover/.test(lobbyHtml)) problems.push('lobby: viewport-fit=cover missing');

// The privacy policy is built into the bundle and must match its source.
const policySource = await readFile(join(ROOT, 'privacy.html'), 'utf8');
const policyShipped = await readFile(join(WWW, 'privacy.html'), 'utf8');
if (policyShipped !== policySource) problems.push('www/privacy.html is stale — run npm run build:privacy');
if (!/プライバシーポリシー/.test(policyShipped) || !/Privacy Policy/.test(policyShipped)) {
  problems.push('www/privacy.html is not bilingual');
}

// Icons for every catalog entry.
for (const game of catalog.games) {
  if (!existsSync(join(WWW, game.icon))) problems.push(`icon missing for ${game.id}: www/${game.icon}`);
}

// Catalog sanity.
const ids = new Set();
for (const game of catalog.games) {
  if (ids.has(game.id)) problems.push(`duplicate game id: ${game.id}`);
  ids.add(game.id);
  if (!game.title || !game.orientation || !game.entry) problems.push(`${game.id}: incomplete catalog entry`);
  if (!['free', 'box'].includes(game.tier)) problems.push(`${game.id}: tier must be free or box`);
}

report.sort((a, b) => b.bytes - a.bytes);
console.log('packed games:');
for (const row of report) console.log(`  ${row.id.padEnd(12)} ${(row.bytes / 1024).toFixed(0).padStart(6)} KB  ${row.files} files`);
console.log(`  ${'TOTAL'.padEnd(12)} ${(report.reduce((s, r) => s + r.bytes, 0) / 1024 / 1024).toFixed(2)} MB`);

if (problems.length) {
  console.error(`\ncheck-pack: ${problems.length} problem(s)`);
  for (const problem of problems.slice(0, 60)) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log('\ncheck-pack: OK');
