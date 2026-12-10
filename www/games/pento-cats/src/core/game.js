import { LEGACY_BECKON } from '../../data/legacy-beckon.js';
import { LEGACY_INTRO } from '../../data/legacy-intro.js';
import { LEGACY_SITTING } from '../../data/legacy-sitting.js';
/** Puzzle state and rules, independent of the DOM. */
import { key, normalize, rotate, flip, valid, occupancy, solved, canonicalSolution } from './engine.js';

export function buildMask(stage) {
  const mask = new Map();
  for (const [x, y, ink] of stage.pixels) mask.set(key(x, y), ink);
  return mask;
}

/* ---- pieces keep their own artwork, aligned with their cells ---------- */
function normalizePairs(pairs) {
  const mx = Math.min(...pairs.map((p) => p.x));
  const my = Math.min(...pairs.map((p) => p.y));
  return pairs
    .map((p) => ({ x: p.x - mx, y: p.y - my, ink: p.ink }))
    .sort((a, b) => a.y - b.y || a.x - b.x);
}
const rotatePairs = (pairs) => normalizePairs(pairs.map((p) => ({ x: -p.y, y: p.x, ink: p.ink })));
const flipPairs = (pairs, vertical = false) =>
  normalizePairs(pairs.map((p) => ({ x: vertical ? p.x : -p.x, y: vertical ? -p.y : p.y, ink: p.ink })));

function inkAt(stage, x, y) {
  for (const [px, py, ink] of stage.pixels) if (px === x && py === y) return ink;
  return null;
}

function solutionPairs(stage, index) {
  return stage.solution[index][1].map(([x, y]) => ({ x, y, ink: inkAt(stage, x, y) }));
}

export function scramblePairs(pairs, index, pose) {
  let result = normalizePairs(pairs);
  if (index % 2 === 0 && pose > 0) result = flipPairs(result, false);
  for (let i = 0; i < (index + 1) % 4; i++) result = rotatePairs(result);
  return result;
}

export function initialPieces(stage) {
  const easy = (stage.difficulty ?? 1) === 0;
  return stage.solution.map(([label], i) => {
    const pairs = easy ? normalizePairs(solutionPairs(stage, i)) : scramblePairs(solutionPairs(stage, i), i, stage.pose ?? 0);
    return {
      label,
      cells: pairs.map((p) => [p.x, p.y]),
      ink: pairs.map((p) => p.ink),
      at: null,
    };
  });
}

export function applyRotation(piece) {
  const pairs = normalizePairs(piece.cells.map(([x, y], i) => ({ x: -y, y: x, ink: piece.ink[i] })));
  piece.cells = pairs.map((p) => [p.x, p.y]);
  piece.ink = pairs.map((p) => p.ink);
}

export function applyFlip(piece, vertical = false) {
  const pairs = normalizePairs(
    piece.cells.map(([x, y], i) => ({ x: vertical ? x : -x, y: vertical ? -y : y, ink: piece.ink[i] })),
  );
  piece.cells = pairs.map((p) => [p.x, p.y]);
  piece.ink = pairs.map((p) => p.ink);
}

export function applySolution(piece, stage, index) {
  const pairs = normalizePairs(solutionPairs(stage, index));
  piece.cells = pairs.map((p) => [p.x, p.y]);
  piece.ink = pairs.map((p) => p.ink);
}

export function createGame(stage, { hints = 3, mode = 'play' } = {}) {
  return {
    stage,
    mode,
    mask: buildMask(stage),
    pieces: initialPieces(stage),
    selected: -1,
    history: [],
    hintsLeft: mode === 'nohint' ? 0 : hints,
    moves: 0,
    startedAt: Date.now(),
    done: false,
    completing: 0,
    hint: null,
    hover: null,
    zoom: 1,
    pan: [0, 0],
    pointers: new Map(),
    tray: { unused: true, sort: 'original', expanded: false },
  };
}

export function pieceAt(game, x, y) {
  const found = occupancy(game.pieces).get(key(x, y));
  return found === undefined ? -1 : found;
}

export function select(game, index) {
  if (game.selected !== index) game.hint = null;
  game.selected = index;
  game.hover = null;
}

export function checkpoint(game) {
  game.history.push({
    pieces: game.pieces.map((p) => ({ ...p, cells: p.cells.map((c) => [...c]) })),
    selected: game.selected,
    hintsLeft: game.hintsLeft,
  });
  if (game.history.length > 120) game.history.shift();
  game.hint = null;
}

export function transform(game, kind, vertical) {
  const piece = game.pieces[game.selected];
  if (!piece || piece.at) return false;
  checkpoint(game);
  if (kind === 'rotate') applyRotation(piece);
  else applyFlip(piece, Boolean(vertical));
  return true;
}

export function place(game, index, target, save) {
  if (!game || game.completing || index < 0 || !target) return { ok: false, reason: 'invalid' };
  const piece = game.pieces[index];
  if (!valid(piece.cells, target[0], target[1], game.mask, occupancy(game.pieces, index))) {
    return { ok: false, reason: 'blocked' };
  }
  if (piece.at && piece.at[0] === target[0] && piece.at[1] === target[1]) return { ok: true, same: true };
  checkpoint(game);
  piece.at = [target[0], target[1]];
  game.selected = index;
  game.hover = null;
  game.moves += 1;
  if (solved(game.pieces, game.mask)) {
    const first = !save.clears[game.stage.id];
    game.done = true;
    finish(game, save);
    return { ok: true, complete: true, first };
  }
  persistBoard(game, save);
  return { ok: true };
}

export function finish(game, save) {
  const stage = game.stage;
  const first = !save.clears[stage.id];
  const newPose = !save.clears[stage.id];
  if (game.mode === 'nohint') {
    save.records ||= {};
    const previous = save.records[stage.id];
    if (!previous || game.moves < previous) save.records[stage.id] = game.moves;
  }
  save.clears[stage.id] = {
    moves: game.moves,
    time: Math.round((Date.now() - game.startedAt) / 1000),
    at: new Date().toISOString().slice(0, 10),
  };
  save.stats.clears += 1;
  delete save.boards[stage.id];
  if (stage.challenge && /×/.test(stage.challenge)) {
    const signature = canonicalSolution(
      game.pieces.map((p) => ({ ...p, at: p.at || [0, 0] })),
      stage.w,
      stage.h,
    );
    const album = (save.solutions[stage.id] ||= []);
    if (!album.includes(signature)) album.push(signature);
  }
  return { first, newPose };
}

// Unversioned first-stage saves belong to the original board. A revised
// board keeps its own revision so neither layout is restored against the other.
export function stageForSavedBoard(stage, saved) {
  if (!Array.isArray(saved)) return stage;
  if (stage.id === LEGACY_INTRO.id) return LEGACY_INTRO;
  if (stage.id === LEGACY_BECKON.id) return LEGACY_BECKON;
  return Object.hasOwn(LEGACY_SITTING, stage.id) ? LEGACY_SITTING[stage.id] : stage;
}

export function persistBoard(game, save) {
  const pieces = game.pieces.map(({ cells, at }) => ({ cells, at }));
  save.boards[game.stage.id] = game.stage.revision ? { revision: game.stage.revision, pieces } : pieces;
  return save;
}

export function restorePieces(stage, mask, saved) {
  const fresh = initialPieces(stage);
  if (saved && !Array.isArray(saved)) {
    if (saved.revision !== stage.revision) return fresh;
    saved = saved.pieces;
  }
  if (!Array.isArray(saved) || saved.length !== fresh.length) return fresh;
  const resumed = initialPieces(stage);
  for (let i = 0; i < fresh.length; i++) {
    const entry = saved[i];
    if (!entry || !Array.isArray(entry.cells)) return fresh;
    let form = normalizePairs(solutionPairs(stage, i));
    const variants = [];
    for (const vert of [null, false, true]) {
      let current = vert === null ? form : flipPairs(form, vert);
      for (let j = 0; j < 4; j++) {
        variants.push({ key: JSON.stringify(current.map((p) => [p.x, p.y])), pairs: current });
        current = rotatePairs(current);
      }
    }
    const normalized = JSON.stringify(normalize(entry.cells));
    const match = variants.find((v) => JSON.stringify(JSON.parse(v.key)) === normalized);
    if (!match) return fresh;
    const at = entry.at;
    if (at !== null) {
      if (
        !Array.isArray(at) ||
        at.length !== 2 ||
        !at.every(Number.isInteger) ||
        !valid(entry.cells, at[0], at[1], mask, occupancy(resumed))
      ) {
        return fresh;
      }
    }
    resumed[i] = {
      ...resumed[i],
      cells: match.pairs.map((p) => [p.x, p.y]),
      ink: match.pairs.map((p) => p.ink),
      at,
    };
  }
  return resumed;
}

export function undo(game) {
  const previous = game.history.pop();
  if (!previous) return false;
  game.pieces = previous.pieces;
  game.selected = previous.selected;
  game.hintsLeft = previous.hintsLeft;
  game.hint = null;
  game.hover = null;
  game.done = false;
  return true;
}

export function removeSelected(game) {
  const piece = game.pieces[game.selected];
  if (!piece || !piece.at) return false;
  checkpoint(game);
  piece.at = null;
  game.done = false;
  return true;
}

export function hint(game) {
  if (game.hintsLeft <= 0 || game.mode === 'nohint') return { ok: false, reason: 'empty' };
  const taken = occupancy(game.pieces);
  const order = [];
  for (const i of [game.selected, ...game.pieces.map((_, n) => n)]) {
    if (i >= 0 && !order.includes(i)) order.push(i);
  }
  const match = order.find(
    (i) => !game.pieces[i].at && game.stage.solution[i][1].every(([x, y]) => !taken.has(key(x, y))),
  );
  if (match === undefined) return { ok: false, reason: 'occupied' };
  checkpoint(game);
  const points = game.stage.solution[match][1];
  game.selected = match;
  applySolution(game.pieces[match], game.stage, match);
  game.hint = points.map(([x, y]) => [x, y]);
  game.hintsLeft -= 1;
  return { ok: true, index: match };
}

export function restart(game) {
  checkpoint(game);
  game.pieces = initialPieces(game.stage);
  game.selected = -1;
  game.hover = null;
  game.hint = null;
  game.done = false;
  return true;
}

export function remaining(game) {
  return game.pieces.filter((p) => !p.at).length;
}

export function trayEntries(game) {
  const filter = game.tray;
  const found = game.pieces
    .map((p, i) => [i, p])
    .filter(([, p]) => !filter.unused || !p.at);
  if (filter.sort === 'size') found.sort((a, b) => b[1].cells.length - a[1].cells.length || a[0] - b[0]);
  return found;
}

export function snap(game, index, x, y, strength = 1) {
  const piece = game.pieces[index];
  const rx = Math.round(x);
  const ry = Math.round(y);
  const taken = occupancy(game.pieces, index);
  const reach = [0.64, 0.83, 1.10][strength] ?? 0.83;
  const bias = [0.07, 0.28, 0.48][strength] ?? 0.28;
  let best = Math.min(reach, Math.hypot(rx - x, ry - y) + bias);
  let result = [rx, ry];
  for (let a = rx - 1; a <= rx + 1; a++) {
    for (let b = ry - 1; b <= ry + 1; b++) {
      const distance = Math.hypot(a - x, b - y);
      if (distance < best && valid(piece.cells, a, b, game.mask, taken)) {
        result = [a, b];
        best = distance;
      }
    }
  }
  return result;
}
