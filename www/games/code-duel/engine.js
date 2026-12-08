/* CODE DUEL — game rules and CPU opponent.
   Pure functions only: nothing here touches the DOM, storage or the network.
   The CPU decisions receive guess history and known locks, never a secret. */

export const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
export const HEX_SYMBOLS = [...DIGITS, 'A', 'B', 'C', 'D', 'E', 'F'];
export const SYMBOL_SETS = { decimal: DIGITS, hex: HEX_SYMBOLS };

export const RULES = {
  quick: { id: 'quick', length: 3, hacks: 1 },
  standard: { id: 'standard', length: 5, hacks: 2 },
  expert: { id: 'expert', length: 7, hacks: 3 },
};

/* The CPU duel is chosen by digit count, not by a mode name: 3 to 7 places.
   The HACK table is the one the online rooms already use, so 3/5/7 keep exactly
   the 1.0.0 counts and the two PRO counts (4 and 6) slot in beside them. */
export const CPU_LENGTHS = [3, 4, 5, 6, 7];
export const HACKS_BY_LENGTH = { 3: 1, 4: 1, 5: 2, 6: 2, 7: 3 };

export const LEVELS = ['rookie', 'regular', 'pro', 'expert', 'legend'];

/* Chance that a weaker CPU plays a random guess instead of a filtered one. */
const RANDOM_CHANCE = { rookie: 0.48, regular: 0.2 };

/* Minimum share of candidates that must agree on a position before the CPU
   spends a hack on it. Higher = more cautious. */
const HACK_CONFIDENCE = { rookie: 0.995, regular: 0.94, pro: 0.84, expert: 0.72, legend: 0.62 };

/* One board chosen by its digit count alone. An unknown count falls back to
   the smallest board rather than breaking a match. */
export function lengthSpec(length, { duplicates = false, symbolSet = 'decimal' } = {}) {
  const places = HACKS_BY_LENGTH[Number(length)] ? Number(length) : 3;
  const set = SYMBOL_SETS[symbolSet] ? symbolSet : 'decimal';
  return {
    id: 'places',
    length: places,
    hacks: HACKS_BY_LENGTH[places],
    duplicates: duplicates === true,
    symbolSet: set,
    alphabet: [...SYMBOL_SETS[set]],
  };
}

/* A match description. The three free RULES stay exactly as they shipped in
   1.0.0; PRO adds two abilities on top of them: a code may repeat a symbol,
   and the alphabet may be the 16 HEX symbols. 3 to 7 places either way. */
export function gameSpec({ mode = 'quick', length = null, duplicates = false, symbolSet = 'decimal' } = {}) {
  if (length !== null && length !== undefined) return lengthSpec(length, { duplicates, symbolSet });
  const base = RULES[mode] || RULES.quick;
  const set = SYMBOL_SETS[symbolSet] ? symbolSet : 'decimal';
  return {
    id: base.id,
    length: base.length,
    hacks: base.hacks,
    duplicates: duplicates === true,
    symbolSet: set,
    alphabet: [...SYMBOL_SETS[set]],
  };
}

/* Accepts a spec, or a plain RULES entry from the free 1.0.0 table. */
export function normalizeSpec(input) {
  if (input && Array.isArray(input.alphabet)) return input;
  return gameSpec({
    mode: input && input.id,
    length: input && input.length !== undefined ? input.length : null,
    duplicates: Boolean(input && input.duplicates),
    symbolSet: input && input.symbolSet,
  });
}

export function shuffle(arr, random = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function randomUniqueCode(rule, random = Math.random) {
  return shuffle(DIGITS, random).slice(0, rule.length);
}

/* A secret for any spec: unique symbols drawn from the alphabet, or a code
   that may repeat one. */
export function randomCode(specInput, random = Math.random) {
  const spec = normalizeSpec(specInput);
  if (!spec.duplicates) return shuffle(spec.alphabet, random).slice(0, spec.length);
  const out = [];
  for (let i = 0; i < spec.length; i++) out.push(spec.alphabet[Math.floor(random() * spec.alphabet.length)]);
  return out;
}

/* hit = right digit in the right place, near = right digit in the wrong place.
   The counting below is duplicate-safe, so a repeated code scores correctly. */
export function evaluateGuess(secret, guess) {
  if (secret.length !== guess.length) throw new Error('length mismatch');
  let strikes = 0;
  const restSecret = [];
  const restGuess = [];
  for (let i = 0; i < secret.length; i++) {
    if (secret[i] === guess[i]) strikes++;
    else {
      restSecret.push(secret[i]);
      restGuess.push(guess[i]);
    }
  }
  const counts = {};
  for (const d of restSecret) counts[d] = (counts[d] || 0) + 1;
  let balls = 0;
  for (const d of restGuess) {
    if ((counts[d] || 0) > 0) {
      balls++;
      counts[d]--;
    }
  }
  return { strikes, balls, isOut: strikes === 0 && balls === 0, isHomeRun: strikes === secret.length };
}

export function permutations(length, limit = 100000) {
  const out = [];
  const code = [];
  const used = new Set();
  function walk() {
    if (out.length >= limit) return;
    if (code.length === length) {
      out.push([...code]);
      return;
    }
    for (const d of DIGITS) {
      if (used.has(d)) continue;
      code.push(d);
      used.add(d);
      walk();
      used.delete(d);
      code.pop();
      if (out.length >= limit) return;
    }
  }
  walk();
  return out;
}

/* How many codes exist for this spec at all. */
export function spaceSize(specInput) {
  const spec = normalizeSpec(specInput);
  let total = 1;
  for (let i = 0; i < spec.length; i++) {
    total *= spec.duplicates ? spec.alphabet.length : spec.alphabet.length - i;
    if (total > 1e12) return Infinity;
  }
  return total;
}

export function partitionScore(guess, candidates, metric = 'expected') {
  const buckets = new Map();
  for (const c of candidates) {
    const r = evaluateGuess(c, guess);
    const key = `${r.strikes}:${r.balls}`;
    buckets.set(key, (buckets.get(key) || 0) + 1);
  }
  const sizes = [...buckets.values()];
  if (metric === 'worst') return Math.max(...sizes);
  return sizes.reduce((sum, n) => sum + n * n, 0) / candidates.length;
}

function sample(arr, max) {
  if (arr.length <= max) return arr;
  const out = [];
  const step = arr.length / max;
  for (let i = 0; i < max; i++) out.push(arr[Math.floor(i * step)]);
  return out;
}

const CANDIDATE_LIMIT = 1000;
/* Small universes are enumerated exactly; large ones are sampled and repaired. */
const EXACT_UNIVERSE_LIMIT = 60000;
const SAMPLE_TRIES = 4000;
const REPAIR_RESTARTS = 60;
const REPAIR_STEPS = 110;

function consistent(code, history) {
  for (const h of history) {
    const r = evaluateGuess(code, h.guess);
    if (r.strikes !== h.result.strikes || r.balls !== h.result.balls) return false;
  }
  return true;
}

/* Distance from "this code would have produced exactly the logged hints".
   0 means the code is still possible. */
function mismatch(code, history) {
  let score = 0;
  for (const h of history) {
    const r = evaluateGuess(code, h.guess);
    score += Math.abs(r.strikes - h.result.strikes) + Math.abs(r.balls - h.result.balls);
  }
  return score;
}

function seedCode(spec, locks, random) {
  const code = new Array(spec.length).fill(null);
  const used = new Set();
  for (const lock of locks) {
    if (!Number.isInteger(lock.position) || lock.position < 0 || lock.position >= spec.length) continue;
    code[lock.position] = lock.symbol;
    used.add(lock.symbol);
  }
  for (let i = 0; i < spec.length; i++) {
    if (code[i] !== null) continue;
    const pool = spec.duplicates ? spec.alphabet : spec.alphabet.filter((s) => !used.has(s));
    const pick = pool.length ? pool[Math.floor(random() * pool.length)] : spec.alphabet[0];
    code[i] = pick;
    used.add(pick);
  }
  return code;
}

/* Take an earlier guess and jostle a few places, keeping locks and, when the
   spec has no repeats, keeping every symbol different. */
function seedFromHistory(spec, history, locks, random) {
  if (!history.length || random() > 0.7) return seedCode(spec, locks, random);
  const base = history[Math.floor(random() * history.length)].guess;
  const code = [...base].slice(0, spec.length);
  while (code.length < spec.length) code.push(spec.alphabet[0]);
  const locked = new Set(locks.map((l) => l.position));
  for (const lock of locks) {
    if (Number.isInteger(lock.position) && lock.position >= 0 && lock.position < spec.length) code[lock.position] = lock.symbol;
  }
  const moves = 1 + Math.floor(random() * Math.max(1, spec.length - 1));
  for (let m = 0; m < moves; m++) {
    const i = Math.floor(random() * spec.length);
    const j = Math.floor(random() * spec.length);
    if (locked.has(i) || i === j) continue;
    if (spec.duplicates) {
      code[i] = spec.alphabet[Math.floor(random() * spec.alphabet.length)];
    } else if (!locked.has(j)) {
      const t = code[i];
      code[i] = code[j];
      code[j] = t;
    }
  }
  if (!spec.duplicates) {
    const used = new Set();
    for (let i = 0; i < spec.length; i++) {
      if (!used.has(code[i])) {
        used.add(code[i]);
        continue;
      }
      const spare = spec.alphabet.find((s) => !used.has(s));
      if (spare === undefined) continue;
      code[i] = spare;
      used.add(spare);
    }
  }
  return code;
}

/* Walk a seed code toward the logged hints. One position moves at a time; a
   move is kept when it does not make the history fit worse. Seeds come from a
   random code or, once there is history, from a lightly shuffled earlier guess:
   the secret is always close to what the hints describe. */
function repairCode(spec, history, locks, random) {
  const locked = new Set(locks.map((l) => l.position));
  const free = [];
  for (let i = 0; i < spec.length; i++) if (!locked.has(i)) free.push(i);
  const code = seedFromHistory(spec, history, locks, random);
  let score = mismatch(code, history);
  for (let step = 0; step < REPAIR_STEPS && score > 0 && free.length > 0; step++) {
    const i = free[Math.floor(random() * free.length)];
    if (spec.duplicates) {
      const before = code[i];
      const after = spec.alphabet[Math.floor(random() * spec.alphabet.length)];
      if (after === before) continue;
      code[i] = after;
      const next = mismatch(code, history);
      if (next <= score) score = next;
      else code[i] = before;
    } else {
      /* Two moves keep a no-repeat code valid: swap two places, or bring in a
         symbol that is not in the code yet (a swap alone can never change the
         set of symbols, and the hints usually ask for that). */
      if (random() < 0.5) {
        const j = free[Math.floor(random() * free.length)];
        if (i === j) continue;
        const a = code[i];
        const b = code[j];
        code[i] = b;
        code[j] = a;
        const next = mismatch(code, history);
        if (next <= score) score = next;
        else {
          code[i] = a;
          code[j] = b;
        }
      } else {
        const spare = spec.alphabet.filter((s) => !code.includes(s));
        if (!spare.length) continue;
        const before = code[i];
        code[i] = spare[Math.floor(random() * spare.length)];
        const next = mismatch(code, history);
        if (next <= score) score = next;
        else code[i] = before;
      }
    }
  }
  return { code, score };
}

/* Every code of a small universe, filtered as it is generated. */
function collectExact(spec, valid, limit) {
  const out = [];
  const code = [];
  const used = new Set();
  function walk() {
    if (out.length >= limit) return;
    if (code.length === spec.length) {
      if (valid(code)) out.push([...code]);
      return;
    }
    for (const s of spec.alphabet) {
      if (!spec.duplicates && used.has(s)) continue;
      code.push(s);
      used.add(s);
      walk();
      used.delete(s);
      code.pop();
      if (out.length >= limit) return;
    }
  }
  walk();
  return out;
}

export function filterCandidates(rule, history = [], locks = [], random = Math.random) {
  const spec = normalizeSpec(rule);
  /* The free 1.0.0 rules keep the exact code path they shipped with. */
  if (!spec.duplicates && spec.symbolSet === 'decimal') {
    const valid = (c) =>
      locks.every((l) => c[l.position] === l.symbol) &&
      history.every((h) => {
        const r = evaluateGuess(c, h.guess);
        return r.strikes === h.result.strikes && r.balls === h.result.balls;
      });
    if (spec.length <= 5) return permutations(spec.length, 50000).filter(valid);
    const out = [];
    const seen = new Set();
    for (let a = 0; a < 180000 && out.length < 1000; a++) {
      const c = randomUniqueCode(spec, random);
      const key = c.join('');
      if (!seen.has(key) && valid(c)) {
        seen.add(key);
        out.push(c);
      }
    }
    return out;
  }

  const valid = (c) => locks.every((l) => c[l.position] === l.symbol) && consistent(c, history);
  if (spaceSize(spec) <= EXACT_UNIVERSE_LIMIT) return collectExact(spec, valid, CANDIDATE_LIMIT);

  const out = [];
  const seen = new Set();
  const keep = (code) => {
    const key = code.join('');
    if (seen.has(key)) return;
    seen.add(key);
    out.push(code);
  };
  for (let i = 0; i < SAMPLE_TRIES && out.length < CANDIDATE_LIMIT; i++) {
    const candidate = seedCode(spec, locks, random);
    if (valid(candidate)) keep(candidate);
  }
  for (let r = 0; r < REPAIR_RESTARTS && out.length < CANDIDATE_LIMIT; r++) {
    const { code, score } = repairCode(spec, history, locks, random);
    if (score !== 0) continue;
    if (valid(code)) keep(code);
  }
  return out;
}

export function chooseCpuGuess({ rule, spec: given, level, history = [], locks = [], random = Math.random }) {
  const spec = normalizeSpec(given || rule);
  const candidates = filterCandidates(spec, history, locks, random);
  if (!candidates.length) return randomCode(spec, random);
  const randomChance = RANDOM_CHANCE[level];
  if (randomChance && random() < randomChance) return randomCode(spec, random);
  if (level === 'rookie' || level === 'regular' || level === 'pro') {
    return [...candidates[Math.floor(random() * candidates.length)]];
  }
  if (candidates.length === 1) return [...candidates[0]];
  const universe = sample(candidates, level === 'legend' ? 1000 : 650);
  const guesses = sample(candidates, level === 'legend' ? 160 : 80);
  let best = guesses[0];
  let score = Infinity;
  for (const g of guesses) {
    const s = partitionScore(g, universe, level === 'legend' ? 'worst' : 'expected');
    if (s < score) {
      score = s;
      best = g;
    }
  }
  return [...best];
}

export function chooseCpuHack({ rule, spec: given, level, history = [], locks = [], hacksRemaining = 0, guessesMadeThisTurn = 0, random = Math.random }) {
  if (hacksRemaining < 1 || guessesMadeThisTurn !== 1) return null;
  const spec = normalizeSpec(given || rule);
  const threshold = HACK_CONFIDENCE[level] ?? 0.9;
  const candidates = filterCandidates(spec, history, locks, random);
  if (candidates.length < 2) return null;
  let best = { position: -1, digit: null, confidence: 0 };
  for (let p = 0; p < spec.length; p++) {
    if (locks.some((l) => l.position === p)) continue;
    const counts = {};
    for (const x of candidates) counts[x[p]] = (counts[x[p]] || 0) + 1;
    for (const [d, n] of Object.entries(counts)) {
      const confidence = n / candidates.length;
      if (confidence > best.confidence) best = { position: p, digit: d, confidence };
    }
  }
  return best.position >= 0 && best.confidence >= threshold ? best : null;
}
