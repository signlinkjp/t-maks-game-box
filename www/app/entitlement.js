/* EntitlementManager — one place that answers "may this person play this game,
 * and with PRO or not?".
 *
 * Rules (confirmed by トモアキさん, 2026-12-08):
 *   free      one of the four always-free titles → full (PRO) behaviour
 *   unlocked  T-maks パス → every title, PRO, no time limit
 *   ticket    the one "3-day PRO" ticket is running → every shipped title PRO
 *             until it expires (72 hours from the moment it was pressed)
 *   newpro    a newly added title, for 72 hours after `addedAt` → that title PRO
 *   basic     every shipped title's normal version, always playable, no PRO
 *   soon      announced but not in the box yet
 *
 * There is no "one play" trial any more: the normal version of every shipped
 * title is free to play at any time. The ticket and the new-title window only
 * decide whether the PRO features are open.
 */

export const TICKET_KEY = 'tgb.ticket.v1';
export const TICKET_HOURS = 72;
export const NEW_PRO_HOURS = 72;

const HOUR = 60 * 60 * 1000;

/* ---------------------------------------------------------------- ticket -- */

function readRaw(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function writeRaw(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

function cleanRecord(record) {
  if (!record || typeof record !== 'object') return null;
  const usedAt = Number(record.usedAt);
  const expiresAt = Number(record.expiresAt);
  if (!Number.isFinite(usedAt) || !Number.isFinite(expiresAt) || usedAt <= 0 || expiresAt <= usedAt) return null;
  return {
    version: 1,
    usedAt,
    expiresAt,
    source: typeof record.source === 'string' ? record.source : 'device'
  };
}

export function loadTicket(key = TICKET_KEY) {
  return cleanRecord(readRaw(key));
}

export function saveTicket(record, key = TICKET_KEY) {
  const clean = cleanRecord(record);
  if (!clean) return false;
  return writeRaw(key, clean);
}

/**
 * The ticket that is running right now, of the one-shot ticket and the
 * stamp-completion reward: whichever ends last. `accessFor` keeps working on a
 * single record, so two tickets can never fight over PRO. Returns null when
 * neither is running (the lobby shows each ticket's own state on its card).
 */
export function runningTicket(...records) {
  const now = Date.now();
  let best = null;
  for (const record of records) {
    const clean = cleanRecord(record);
    if (!clean || now >= clean.expiresAt) continue;
    if (!best || clean.expiresAt > best.expiresAt) best = clean;
  }
  return best;
}

/** The ticket's state at `now`: unused, running (with its end) or spent. */
export function ticketAt(ticket, now = Date.now()) {
  const clean = cleanRecord(ticket);
  if (!clean) return { status: 'unused', usedAt: 0, expiresAt: 0, leftMs: 0 };
  if (now < clean.expiresAt) {
    return { status: 'active', usedAt: clean.usedAt, expiresAt: clean.expiresAt, leftMs: clean.expiresAt - now };
  }
  return { status: 'expired', usedAt: clean.usedAt, expiresAt: clean.expiresAt, leftMs: 0 };
}

/** Starts the 72 hours now and returns the record to store. */
export function beginTicket(now = Date.now()) {
  return {
    version: 1,
    usedAt: now,
    expiresAt: now + TICKET_HOURS * HOUR,
    source: 'device'
  };
}

/**
 * The same ticket seen on two sides (the device's storage and the iOS
 * Keychain). The earliest start wins so clearing one copy cannot hand out a
 * second ticket, and the latest end wins so a running ticket is not shortened.
 */
export function mergeTickets(a, b) {
  const left = cleanRecord(a);
  const right = cleanRecord(b);
  if (!left) return right;
  if (!right) return left;
  return {
    version: 1,
    usedAt: Math.min(left.usedAt, right.usedAt),
    expiresAt: Math.max(left.expiresAt, right.expiresAt),
    source: left.usedAt <= right.usedAt ? left.source : right.source
  };
}

/* ------------------------------------------------------- new-title window -- */

/** Milliseconds the new-title PRO window still has (0 when it is over). */
export function newProLeft(game, now = Date.now()) {
  const addedAt = game.addedAt ? Date.parse(game.addedAt) : NaN;
  if (!Number.isFinite(addedAt)) return 0;
  // Before its day the window has not started; after it, 72 hours run.
  if (now < addedAt) return 0;
  const end = addedAt + NEW_PRO_HOURS * HOUR;
  return Math.max(0, end - now);
}

/* ------------------------------------------------------------- access ----- */

/**
 * @returns {{kind: 'free'|'unlocked'|'ticket'|'newpro'|'basic'|'soon',
 *            canPlay: boolean, pro: boolean, leftMs: number, reason: string}}
 */
export function accessFor(game, { unlocked = false, ticket = null, now = Date.now() } = {}) {
  const status = game.gameStatus || game.status || 'playable';

  if (status === 'coming-soon') {
    return { kind: 'soon', canPlay: false, pro: false, leftMs: 0, reason: 'coming-soon' };
  }
  if (unlocked) {
    return { kind: 'unlocked', canPlay: true, pro: true, leftMs: 0, reason: 'pass' };
  }
  if (game.tier === 'free') {
    return { kind: 'free', canPlay: true, pro: true, leftMs: 0, reason: 'free' };
  }

  // A playable title is playable even before its `addedAt` day: that day is
  // when the new-title PRO window starts, not a lock. (Announced titles are
  // `coming-soon` and were answered above.)

  const running = ticketAt(ticket, now);
  if (running.status === 'active') {
    return { kind: 'ticket', canPlay: true, pro: true, leftMs: running.leftMs, reason: 'ticket' };
  }

  const newLeft = newProLeft(game, now);
  if (newLeft > 0) {
    return { kind: 'newpro', canPlay: true, pro: true, leftMs: newLeft, reason: 'new' };
  }

  return { kind: 'basic', canPlay: true, pro: false, leftMs: 0, reason: 'basic' };
}

/** The `access` value handed to a game in its URL so the bridge knows whether
 *  to seed (or clear) the PRO flags. */
export function accessParam(access) {
  return access && access.pro ? 'pro' : 'basic';
}

/** "2日5時間" / "5時間20分" / "45分" — the remaining time as the box shows it. */
export function splitLeft(ms) {
  const total = Math.max(0, Math.floor(ms / 60000));
  const days = Math.floor(total / (60 * 24));
  const hours = Math.floor((total - days * 60 * 24) / 60);
  const minutes = total % 60;
  return { days, hours, minutes };
}
