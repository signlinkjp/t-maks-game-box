import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WWW = join(ROOT, 'www');
const read = (path) => readFile(path, 'utf8');

const shared = await read(join(WWW, 'licenses.txt'));
const ios = await read(join(WWW, 'licenses-ios.txt'));
const android = await read(join(WWW, 'licenses-android.txt'));
const lobby = await read(join(WWW, 'app', 'lobby.js'));
const catalog = JSON.parse(await read(join(ROOT, 'catalog', 'catalog.json')));

const playable = catalog.games.filter((game) => game.status === 'playable');

test('the shared licence text names no other mobile platform or store', () => {
  assert.doesNotMatch(shared, /Android|Google Play|StoreKit/i);
});

test('the shared licence text lists exactly the games that ship', () => {
  for (const game of playable) {
    assert.ok(shared.includes(game.title), `${game.title} is credited`);
  }
  // A title that is still "coming soon" is not in the box, so it is not listed.
  for (const game of catalog.games.filter((entry) => entry.status !== 'playable')) {
    assert.ok(!shared.includes(game.title), `${game.title} has not shipped yet`);
  }
});

test('the iOS sheet carries the Apple frameworks and no Android library', () => {
  assert.match(ios, /StoreKit 2/);
  assert.doesNotMatch(ios, /Android|Google Play/i);
});

test('the Android sheet carries the Play libraries and no Apple framework', () => {
  assert.match(android, /AndroidX libraries/);
  assert.match(android, /Google Play Billing Library/);
  assert.doesNotMatch(android, /StoreKit/);
});

test('the lobby adds only the running platform\'s file', () => {
  assert.match(lobby, /PLATFORM_LICENSES = \{ ios: 'licenses-ios\.txt', android: 'licenses-android\.txt' \}/);
  assert.match(lobby, /function readerPlatform\(\)/);
  assert.match(lobby, /kind === 'android' \? 'android' : 'ios'/);
  assert.match(lobby, /fetch\('licenses\.txt'/);
  assert.match(lobby, /fetch\(PLATFORM_LICENSES\[wanted\]/);
});

test('the licence text is rendered as a page, not a raw text dump', () => {
  assert.match(lobby, /function textReaderHtml\(/);
  assert.match(lobby, /white-space:pre-wrap/);
  assert.match(lobby, /frame\.srcdoc = textReaderHtml\(text\)/);
  // The settings row still uses the reader link the iOS test looks for.
  assert.match(lobby, /href="licenses\.txt" data-reader="licenses"/);
  assert.match(lobby, /if \(reader\.getAttribute\('data-reader'\) === 'licenses'\)/);
});
