// PENTO DINOS — board geometry: silhouette scaling, piece splitting, placement.
// Independent implementation; the same rules as the rest of the PENTO series.
//
// Three difficulties, never more than 15 pieces on a board:
//   EASY   3-5 pieces   NORMAL 6-10   HARD 11-15
// The silhouette is rasterised from the animal's own drawing (data.js shape),
// then scaled with the level so the pieces stay big enough to grab while their
// number climbs.
const K = (x, y) => `${x},${y}`, xy = k => k.split(',').map(Number);
const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const LEVELS = ['EASY', 'NORMAL', 'HARD'];
const SCALES = [1, 1.3, 1.6];
const PENTO_MAX = 15;
const PIECE_BANDS = [[3, 5], [6, 10], [11, 15]];
const CELLS_PER_PIECE = 16;
const PIECE_MIN_CELLS = 3;         // a piece smaller than this cannot be gripped
const PIECE_MAX_RATIO = 2;         // no piece may exceed twice the board average

function norm(c) {
  let x = Math.min(...c.map(v => v[0])), y = Math.min(...c.map(v => v[1]));
  return c.map(([a, b]) => [a - x, b - y]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
function rotate(c) { return norm(c.map(([x, y]) => [-y, x])); }
function flip(c) { return norm(c.map(([x, y]) => [-x, y])); }
function connected(s) {
  if (!s.size) return true;
  let seen = new Set(), q = [[...s][0]];
  while (q.length) {
    let k = q.pop();
    if (seen.has(k)) continue;
    seen.add(k);
    let [x, y] = xy(k);
    for (let [a, b] of dirs) { let n = K(x + a, y + b); if (s.has(n) && !seen.has(n)) q.push(n); }
  }
  return seen.size === s.size;
}
function rng(seed) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}

/* Board size for a level, then the mask: every ink cell of the shape scaled up.
 * A cell bridge joins any part the raster left detached (a thin leg or tail),
 * taking the colour of the cell it grows from, so the picture stays coherent. */
function makeStage(v, l) {
  if (v.pure) return makePureStage(v);
  l = Math.max(0, Math.min(LEVELS.length - 1, l | 0));
  const rows = v.shape.split('/'), scale = SCALES[l];
  const w = Math.ceil(Math.max(...rows.map(x => x.length)) * scale);
  const h = Math.ceil(rows.length * scale);
  let mask = new Map();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ink = rows[Math.floor(y / scale)]?.[Math.floor(x / scale)];
      if (COLORS[ink]) mask.set(K(x, y), ink);
    }
  }
  const plain = new Map(mask);
  let seen = new Set();
  const flood = () => {
    seen.clear();
    let q = [[...mask.keys()][0]];
    while (q.length) {
      let k = q.pop();
      if (seen.has(k)) continue;
      seen.add(k);
      let [x, y] = xy(k);
      for (let [a, b] of dirs) { let n = K(x + a, y + b); if (mask.has(n) && !seen.has(n)) q.push(n); }
    }
  };
  flood();
  let guard = 0;
  while (seen.size < mask.size && guard++ < 4000) {
    let best = null;
    for (let a of seen) {
      for (let b of mask.keys()) {
        if (seen.has(b)) continue;
        let [x, y] = xy(a), [u, t] = xy(b), d = Math.abs(x - u) + Math.abs(y - t);
        if (!best || d < best.d) best = { x, y, u, t, d };
      }
    }
    let { x, y, u, t } = best;
    while (x !== u || y !== t) {
      if (x !== u) x += Math.sign(u - x); else y += Math.sign(t - y);
      const key = K(x, y);
      if (!mask.has(key)) {
        let ink = null;
        for (const [a, b] of dirs) { const near = mask.get(K(x + a, y + b)); if (near) { ink = near; break; } }
        mask.set(key, ink || plain.get(key) || 'k');
      }
    }
    flood();
  }
  const seedBase = v.id.split('').reduce((s, c) => s * 31 + c.charCodeAt(0), l + 11) >>> 0;
  const n = pieceTarget(mask.size, l);
  let stage = null, best = null;
  for (let attempt = 0; attempt < 12; attempt++) {
    const rand = rng((seedBase + attempt * 7919) >>> 0);
    const parts = splitBoard(mask, n, rand);
    const cand = { id: v.id + '-' + l, v, l, w, h, mask, parts };
    const score = stageScore(cand);
    if (!stage || score < best) { stage = cand; best = score; }
    if (score === 0) break;
  }
  return stage;
}

/* 0 = every rule holds; otherwise how far the split is from the piece limits. */
function stageScore(s) {
  const total = s.mask.size, n = s.parts.length, avg = total / n;
  let score = 0;
  for (const p of s.parts) {
    const cells = p.cells.length;
    if (cells < PIECE_MIN_CELLS) score += 10;
    if (cells > avg * PIECE_MAX_RATIO) score += 10 + Math.round(cells - avg * PIECE_MAX_RATIO);
    if (!connected(new Set(p.cells.map(c => K(...c))))) score += 20;
  }
  if (n < 3 || n > PENTO_MAX) score += 50;
  return score;
}

/* The level's band, trimmed to what the silhouette can carry: about one piece
 * per 16 cells, never below the band's floor nor above its ceiling. */
function pieceTarget(cells, l) {
  const band = PIECE_BANDS[l] || PIECE_BANDS[PIECE_BANDS.length - 1];
  return Math.max(band[0], Math.min(band[1], PENTO_MAX, Math.round(cells / CELLS_PER_PIECE)));
}

/* Cuts the silhouette into `n` connected pieces of near-equal area. Each piece
 * is peeled from the sharpest free point of what is left, so the rest of the
 * animal never splits; a lobe that would pinch the remainder off is absorbed
 * by the piece instead of being cut loose. */
function splitBoard(mask, n, rand) {
  const adj = new Map();
  for (let k of mask.keys()) {
    let [x, y] = xy(k);
    adj.set(k, dirs.map(([a, b]) => K(x + a, y + b)).filter(nb => mask.has(nb)));
  }
  const reach = (set, from) => {
    let seen = new Set([from]), q = [from];
    while (q.length) { let k = q.pop(); for (let nb of adj.get(k)) if (set.has(nb) && !seen.has(nb)) { seen.add(nb); q.push(nb); } }
    return seen;
  };
  const whole = set => !set.size || reach(set, set.values().next().value).size === set.size;
  const lobes = set => {
    let out = [], seen = new Set();
    for (let c of set) { if (seen.has(c)) continue; let comp = reach(set, c); for (let k of comp) seen.add(k); out.push(comp); }
    return out;
  };
  const partOf = set => {
    let abs = [...set].map(xy), at = [Math.min(...abs.map(x => x[0])), Math.min(...abs.map(x => x[1]))];
    return { at, cells: norm(abs) };
  };
  const degree = set => {
    let d = new Map();
    for (let k of set) { let c = 0; for (let nb of adj.get(k)) if (set.has(nb)) c++; d.set(k, c); }
    return d;
  };
  const lobesTaken = k => {
    rest.delete(k);
    let pieces = lobes(rest), keep = pieces.reduce((a, b) => a.size > b.size ? a : b), take = new Set();
    for (let c of pieces) if (c !== keep) for (let x of c) take.add(x);
    rest.add(k);
    return { k, take };
  };
  let rest = new Set(mask.keys()), parts = [];
  for (let left = n; left > 1 && rest.size; left--) {
    let target = Math.max(2, Math.round(rest.size / left));
    let deg = degree(rest), group = null;
    let order = [...rest].sort((a, b) => deg.get(a) - deg.get(b) || (rand() < .5 ? -1 : 1));
    for (let k of order.slice(0, 48)) {
      rest.delete(k);
      if (whole(rest)) { group = new Set([k]); break; }
      rest.add(k);
    }
    if (!group) {
      let pick = null;
      for (let k of order.slice(0, 24)) { let p = lobesTaken(k); if (!pick || p.take.size < pick.take.size) pick = p; }
      group = new Set([pick.k]); rest.delete(pick.k);
      for (let k of pick.take) { group.add(k); rest.delete(k); }
    }
    while (group.size < target) {
      let fringe = [...new Set([...group].flatMap(k => adj.get(k)))].filter(k => rest.has(k));
      if (!fringe.length) break;
      let scored = fringe.map(k => {
        let same = 0, out = 0;
        for (let nb of adj.get(k)) { if (group.has(nb)) same++; else if (rest.has(nb)) out++; }
        return { k, same, out, r: rand() };
      }).sort((a, b) => b.same - a.same || a.out - b.out || a.r - b.r);
      let added = false;
      for (let { k } of scored) {
        let d = 0;
        for (let nb of adj.get(k)) if (rest.has(nb)) d++;
        rest.delete(k);
        if (d <= 1 || whole(rest)) { group.add(k); added = true; break; }
        rest.add(k);
      }
      if (added) continue;
      let pick = null;
      for (let { k } of scored) { let p = lobesTaken(k); if (!pick || p.take.size < pick.take.size) pick = p; }
      if (!pick) break;
      group.add(pick.k); rest.delete(pick.k);
      for (let k of pick.take) { group.add(k); rest.delete(k); }
    }
    parts.push(partOf(group));
  }
  if (rest.size) parts.push(partOf(rest));
  return parts;
}

function occupied(pieces, skip = -1) {
  let s = new Set();
  pieces.forEach((p, i) => { if (i !== skip && p.at) p.cells.forEach(([x, y]) => s.add(K(x + p.at[0], y + p.at[1]))); });
  return s;
}
function valid(stage, pieces, i, at) {
  const used = occupied(pieces, i);
  return pieces[i].cells.every(([x, y]) => {
    let k = K(x + at[0], y + at[1]);
    return stage.mask.has(k) && !used.has(k);
  });
}
function solved(stage, pieces) {
  return pieces.every(p => p.at) &&
    pieces.reduce((s, p) => s + p.cells.length, 0) === stage.mask.size &&
    occupied(pieces).size === stage.mask.size &&
    [...occupied(pieces)].every(k => stage.mask.has(k));
}
function startPieces(stage) {
  return stage.parts.map((p, i) => {
    let c = p.cells;
    if (stage.l > 0) {
      if (i % 2) c = flip(c);
      for (let n = 0; n < (i + 1) % 4; n++) c = rotate(c);
    }
    return { cells: c, at: null };
  });
}
