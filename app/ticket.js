/* The 3-day PRO ticket, kept in two places.
 *
 *   localStorage           every platform; read synchronously by the lobby
 *   iOS Keychain           through the native `TGamesTicket` plugin
 *
 * The Keychain copy is what makes the ticket a one-per-device promise: deleting
 * the app clears its storage, but the Keychain item stays, so a reinstall gets
 * "already used / still running" back instead of a second ticket. Nothing
 * leaves the device and no account is involved: the item is a plain
 * kSecClassGenericPassword in this app's own service, accessible after first
 * unlock on this device only.
 */

import {
  TICKET_KEY, loadTicket, saveTicket, mergeTickets, beginTicket, ticketAt
} from './entitlement.js';

export const KEYCHAIN_PLUGIN = 'TGamesTicket';
export const KEYCHAIN_ITEM = 'pro-ticket-v1';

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

/** What this device knows right now, without waiting on the Keychain. */
export function currentTicket() {
  return loadTicket();
}

/**
 * Pulls the Keychain copy (after a reinstall it is the only one), merges it
 * with the local copy and writes the result back to both. Safe to call on
 * every boot; resolves to the ticket record or null when unused.
 */
export async function syncTicket() {
  const local = loadTicket();
  const item = plugin();
  if (!item) return local;

  let remote = null;
  try {
    const answer = await item.get({ key: KEYCHAIN_ITEM });
    remote = parse(answer && answer.value);
  } catch (error) {
    remote = null;
  }

  const merged = mergeTickets(local, remote);
  if (!merged) return null;

  const localSame = local && local.usedAt === merged.usedAt && local.expiresAt === merged.expiresAt;
  const remoteSame = remote && remote.usedAt === merged.usedAt && remote.expiresAt === merged.expiresAt;
  if (!localSame) saveTicket(merged);
  if (!remoteSame) {
    try {
      await item.set({ key: KEYCHAIN_ITEM, value: JSON.stringify(merged) });
    } catch (error) { /* the local copy still holds this session */ }
  }
  return merged;
}

/**
 * Presses the ticket. The local record is written first — the tap must count
 * even if the Keychain call is slow or fails — and mirrored to the Keychain.
 * Returns the started record, or the existing one if it is already running.
 */
export async function useTicket(now = Date.now()) {
  const existing = loadTicket();
  if (ticketAt(existing, now).status !== 'unused') return existing;

  const record = beginTicket(now);
  saveTicket(record);
  const item = plugin();
  if (item) {
    try {
      await item.set({ key: KEYCHAIN_ITEM, value: JSON.stringify(record) });
    } catch (error) { /* local copy keeps the ticket running */ }
  }
  return record;
}

/** Reads the Keychain item as-is (diagnostics / tests). */
export async function readKeychainTicket() {
  const item = plugin();
  if (!item) return null;
  try {
    const answer = await item.get({ key: KEYCHAIN_ITEM });
    return parse(answer && answer.value);
  } catch (error) {
    return null;
  }
}

export { TICKET_KEY };
