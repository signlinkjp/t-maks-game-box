import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    clear: () => map.clear(),
    key: (index) => [...map.keys()][index] ?? null,
    get length() { return map.size; }
  };
}

function fakeKeychain() {
  const items = new Map();
  return {
    items,
    plugin: {
      get: async ({ key }) => ({ key, value: items.has(key) ? items.get(key) : null }),
      set: async ({ key, value }) => { items.set(key, String(value)); return { ok: true }; },
      remove: async ({ key }) => { items.delete(key); return { ok: true }; }
    }
  };
}

const storage = memoryStorage();
globalThis.window = { localStorage: storage };

const reward = await import(`${ROOT}/www/app/reward.js`);
const { REWARD_KEY, REWARD_ITEM, currentReward, syncReward, useReward, bestTicket, rewardReady, stampsComplete } = reward;
const { loadTicket, saveTicket, ticketAt, accessFor, beginTicket } = await import(`${ROOT}/www/app/entitlement.js`);

const HOUR = 60 * 60 * 1000;
// Wall-clock "now": every record below is relative to it, so the suite does
// not turn into a failure once a fixed date slips into the past.
const NOW = Date.now();

function reset() {
  storage.clear();
  delete globalThis.window.Capacitor;
}

function summary(done) {
  return { stamps: [1, 2, 3, 4, 5].map((n) => ({ id: `s${n}`, done: done > n - 1, progress: 'x/y' })) };
}

test('the reward is earned by five stamps and by nothing less', () => {
  assert.equal(stampsComplete(summary(5)), true);
  assert.equal(stampsComplete(summary(4)), false);
  assert.equal(stampsComplete(null), false);
  assert.equal(rewardReady(summary(5), null), true, 'earned and untouched');
  const used = { version: 1, usedAt: NOW - HOUR, expiresAt: NOW + 71 * HOUR, source: 'device' };
  assert.equal(rewardReady(summary(5), used), false, 'already pressed');
});

test('the reward ticket is one per device and starts its own 72 hours', async () => {
  reset();
  const started = await useReward(NOW);
  assert.equal(started.usedAt, NOW);
  assert.equal(started.expiresAt, NOW + 72 * HOUR);
  assert.ok(loadTicket(REWARD_KEY), 'the press is stored on the device');

  const again = await useReward(NOW + 5 * HOUR);
  assert.equal(again.usedAt, NOW, 'pressing again never restarts the reward');
  assert.equal(ticketAt(again, NOW + 2 * HOUR).status, 'active');
});

test('the reward keeps its own storage key, apart from the one-shot ticket', async () => {
  reset();
  saveTicket(beginTicket(NOW));
  await useReward(NOW + 12 * HOUR);
  assert.notEqual(loadTicket().usedAt, loadTicket(REWARD_KEY).usedAt);
  assert.equal(ticketAt(loadTicket(REWARD_KEY), NOW + 13 * HOUR).status, 'active');
});

test('on iOS the reward is mirrored into its own Keychain item', async () => {
  reset();
  const keychain = fakeKeychain();
  globalThis.window.Capacitor = { Plugins: { TGamesTicket: keychain.plugin } };

  await useReward(NOW);
  assert.ok(keychain.items.has(REWARD_ITEM), 'the reward has its own Keychain item');
  const stored = JSON.parse(keychain.items.get(REWARD_ITEM));
  assert.equal(stored.usedAt, NOW);

  // A reinstall: local storage is empty, the Keychain copy is the truth.
  storage.clear();
  const restored = await syncReward();
  assert.equal(restored.usedAt, NOW, 'the reward is not handed out twice after a reinstall');
  assert.equal(ticketAt(restored, NOW + HOUR).status, 'active');
});

test('a broken Keychain value does not unlock a second reward', async () => {
  reset();
  const keychain = fakeKeychain();
  keychain.items.set(REWARD_ITEM, '{not json');
  globalThis.window.Capacitor = { Plugins: { TGamesTicket: keychain.plugin } };
  const merged = await syncReward();
  assert.equal(merged, null);
  assert.equal(currentReward(), null);
});

test('PRO follows whichever ticket ends last', () => {
  const oneShot = { version: 1, usedAt: NOW, expiresAt: NOW + 10 * HOUR, source: 'device' };
  const rewardLong = { version: 1, usedAt: NOW, expiresAt: NOW + 60 * HOUR, source: 'device' };
  assert.equal(bestTicket(oneShot, rewardLong).expiresAt, rewardLong.expiresAt);
  assert.equal(bestTicket(rewardLong, oneShot).expiresAt, rewardLong.expiresAt);
  assert.equal(bestTicket(oneShot, null).expiresAt, oneShot.expiresAt);
  // Nothing running: the one-shot record still wins so "spent" reads as spent.
  const spent = { version: 1, usedAt: NOW - 100 * HOUR, expiresAt: NOW - 28 * HOUR, source: 'device' };
  assert.equal(bestTicket(spent, null), spent);
  assert.equal(ticketAt(bestTicket(spent, null)).status, 'expired');
});

test('the reward opens a box title in PRO without the pass', () => {
  const game = { id: 'pento-dogs', tier: 'box', status: 'playable', addedAt: null };
  const rewardTicket = { version: 1, usedAt: NOW, expiresAt: NOW + 72 * HOUR, source: 'device' };
  const access = accessFor(game, { unlocked: false, ticket: bestTicket(null, rewardTicket) });
  assert.equal(access.kind, 'ticket');
  assert.equal(access.pro, true);
});
