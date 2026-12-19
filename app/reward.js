/* The stamp-completion reward: one more 3-day PRO ticket, once.
 *
 * Every one of the five stamps is reachable in the free version alone, so the
 * reward is the box's thank-you for playing: pressing it starts its own 72
 * hours, next to (not instead of) the one-shot ticket.
 *
 * The record is kept in localStorage and mirrored into the iOS Keychain under
 * its own item, the same way the one-shot ticket is: deleting the app must not
 * hand the reward out again, and a running reward must keep running.
 *
 * Nothing leaves the device and no account is involved.
 */

import {
  loadTicket, saveTicket, beginTicket, ticketAt, mergeTickets, runningTicket
} from './entitlement.js';
import { KEYCHAIN_PLUGIN } from './ticket.js';

export const REWARD_KEY = 'tgb.ticket.reward.v1';
export const REWARD_ITEM = 'stamp-reward-v1';

/** The five stamps `recordsSummary` reports, all done. */
export function stampsComplete(summary) {
  return Boolean(summary && summary.stamps && summary.stamps.length === 5 && summary.stamps.every((stamp) => stamp.done));
}

function plugin() {
  const cap = window.Capacitor;
  const plugins = cap && cap.Plugins;
  const found = plugins && plugins[KEYCHAIN_PLUGIN];
  if (!found || typeof found.get !== 'function' || typeof found.set !== 'function') return null;
  return found;
}

function parse(value) {
  if (!value) return null;
  try {
    const record = typeof value === 'string' ? JSON.parse(value) : value;
    return record && typeof record === 'object' ? record : null;
  } catch (error) {
    return null;
  }
}

export function currentReward() {
  return loadTicket(REWARD_KEY);
}

/** Local copy merged with the Keychain copy; safe to call on every boot. */
export async function syncReward() {
  const local = loadTicket(REWARD_KEY);
  const item = plugin();
  if (!item) return local;

  let remote = null;
  try {
    const answer = await item.get({ key: REWARD_ITEM });
    remote = parse(answer && answer.value);
  } catch (error) {
    remote = null;
  }

  const merged = mergeTickets(local, remote);
  if (!merged) return null;

  const localSame = local && local.usedAt === merged.usedAt && local.expiresAt === merged.expiresAt;
  const remoteSame = remote && remote.usedAt === merged.usedAt && remote.expiresAt === merged.expiresAt;
  if (!localSame) saveTicket(merged, REWARD_KEY);
  if (!remoteSame) {
    try {
      await item.set({ key: REWARD_ITEM, value: JSON.stringify(merged) });
    } catch (error) { /* the local copy still holds this session */ }
  }
  return merged;
}

/** Presses the reward ticket; nothing happens when it was already pressed. */
export async function useReward(now = Date.now()) {
  const existing = loadTicket(REWARD_KEY);
  if (ticketAt(existing, now).status !== 'unused') return existing;

  const record = beginTicket(now);
  saveTicket(record, REWARD_KEY);
  const item = plugin();
  if (item) {
    try {
      await item.set({ key: REWARD_ITEM, value: JSON.stringify(record) });
    } catch (error) { /* local copy keeps the reward running */ }
  }
  return record;
}

/** The ticket PRO should follow: the one-shot ticket or the reward, longer wins. */
export function bestTicket(ticket, reward) {
  return runningTicket(ticket, reward) || ticket || null;
}

/** True when the reward is earned (all stamps) but has not been pressed yet. */
export function rewardReady(summary, reward) {
  return stampsComplete(summary) && ticketAt(reward).status === 'unused';
}
