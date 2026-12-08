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

/* The keychain side of the bridge, in memory: exactly the contract the native
 * TGamesTicket plugin answers (get / set / remove with a string value). */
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

const ticket = await import(`${ROOT}/www/app/ticket.js`);
const { syncTicket, useTicket, currentTicket, readKeychainTicket, KEYCHAIN_ITEM } = ticket;
const { loadTicket, ticketAt } = await import(`${ROOT}/www/app/entitlement.js`);

const HOUR = 60 * 60 * 1000;
const NOW = Date.parse('2026-12-10T12:00:00+09:00');

function reset() {
  storage.clear();
  delete globalThis.window.Capacitor;
}

test('on the web the ticket lives in localStorage only', async () => {
  reset();
  const started = await useTicket(NOW);
  assert.equal(started.usedAt, NOW);
  assert.ok(loadTicket(), 'the press is stored on the device');
  const again = await useTicket(NOW + HOUR);
  assert.equal(again.usedAt, NOW, 'pressing again never restarts the 72 hours');
  assert.equal(ticketAt(again, NOW + 2 * HOUR).status, 'active');
});

test('on iOS the ticket is mirrored into the Keychain', async () => {
  reset();
  const keychain = fakeKeychain();
  globalThis.window.Capacitor = { isNativePlatform: () => true, Plugins: { TGamesTicket: keychain.plugin } };

  await useTicket(NOW);
  const saved = await readKeychainTicket();
  assert.ok(saved, 'the Keychain item exists');
  assert.equal(saved.usedAt, NOW);
  assert.equal(keychain.items.has(KEYCHAIN_ITEM), true);
});

test('a reinstall cannot hand out a second ticket', async () => {
  reset();
  const keychain = fakeKeychain();
  globalThis.window.Capacitor = { isNativePlatform: () => true, Plugins: { TGamesTicket: keychain.plugin } };
  await useTicket(NOW);

  // Delete the app: localStorage is gone, the Keychain item stays.
  storage.clear();
  assert.equal(currentTicket(), null);

  const restored = await syncTicket();
  assert.ok(restored, 'the ticket came back from the Keychain');
  assert.equal(restored.usedAt, NOW);
  assert.equal(ticketAt(restored, NOW + HOUR).status, 'active');
  assert.ok(loadTicket(), 'and the local copy is written back');

  // Pressing again after the restore must not start a new ticket.
  const again = await useTicket(NOW + HOUR);
  assert.equal(again.usedAt, NOW);
});

test('an expired ticket comes back as spent, not as a fresh one', async () => {
  reset();
  const keychain = fakeKeychain();
  globalThis.window.Capacitor = { isNativePlatform: () => true, Plugins: { TGamesTicket: keychain.plugin } };
  await useTicket(NOW);
  storage.clear();

  const restored = await syncTicket();
  assert.equal(ticketAt(restored, NOW + 73 * HOUR).status, 'expired');
  const again = await useTicket(NOW + 73 * HOUR);
  assert.equal(again.usedAt, NOW, 'a spent ticket is never replaced');
  assert.equal(ticketAt(again, NOW + 74 * HOUR).status, 'expired');
});

test('a device that used the ticket before the Keychain existed is copied into it', async () => {
  reset();
  const keychain = fakeKeychain();
  globalThis.window.Capacitor = { isNativePlatform: () => true, Plugins: { TGamesTicket: keychain.plugin } };
  await useTicket(NOW); // local only
  keychain.items.clear();

  const merged = await syncTicket();
  assert.equal(merged.usedAt, NOW);
  assert.ok(keychain.items.get(KEYCHAIN_ITEM), 'the local ticket is pushed to the Keychain');
});

test('a broken Keychain value is ignored, not trusted', async () => {
  reset();
  const keychain = fakeKeychain();
  keychain.items.set(KEYCHAIN_ITEM, '{not json');
  globalThis.window.Capacitor = { isNativePlatform: () => true, Plugins: { TGamesTicket: keychain.plugin } };

  const synced = await syncTicket();
  assert.equal(synced, null, 'nothing is restored from junk');
  const started = await useTicket(NOW);
  assert.equal(started.usedAt, NOW, 'and the device still gets its ticket');
});

test('a failing Keychain write still counts the press locally', async () => {
  reset();
  const broken = {
    get: async () => ({ value: null }),
    set: async () => { throw new Error('keychain locked'); }
  };
  globalThis.window.Capacitor = { isNativePlatform: () => true, Plugins: { TGamesTicket: broken } };

  const started = await useTicket(NOW);
  assert.equal(started.usedAt, NOW);
  assert.equal(loadTicket().usedAt, NOW, 'the local copy is the guarantee for this device');
});
