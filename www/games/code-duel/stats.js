/* CODE DUEL — the record book.
   Pure functions only: the screen and the match flow hand in what happened and
   get back a plain object worth storing. The 1.0.0 totals (matches / wins /
   losses / best) keep their exact shape, and one line per CPU level rides beside
   them, so a record written by an older build still reads back unchanged. */

export const LEVEL_IDS = ['rookie', 'regular', 'pro', 'expert', 'legend'];

const count = (value) => (Number.isFinite(Number(value)) && Number(value) > 0 ? Math.floor(Number(value)) : 0);

function levelEntry(raw) {
  if (!raw || typeof raw !== 'object') return { matches: 0, wins: 0, losses: 0, best: null };
  const best = Number(raw.best);
  return {
    matches: count(raw.matches),
    wins: count(raw.wins),
    losses: count(raw.losses),
    best: Number.isFinite(best) && best > 0 ? best : null,
  };
}

/* Anything read back from storage goes through here first: a missing object, a
   half-written one, or a 1.1.0 record with no levels at all still ends as a
   record the screens can draw. */
export function normalizeRecord(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const levels = {};
  const seen = source.levels && typeof source.levels === 'object' ? source.levels : {};
  for (const id of LEVEL_IDS) levels[id] = levelEntry(seen[id]);
  const best = Number(source.best);
  return {
    matches: count(source.matches),
    wins: count(source.wins),
    losses: count(source.losses),
    best: Number.isFinite(best) && best > 0 ? best : null,
    levels,
  };
}

/* One finished CPU duel: the totals grow exactly as they did in 1.0.0, and the
   level the duel was played at grows beside them. An unknown level (a record
   from a future build, say) is left out rather than written under a wrong name. */
export function recordMatch(record, { level, winner, elapsed } = {}) {
  const next = normalizeRecord(record);
  next.matches += 1;
  next.wins += winner === 'player' ? 1 : 0;
  next.losses += winner === 'cpu' ? 1 : 0;
  const ms = Number(elapsed);
  if (winner === 'player' && Number.isFinite(ms) && ms >= 0 && (next.best === null || ms < next.best)) {
    next.best = ms;
  }
  if (LEVEL_IDS.includes(level)) {
    const one = next.levels[level];
    one.matches += 1;
    one.wins += winner === 'player' ? 1 : 0;
    one.losses += winner === 'cpu' ? 1 : 0;
    if (winner === 'player' && Number.isFinite(ms) && ms >= 0 && (one.best === null || ms < one.best)) {
      one.best = ms;
    }
  }
  return next;
}

/* A whole percentage, or null until the level has been played once. */
export function winRate(entry) {
  const matches = count(entry && entry.matches);
  if (!matches) return null;
  return Math.round((count(entry.wins) / matches) * 100);
}

/* The five rows the record screen draws, best level last, each one complete
   even when that level has never been played. */
export function levelRows(record) {
  const normalized = normalizeRecord(record);
  return LEVEL_IDS.map((level) => ({
    level,
    ...normalized.levels[level],
    rate: winRate(normalized.levels[level]),
  }));
}
