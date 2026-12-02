import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    clear: () => map.clear(),
    key: (index) => [...map.keys()][index] ?? null,
    get length() { return map.size; }
  };
}

globalThis.window = { localStorage: memoryStorage() };
Object.defineProperty(globalThis, 'navigator', { value: { language: 'ja-JP', languages: ['ja-JP', 'en-US'] }, configurable: true });

const store = await import(`${ROOT}/www/app/store.js`);
const { loadSettings, saveSettings, loadRecords, recordsSummary, formatDuration, streakDays, todayKey, KEYS } = store;

const LOCALES = ['ja', 'en', 'ko', 'zh-Hans', 'zh-Hant', 'es', 'fr', 'de', 'pt', 'it', 'hi', 'id'];
const CATALOG = { games: [
  { id: 'linezap', genre: ['puzzle'] },
  { id: 'kachi', genre: ['puzzle'] },
  { id: 'eleven', genre: ['reflex'] },
  { id: 'pento-atlas', genre: ['puzzle'] }
] };

test('settings default to the device language and everything on', () => {
  window.localStorage.clear();
  const settings = loadSettings(LOCALES, 'en');
  assert.equal(settings.language, 'ja');
  assert.equal(settings.sound, true);
  assert.equal(settings.bgm, true);
  assert.equal(settings.vibration, true);
  assert.equal(settings.textSize, 'standard');
});

test('an unknown or corrupted saved language falls back to detection', () => {
  window.localStorage.setItem(KEYS.settings, JSON.stringify({ language: 'xx', textSize: 'huge' }));
  const settings = loadSettings(LOCALES, 'en');
  assert.equal(settings.language, 'ja');
  assert.equal(settings.textSize, 'standard');
});

test('settings are saved as one object', () => {
  const settings = { language: 'en', sound: false, bgm: true, vibration: false, textSize: 'large' };
  saveSettings(settings);
  assert.deepEqual(JSON.parse(window.localStorage.getItem(KEYS.settings)), settings);
});

test('todayKey is local YYYY-MM-DD', () => {
  assert.match(todayKey(new Date(2026, 11, 2)), /^2026-12-02$/);
});

test('streak counts consecutive days ending today', () => {
  const today = new Date();
  const key = (offset) => {
    const d = new Date(today.getTime() - offset * 86400000);
    return todayKey(d);
  };
  assert.equal(streakDays({ [key(0)]: ['a'], [key(1)]: ['b'], [key(2)]: ['c'] }), 3);
  assert.equal(streakDays({ [key(1)]: ['b'] }), 1, 'a streak that ended yesterday still counts');
  assert.equal(streakDays({ [key(2)]: ['b'] }), 0, 'two days without play ends the streak');
  assert.equal(streakDays({}), 0);
});

test('recordsSummary adds up play time, launches and stamps', () => {
  const records = {
    games: {
      linezap: { launches: 3, ms: 90 * 60000, clears: 2 },
      kachi: { launches: 1, ms: 30 * 60000 },
      eleven: { launches: 0, ms: 0 }
    },
    days: { [todayKey()]: ['linezap', 'kachi'] }
  };
  const summary = recordsSummary(records, CATALOG);
  assert.equal(summary.launches, 4);
  assert.equal(summary.totalMs, 120 * 60000);
  assert.equal(summary.playedCount, 2, 'a game with zero launches is not "played"');
  assert.equal(summary.today, 2);
  const first = summary.stamps.find((stamp) => stamp.id === 'first');
  assert.equal(first.done, true);
  const tourist = summary.stamps.find((stamp) => stamp.id === 'tourist');
  assert.equal(tourist.done, false);
  assert.equal(tourist.progress, '2/5');
  const puzzle = summary.stamps.find((stamp) => stamp.id === 'puzzle');
  assert.equal(puzzle.progress, '2/3');
});

test('formatDuration reads like a game timer', () => {
  assert.equal(formatDuration(0), '0m');
  assert.equal(formatDuration(59 * 1000), '0m');
  assert.equal(formatDuration(5 * 60000), '5m');
  assert.equal(formatDuration(65 * 60000), '1h 5m');
  assert.equal(formatDuration(120 * 60000), '2h');
});

test('loadRecords repairs a missing shape', () => {
  window.localStorage.setItem(KEYS.records, '{"games":null}');
  const records = loadRecords();
  assert.deepEqual(records.games, {});
  assert.deepEqual(records.days, {});
});
