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
    get length() { return map.size; },
    _map: map
  };
}

globalThis.window = { localStorage: memoryStorage() };

const entitlement = await import(`${ROOT}/www/app/entitlement.js`);
const {
  accessFor, accessParam, newProLeft, ticketAt, beginTicket, mergeTickets,
  loadTicket, saveTicket, splitLeft, TICKET_HOURS, NEW_PRO_HOURS
} = entitlement;

const HOUR = 60 * 60 * 1000;
const NOW = Date.parse('2026-12-10T12:00:00+09:00');

function game(overrides = {}) {
  return {
    id: 'demo',
    tier: 'box',
    status: 'playable',
    // a title added well before the 3-day new-title window
    addedAt: new Date(NOW - 30 * 24 * HOUR).toISOString(),
    ...overrides
  };
}

function fresh() {
  const record = beginTicket(NOW);
  return record;
}

test('the four always-free titles are played in full, with no time limit', () => {
  const access = accessFor(game({ tier: 'free' }), { now: NOW });
  assert.equal(access.kind, 'free');
  assert.equal(access.canPlay, true);
  assert.equal(access.pro, true);
});

test('the pass overrides every rule', () => {
  const access = accessFor(game(), { unlocked: true, ticket: fresh(), now: NOW });
  assert.equal(access.kind, 'unlocked');
  assert.equal(access.canPlay, true);
  assert.equal(access.pro, true);
});

test('a shipped title is always playable in its normal version', () => {
  const access = accessFor(game(), { now: NOW });
  assert.equal(access.kind, 'basic');
  assert.equal(access.canPlay, true, 'no pass and no ticket still plays');
  assert.equal(access.pro, false, 'but not with PRO');
});

test('the ticket opens PRO everywhere for exactly 72 hours from the press', () => {
  const ticket = fresh(); // pressed at NOW
  const justAfter = accessFor(game(), { ticket, now: NOW + 1000 });
  assert.equal(justAfter.kind, 'ticket');
  assert.equal(justAfter.pro, true);
  assert.equal(justAfter.leftMs, 72 * HOUR - 1000);

  const lastMinute = accessFor(game(), { ticket, now: NOW + 71 * HOUR + 59 * 60 * 1000 });
  assert.equal(lastMinute.kind, 'ticket');
  assert.equal(lastMinute.pro, true);

  const past = accessFor(game(), { ticket, now: NOW + 72 * HOUR });
  assert.equal(past.kind, 'basic', 'the 72nd hour ends the ticket');
  assert.equal(past.pro, false);
  assert.equal(past.canPlay, true, 'the normal version stays playable');
});

test('the ticket has not started before it is pressed', () => {
  const access = accessFor(game(), { ticket: null, now: NOW });
  assert.equal(access.kind, 'basic');
  assert.equal(ticketAt(null, NOW).status, 'unused');
});

test('a new title carries 72 hours of PRO on its own', () => {
  const added = new Date(NOW).toISOString();
  const inside = accessFor(game({ addedAt: added }), { now: NOW + 2 * HOUR });
  assert.equal(inside.kind, 'newpro');
  assert.equal(inside.pro, true);
  assert.equal(inside.leftMs, 70 * HOUR);

  const over = accessFor(game({ addedAt: added }), { now: NOW + 72 * HOUR });
  assert.equal(over.kind, 'basic', 'the new-title window closes at 72 hours');
  assert.equal(over.pro, false);
});

test('a running ticket wins over the new-title window (it covers every title)', () => {
  const added = new Date(NOW).toISOString();
  const access = accessFor(game({ addedAt: added }), { ticket: fresh(), now: NOW + HOUR });
  assert.equal(access.kind, 'ticket');
  assert.equal(access.pro, true);
});

test('a coming-soon title cannot be played even with the pass', () => {
  const access = accessFor(game({ status: 'coming-soon', addedAt: null }), { unlocked: true, now: NOW });
  assert.equal(access.kind, 'soon');
  assert.equal(access.canPlay, false);
});

test('a playable title dated in the future is still playable; its window starts on that day', () => {
  const added = new Date(NOW + 24 * HOUR).toISOString();
  const access = accessFor(game({ addedAt: added }), { now: NOW });
  assert.equal(access.kind, 'basic', 'before its day it plays the normal version');
  assert.equal(access.canPlay, true);
  assert.equal(access.pro, false);

  const onTheDay = accessFor(game({ addedAt: added }), { now: NOW + 25 * HOUR });
  assert.equal(onTheDay.kind, 'newpro', 'the 72-hour window opens on addedAt');
  assert.equal(onTheDay.pro, true);
});

test('newProLeft counts down and stops at zero', () => {
  const added = new Date(NOW).toISOString();
  assert.equal(newProLeft(game({ addedAt: added }), NOW), NEW_PRO_HOURS * HOUR);
  assert.equal(newProLeft(game({ addedAt: added }), NOW + NEW_PRO_HOURS * HOUR), 0);
  assert.equal(newProLeft(game({ addedAt: null }), NOW), 0);
});

test('the access parameter tells the bridge to seed or clear PRO', () => {
  assert.equal(accessParam({ pro: true }), 'pro');
  assert.equal(accessParam({ pro: false, kind: 'basic' }), 'basic');
  assert.equal(accessParam({ pro: false, kind: 'soon' }), 'basic');
});

test('the ticket is stored once and reads back as the same 72 hours', () => {
  assert.equal(loadTicket(), null);
  const record = beginTicket(NOW);
  assert.ok(saveTicket(record));
  const stored = loadTicket();
  assert.equal(stored.usedAt, NOW);
  assert.equal(stored.expiresAt, NOW + TICKET_HOURS * HOUR);
  assert.equal(ticketAt(stored, NOW + HOUR).status, 'active');
});

test('two copies of a ticket merge to one start and the later end', () => {
  const a = { usedAt: NOW, expiresAt: NOW + 72 * HOUR };
  const b = { usedAt: NOW + 60 * 1000, expiresAt: NOW + 73 * HOUR };
  const merged = mergeTickets(a, b);
  assert.equal(merged.usedAt, NOW, 'the earliest press wins');
  assert.equal(merged.expiresAt, NOW + 73 * HOUR, 'a longer copy is not shortened');
  assert.equal(mergeTickets(null, b).usedAt, b.usedAt);
  assert.equal(mergeTickets(a, null).usedAt, a.usedAt);
  assert.equal(mergeTickets(null, null), null);
});

test('splitLeft reads like the badge', () => {
  assert.deepEqual(splitLeft(2 * 24 * HOUR + 5 * HOUR + 30 * 60 * 1000), { days: 2, hours: 5, minutes: 30 });
  assert.deepEqual(splitLeft(5 * HOUR + 20 * 60 * 1000), { days: 0, hours: 5, minutes: 20 });
  assert.deepEqual(splitLeft(45 * 60 * 1000), { days: 0, hours: 0, minutes: 45 });
});
