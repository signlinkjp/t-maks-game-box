import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/* A minimal localStorage so the module can be imported in Node. */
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

globalThis.window = { localStorage: memoryStorage() };

const entitlement = await import(`${ROOT}/www/app/entitlement.js`);
const { accessFor, freeWindowLeft, accessParam, loadTrials, markTrialUsed } = entitlement;

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse('2026-12-10T12:00:00+09:00');

function game(overrides = {}) {
  return {
    id: 'demo',
    tier: 'box',
    status: 'playable',
    addedAt: new Date(NOW).toISOString(),
    freeDays: 7,
    ...overrides
  };
}

test('a free title is always playable and always PRO', () => {
  const access = accessFor(game({ tier: 'free' }), { now: NOW });
  assert.equal(access.kind, 'free');
  assert.equal(access.canPlay, true);
  assert.equal(access.pro, true);
});

test('the box pass overrides every rule', () => {
  const access = accessFor(game({ addedAt: new Date(NOW - 30 * DAY).toISOString() }), { unlocked: true, trials: { demo: { usedAt: NOW } }, now: NOW });
  assert.equal(access.kind, 'unlocked');
  assert.equal(access.canPlay, true);
  assert.equal(access.pro, true);
});

test('a newly added game is open for seven days (168 hours, one week)', () => {
  const oneHourIn = accessFor(game(), { now: NOW + 60 * 60 * 1000 });
  assert.equal(oneHourIn.kind, 'newfree');
  assert.equal(oneHourIn.canPlay, true);
  assert.equal(oneHourIn.pro, false);
  assert.equal(oneHourIn.daysLeft, 7, 'a few hours in still reads as seven days left');

  const sevenDaysIn = accessFor(game(), { now: NOW + 167 * 60 * 60 * 1000 });
  assert.equal(sevenDaysIn.kind, 'newfree');
  assert.equal(sevenDaysIn.daysLeft, 1);

  const justOver = accessFor(game(), { now: NOW + 168 * 60 * 60 * 1000 });
  assert.equal(justOver.kind, 'trial', 'the window closes exactly at 168 hours');
});

test('after the window a free user gets one trial play, then the pass', () => {
  const after = NOW + 169 * 60 * 60 * 1000;
  const trial = accessFor(game(), { now: after });
  assert.equal(trial.kind, 'trial');
  assert.equal(trial.canPlay, true);
  assert.equal(trial.pro, false);

  const used = accessFor(game(), { now: after, trials: { demo: { usedAt: after } } });
  assert.equal(used.kind, 'trial-used');
  assert.equal(used.canPlay, false);
});

test('a coming-soon title cannot be played even with the pass', () => {
  const access = accessFor(game({ status: 'coming-soon', addedAt: null }), { unlocked: true, now: NOW });
  assert.equal(access.kind, 'soon');
  assert.equal(access.canPlay, false);
});

test('an entry dated in the future is not playable yet', () => {
  const access = accessFor(game({ addedAt: new Date(NOW + DAY).toISOString() }), { now: NOW });
  assert.equal(access.kind, 'soon');
  assert.equal(access.canPlay, false);
});

test('freeWindowLeft counts down and stops at zero', () => {
  assert.equal(freeWindowLeft(game(), NOW), 7 * DAY);
  assert.equal(freeWindowLeft(game(), NOW + 7 * DAY), 0);
  assert.equal(freeWindowLeft(game({ addedAt: null }), NOW), 0);
  assert.equal(freeWindowLeft(game({ freeDays: undefined }), NOW), 7 * DAY, 'defaults to seven days');
});

test('the access parameter tells the bridge whether to seed PRO', () => {
  assert.equal(accessParam({ pro: true }), 'pro');
  assert.equal(accessParam({ pro: false, kind: 'trial' }), 'trial');
  assert.equal(accessParam({ pro: false, kind: 'newfree' }), 'newfree');
});

test('a trial is remembered on the device exactly once', () => {
  const trials = markTrialUsed('demo', NOW);
  assert.deepEqual(trials.demo, { usedAt: NOW });
  const again = markTrialUsed('demo', NOW + 1000);
  assert.equal(again.demo.usedAt, NOW, 'a second launch must not overwrite the first');
  assert.deepEqual(loadTrials().demo, { usedAt: NOW });
});
