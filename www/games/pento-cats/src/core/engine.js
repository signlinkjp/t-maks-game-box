/** Polyomino geometry: normalising, turning, flipping, fitting. */

export const key = (x, y) => x + ',' + y;

export function normalize(cells) {
  const mx = Math.min(...cells.map((c) => c[0]));
  const my = Math.min(...cells.map((c) => c[1]));
  return cells
    .map(([x, y]) => [x - mx, y - my])
    .sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

export const rotate = (cells) => normalize(cells.map(([x, y]) => [-y, x]));

export const flip = (cells, vertical = false) =>
  normalize(cells.map(([x, y]) => (vertical ? [x, -y] : [-x, y])));

export function valid(cells, x, y, mask, reserved) {
  return cells.every(([a, b]) => mask.has(key(x + a, y + b)) && !reserved.has(key(x + a, y + b)));
}

export function occupancy(pieces, skip = -1) {
  const cells = new Map();
  pieces.forEach((p, i) => {
    if (p.at && i !== skip) p.cells.forEach(([a, b]) => cells.set(key(p.at[0] + a, p.at[1] + b), i));
  });
  return cells;
}

export function solved(pieces, mask) {
  const covered = occupancy(pieces);
  return (
    pieces.every((p) => p.at) &&
    covered.size === mask.size &&
    [...covered.keys()].every((k) => mask.has(k)) &&
    pieces.reduce((sum, p) => sum + p.cells.length, 0) === covered.size
  );
}

/** Rectangular boards keep their size under the four axial symmetries. */
export function canonicalSolution(pieces, width, height) {
  const serializations = [];
  for (const flipX of [false, true]) {
    for (const flipY of [false, true]) {
      const board = Array(width * height).fill('.');
      for (const piece of pieces) {
        for (const [dx, dy] of piece.cells) {
          let x = piece.at[0] + dx;
          let y = piece.at[1] + dy;
          if (flipX) x = width - 1 - x;
          if (flipY) y = height - 1 - y;
          board[y * width + x] = piece.label;
        }
      }
      serializations.push(board.join(''));
    }
  }
  return serializations.sort()[0];
}

export function connected(cells) {
  const set = new Set(cells.map(([x, y]) => key(x, y)));
  const start = cells[0];
  const seen = new Set([key(start[0], start[1])]);
  const stack = [start];
  while (stack.length) {
    const [x, y] = stack.pop();
    for (const n of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const k = key(n[0], n[1]);
      if (set.has(k) && !seen.has(k)) {
        seen.add(k);
        stack.push(n);
      }
    }
  }
  return seen.size === set.size;
}
