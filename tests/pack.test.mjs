import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORKSPACE = resolve(ROOT, '..', '..');
const WWW = join(ROOT, 'www');
const catalog = JSON.parse(await readFile(join(ROOT, 'catalog/catalog.json'), 'utf8'));
const manifest = JSON.parse(await readFile(join(WWW, 'build-manifest.json'), 'utf8'));
const playable = catalog.games.filter((game) => game.status === 'playable');

test('check-pack passes on the built output', async () => {
  const { stdout } = await run(process.execPath, [join(ROOT, 'scripts/check-pack.mjs')], { cwd: ROOT });
  assert.match(stdout, /check-pack: OK/);
});

test('every playable title has a packed folder and a manifest row', async () => {
  for (const game of playable) {
    const info = await stat(join(WWW, 'games', game.id, 'index.html'));
    assert.ok(info.size > 0, `${game.id} index.html`);
    assert.ok(manifest.games[game.id], `${game.id} manifest row`);
    assert.ok(manifest.games[game.id].sha256, `${game.id} hash`);
  }
  assert.equal(Object.keys(manifest.games).length, playable.length);
});

test('the bridge is the first script of every game, before its own code', async () => {
  for (const game of playable) {
    const html = await readFile(join(WWW, 'games', game.id, 'index.html'), 'utf8');
    const sources = [...html.matchAll(/<script[^>]*\ssrc\s*=\s*["']([^"']+)["']/gi)].map((match) => match[1]);
    const configAt = sources.indexOf('tgb-game.js');
    const bridgeAt = sources.indexOf('../../shared/bridge.js');
    assert.equal(configAt, 0, `${game.id}: config is the first script`);
    assert.equal(bridgeAt, 1, `${game.id}: bridge is the second script`);
    if (game.id !== 'eleven') {
      const inlineAt = html.search(/<script(?![^>]*\ssrc=)/i);
      const bridgeTagAt = html.indexOf('shared/bridge.js');
      if (inlineAt >= 0) assert.ok(inlineAt > bridgeTagAt, `${game.id}: inline game script runs after the bridge`);
    }
  }
});

test('each game config carries its PRO seed and settings map', async () => {
  const sources = {
    linezap: ['flip10.pro.v1', 'flip10.settings.v1'],
    kachi: ['kachi.b1.v1'],
    eleven: ['elevenProEntitled', 'elevenPrimaryLanguage']
  };
  for (const [id, needles] of Object.entries(sources)) {
    const config = await readFile(join(WWW, 'games', id, 'tgb-game.js'), 'utf8');
    for (const needle of needles) assert.ok(config.includes(needle), `${id} config mentions ${needle}`);
    assert.match(config, /window\.__TGB_GAME__ = \{/);
  }
});

test('PENTO ATLAS got its audited preview patches', async () => {
  const html = await readFile(join(WWW, 'games/pento-atlas/index.html'), 'utf8');
  assert.ok(html.includes('let previewPro=true'), 'PRO is on in the box');
  assert.ok(!html.includes('FREEに戻す'), 'the development toggle text is gone');
  assert.ok(!html.includes("PREVIEW_BUILD?'PRO · PREVIEW':'PRO'"), 'no preview label');
  assert.ok(html.includes('解放パスに含まれています。'), 'player-facing copy replaced');
  assert.ok(manifest.games['pento-atlas'].patchesApplied >= 4);
});

test('the lobby files the app needs at runtime are present', async () => {
  for (const file of ['index.html', 'catalog.json', 'manifest.webmanifest', 'licenses.txt', 'app/lobby.js', 'app/lobby.css', 'app/entitlement.js', 'app/billing.js', 'app/store.js', 'app/i18n-data.js', 'shared/bridge.js', 'brand/feature.webp', 'brand/icon-192.png']) {
    assert.ok(existsSync(join(WWW, file)), `www/${file}`);
  }
  const published = JSON.parse(await readFile(join(WWW, 'catalog.json'), 'utf8'));
  assert.equal(published.games.length, 22);
  for (const game of published.games) {
    assert.ok(game.status, 'the lobby needs the packing status');
    assert.ok(!game.proSeed, 'PRO seeds must not leak into the public catalog');
    assert.ok(!game.source, 'source paths must not leak into the public catalog');
  }
});

test('the source game repositories were not modified', async (t) => {
  // Only the sources this build actually copied from. Other repositories in the
  // workspace belong to ongoing work and are not this build's business.
  const repos = new Map(); // repo root -> the folders this build copied from
  for (const game of playable) {
    if (!game.source || !game.source.localPath) continue;
    // walk up to the repository root (first folder that contains .git)
    let dir = resolve(WORKSPACE, game.source.localPath);
    for (let i = 0; i < 4; i += 1) {
      if (existsSync(join(dir, '.git'))) {
        if (!repos.has(dir)) repos.set(dir, new Set());
        // A source folder that is the repository root itself ('') would be an
        // empty pathspec, which git refuses; '.' says the same thing.
        repos.get(dir).add(relative(dir, resolve(WORKSPACE, game.source.localPath)) || '.');
        break;
      }
      dir = dirname(dir);
    }
  }
  if (!repos.size) {
    t.skip('no git repositories under work/ (copied working folders)');
    return;
  }
  for (const [repo, folders] of repos) {
    const { stdout } = await run('git', ['status', '--porcelain', '--', ...[...folders]], { cwd: repo });
    // Only the folder this build copied from is this build's business: other
    // work in the same repository (a dictionary rewrite, a docs file) is not.
    // Untracked files (`??`) are left by that other work, and the packer only
    // reads; a change to a tracked file under the source folder is the failure.
    const tracked = stdout.split('\n').filter((line) => line.trim() && !line.startsWith('??'));
    assert.deepEqual(tracked, [], `${repo} has changes to tracked files under ${[...folders].join(', ')}`);
  }
});
