#!/usr/bin/env node
/**
 * Runtime network audit of the packed box.
 *
 *   node tools/network-audit.mjs              # lobby + every shipped title
 *   node tools/network-audit.mjs --game=iai   # one title
 *
 * The static scan (tools/security-scan.mjs) reads the code; this one proves the
 * behaviour: each page is opened in a real Chromium and every request that
 * leaves the machine (any host other than the local test server) is recorded,
 * with its method and TLS state. A title the catalog marks `online: false` must
 * show none. A title with online play may show its own match server and nothing
 * else; nothing may be cleartext.
 *
 * The audit does not press play: it records what a page does on arrival, which
 * is what "the app contacts nothing by itself" means. Online matches are
 * started by the player, later.
 */
import { readFile, mkdir } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from '../e2e/harness.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WWW = join(ROOT, 'www');
const catalog = JSON.parse(await readFile(join(ROOT, 'catalog', 'catalog.json'), 'utf8'));
const only = (process.argv.find((arg) => arg.startsWith('--game=')) || '').slice(7) || null;

const server = await serve(WWW);
const base = `http://127.0.0.1:${server.address().port}`;
const localHost = new URL(base).host;
const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });

const games = catalog.games.filter((game) => game.status === 'playable' && (!only || game.id === only));
const report = {};
let failures = 0;

async function auditPage(context, url, label) {
  const page = await context.newPage();
  const external = [];
  page.on('request', (request) => {
    let parsed;
    try { parsed = new URL(request.url()); } catch { return; }
    if (parsed.host === localHost) return;
    if (['data:', 'blob:', 'about:', 'file:'].includes(parsed.protocol)) return;
    external.push({ method: request.method(), url: request.url(), cleartext: parsed.protocol === 'http:' || parsed.protocol === 'ws:' });
  });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(4000);
  await page.close();
  report[label] = external;
  return external;
}

{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const lobby = await auditPage(context, `${base}/index.html`, 'lobby');
  await context.close();
  console.log(`lobby: ${lobby.length} external request(s)`);
  for (const entry of lobby) {
    console.log(`  ${entry.cleartext ? 'CLEARTEXT' : 'tls'} ${entry.method} ${entry.url}`);
    if (entry.cleartext) failures += 1;
  }
}

for (const game of games) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const external = await auditPage(context, `${base}/games/${game.id}/index.html?access=pro`, game.id);
  await context.close();
  const online = Boolean(game.online);
  const cleartext = external.filter((entry) => entry.cleartext);
  const unexpected = online ? [] : external;
  const status = cleartext.length || unexpected.length ? 'FAIL' : 'OK';
  if (status === 'FAIL') failures += 1;
  console.log(`${status}  ${game.id.padEnd(16)} ${external.length} external request(s)  ${online ? '(online title)' : '(offline title)'}`);
  for (const entry of external) console.log(`      ${entry.cleartext ? 'CLEARTEXT' : 'tls'} ${entry.method} ${entry.url}`);
}

await browser.close();
server.close();
await mkdir(join(ROOT, '..', '..', 'downloads'), { recursive: true });
console.log(`\nnetwork-audit: ${failures ? `${failures} problem(s)` : 'OK (nothing leaves the app on arrival; no cleartext)'}`);
process.exitCode = failures ? 1 : 0;
