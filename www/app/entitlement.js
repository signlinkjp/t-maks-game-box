/* EntitlementManager — one place that answers "may this person play this game,
 * and with PRO or not?".
 *
 * Rules (confirmed by トモアキさん, 2026-12-02):
 *   free      always free, full (PRO) behaviour, no time limit
 *   unlocked  the box pass → every game, unlimited, full PRO
 *   newfree   a newly added game is open to free users for `freeDays` (7)
 *             days / 168 hours (one week) after `addedAt` — basic mode, no PRO
 *   trial     after that window a free user gets exactly one play (basic mode)
 *   used      the one play is spent → the unlock pass is the way in
 *   soon      announced but not in the box yet
 */

export const TRIALS_KEY = 'tgb.trials.v1';
export const DEFAULT_FREE_DAYS = 7;

export function loadTrials() {
  try {
    const raw = window.localStorage.getItem(TRIALS_KEY);
    const data = raw ? JSON.parse(raw) : {};
    return data && typeof data === 'object' ? data : {};
  } catch (error) {
    return {};
  }
}

export function saveTrials(trials) {
  try {
    window.localStorage.setItem(TRIALS_KEY, JSON.stringify(trials));
    return true;
  } catch (error) {
    return false;
  }
}

export function markTrialUsed(gameId, at = Date.now()) {
  const trials = loadTrials();
  if (trials[gameId]) return trials;
  trials[gameId] = { usedAt: at };
  saveTrials(trials);
  return trials;
}

/** Milliseconds the new-game window still has (0 when it is over). */
export function freeWindowLeft(game, now = Date.now()) {
  const addedAt = game.addedAt ? Date.parse(game.addedAt) : NaN;
  if (!Number.isFinite(addedAt)) return 0;
  const days = Number.isFinite(game.freeDays) ? game.freeDays : DEFAULT_FREE_DAYS;
  const end = addedAt + days * 24 * 60 * 60 * 1000;
  return Math.max(0, end - now);
}

/**
 * @returns {{kind: 'free'|'unlocked'|'newfree'|'trial'|'trial-used'|'soon',
 *            canPlay: boolean, pro: boolean, daysLeft: number, reason: string}}
 */
export function accessFor(game, { unlocked = false, trials = {}, now = Date.now() } = {}) {
  const status = game.gameStatus || game.status || 'playable';

  if (status === 'coming-soon') {
    return { kind: 'soon', canPlay: false, pro: false, daysLeft: 0, reason: 'coming-soon' };
  }
  if (unlocked) {
    return { kind: 'unlocked', canPlay: true, pro: true, daysLeft: 0, reason: 'pass' };
  }
  if (game.tier === 'free') {
    return { kind: 'free', canPlay: true, pro: true, daysLeft: 0, reason: 'free' };
  }

  const addedAt = game.addedAt ? Date.parse(game.addedAt) : NaN;
  // An entry that is playable but dated in the future has not arrived yet.
  if (Number.isFinite(addedAt) && addedAt > now) {
    return { kind: 'soon', canPlay: false, pro: false, daysLeft: 0, reason: 'not-yet' };
  }

  const left = freeWindowLeft(game, now);
  if (left > 0) {
    const daysLeft = Math.max(1, Math.ceil(left / (24 * 60 * 60 * 1000)));
    return { kind: 'newfree', canPlay: true, pro: false, daysLeft, reason: 'new' };
  }

  if (!trials[game.id]) {
    return { kind: 'trial', canPlay: true, pro: false, daysLeft: 0, reason: 'trial' };
  }
  return { kind: 'trial-used', canPlay: false, pro: false, daysLeft: 0, reason: 'trial-used' };
}

/** The `access` value handed to a game in its URL so the bridge knows whether
 *  to seed the PRO flags. */
export function accessParam(access) {
  if (access.pro) return 'pro';
  if (access.kind === 'trial') return 'trial';
  if (access.kind === 'newfree') return 'newfree';
  return 'trial';
}
