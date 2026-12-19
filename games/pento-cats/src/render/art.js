/** Canvas painters: cat sprites, block pieces and the puzzle board. */
const inkCache = new WeakMap();
const spriteCache = new Map();
const NEUTRAL_PIECE = "#b5a6c6";

/** EASY / NORMAL use neutral pieces. Pure geometric puzzles retain their palette. */
export function usesPieceInk(stage, mode = "play") {
  return mode !== "nohint" && Boolean(stage.challenge || stage.catBoard || (stage.difficulty ?? 1) >= 2);
}

export function inkMap(stage) {
  if (inkCache.has(stage)) return inkCache.get(stage);
  const map = new Map();
  for (const [x, y, ink] of stage.pixels) map.set(x + ',' + y, ink);
  inkCache.set(stage, map);
  return map;
}

export function cellInk(stage, x, y) {
  return inkMap(stage).get(x + ',' + y) || null;
}

export function cellColor(stage, x, y) {
  const ink = cellInk(stage, x, y);
  if (!ink) return null;
  const counts = new Map();
  for (const ch of ink) counts.set(ch, (counts.get(ch) || 0) + 1);
  const best = [...counts].sort((a, b) => b[1] - a[1])[0][0];
  return stage.palette[parseInt(best, 36)] || null;
}

function paintInk(ctx, stage, ink, x, y, size) {
  const d = size / 4;
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 4; i++) {
      const ch = ink[j * 4 + i];
      const color = stage.palette[parseInt(ch, 36)];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + i * d, y + j * d, d + 0.15, d + 0.15);
    }
  }
}

/** One block piece at (ox, oy) with `size` per cell. */
export function drawPiece(ctx, stage, piece, ox, oy, size, { ink = true } = {}) {
  const cells = piece.cells;
  const w = Math.max(...cells.map((c) => c[0])) + 1;
  const h = Math.max(...cells.map((c) => c[1])) + 1;
  ctx.save();
  ctx.lineJoin = 'round';
  for (const [x, y] of cells) {
    const px = ox + x * size;
    const py = oy + y * size;
    if (ink) {
      const index = cells.findIndex(([a, b]) => a === x && b === y);
      const value = piece.ink?.[index];
      if (value) paintInk(ctx, stage, value, px, py, size);
      else {
        ctx.fillStyle = '#e8dccb';
        ctx.fillRect(px, py, size, size);
      }
    } else {
      ctx.fillStyle = NEUTRAL_PIECE;
      ctx.fillRect(px, py, size, size);
    }
  }
  // seam between cells of the same piece
  ctx.strokeStyle = 'rgba(60,40,50,.22)';
  ctx.lineWidth = Math.max(0.5, size * 0.045);
  for (const [x, y] of cells) {
    ctx.strokeRect(ox + x * size + 0.5, oy + y * size + 0.5, size - 1, size - 1);
  }
  const shape = new Set(cells.map(([x,y]) => `${x},${y}`));
  ctx.beginPath();
  for (const [x,y] of cells) {
    for (const [dx,dy,ax,ay,bx,by] of [[-1,0,0,0,0,1],[1,0,1,0,1,1],[0,-1,0,0,1,0],[0,1,0,1,1,1]]) {
      if (shape.has(`${x+dx},${y+dy}`)) continue;
      ctx.moveTo(ox+(x+ax)*size,oy+(y+ay)*size);
      ctx.lineTo(ox+(x+bx)*size,oy+(y+by)*size);
    }
  }
  ctx.strokeStyle = 'rgba(75,57,85,.62)';
  ctx.lineWidth = Math.max(0.9,size*.055);
  ctx.stroke();
  ctx.restore();
  return { w: w * size, h: h * size };
}

export function pieceInkFor(stage, piece) {
  const values = [];
  for (const [x, y] of piece.cells) {
    values.push(cellInk(stage, x, y));
  }
  return values;
}

/** Draw a finished stage sprite into a box (cards, book, celebration). */
export function drawSprite(canvas, stage, { locked = false, padding = 8, background = null } = {}) {
  const rows = stage.image || stage.sprite;
  const palette = stage.imagePalette || stage.spritePalette;
  if (!rows) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const box = canvas.getBoundingClientRect();
  const width = Math.max(20, box.width || canvas.width);
  const height = Math.max(20, box.height || canvas.height);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
  }
  const w = rows[0].length;
  const h = rows.length;
  const unit = Math.min((width - padding * 2) / w, (height - padding * 2) / h);
  const x0 = (width - w * unit) / 2;
  const y0 = (height - h * unit) / 2;
  for (let y = 0; y < h; y++) {
    const line = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = line[x];
      if (ch === '.') continue;
      const color = palette[parseInt(ch, 36)];
      if (!color) continue;
      ctx.fillStyle = locked ? (x + y) % 3 ? '#cfc4d4' : '#c3b7ca' : color;
      ctx.fillRect(x0 + x * unit, y0 + y * unit, unit + 0.4, unit + 0.4);
    }
  }
}

/** The board: slots, placed pieces, outlines and previews. */
export function drawBoard(canvas, game, { showDone = true } = {}) {
  const ctx = canvas.getContext('2d');
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const width = Math.max(80, rect.width);
  const height = Math.max(80, rect.height);
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const { stage, zoom, pan } = game;
  const base = Math.min((width - 24) / stage.w, (height - 44) / stage.h, 44);
  const cell = base * zoom;
  const x0 = (width - stage.w * cell) / 2 + pan[0];
  const y0 = (height - stage.h * cell) / 2 + pan[1] + 6;
  game.geom = { cell, x0, y0, width, height };

  // paw-dot paper
  ctx.fillStyle = 'rgba(210,190,175,.28)';
  for (let y = 10; y < height; y += 18) {
    for (let x = 10; x < width; x += 18) ctx.fillRect(x, y, 1.6, 1.6);
  }

  const occupied = new Map();
  game.pieces.forEach((p, i) => {
    if (!p.at || (game.drag?.active && game.drag.index === i)) return;
    p.cells.forEach(([a, b]) => occupied.set(p.at[0] + a + ',' + (p.at[1] + b), i));
  });

  // Draw the intact reference art once, rather than a separate 4x4
  // sample in each oversized cell. Clip to the playable mask: no fake slots.
  const guided = game.mode !== 'nohint' && !stage.challenge && !game.done;
  for (const [x, y] of stage.pixels) {
    const left = x0 + x * cell, top = y0 + y * cell;
    ctx.fillStyle = '#f4eadc';
    ctx.fillRect(left, top, cell + 0.2, cell + 0.2);
  }
  if (guided && stage.image) {
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of stage.pixels) ctx.rect(x0 + x * cell, y0 + y * cell, cell, cell);
    ctx.clip();
    ctx.globalAlpha = 0.52;
    drawStageImage(ctx, stage, x0, y0, cell);
    ctx.restore();
  }
  for (const [x, y, ink] of stage.pixels) {
    if (occupied.has(x + ',' + y)) continue;
    const left = x0 + x * cell, top = y0 + y * cell;
    // Legacy/custom stages without an intact sprite can still show their ink.
    if (guided && !stage.image) {
      ctx.globalAlpha = 0.28;
      paintInk(ctx, stage, ink, left, top, cell);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = 'rgba(109,88,75,.38)';
    ctx.lineWidth = 0.85;
    ctx.strokeRect(left + 0.4, top + 0.4, cell - 0.8, cell - 0.8);
  }

  // In guided EASY/NORMAL, placed blocks reveal the destination artwork.
  const reveal = game.mode !== "nohint" && !usesPieceInk(stage, game.mode);
  // 3) placed pieces, drawn from their own ink or the destination artwork
  for (const [x, y, ink] of stage.pixels) {
    const owner = occupied.get(x + ',' + y);
    if (owner === undefined) continue;
    const piece = game.pieces[owner];
    const index = piece.cells.findIndex(([a,b]) => piece.at[0] + a === x && piece.at[1] + b === y);
    const left = x0 + x * cell, top = y0 + y * cell;
    if (reveal) {
      if (stage.image) {
        ctx.fillStyle = "#f4eadc";
        ctx.fillRect(left, top, cell + 0.2, cell + 0.2);
      } else paintInk(ctx, stage, ink, left, top, cell);
    } else if (!usesPieceInk(stage, game.mode) && (!game.done || game.completing)) {
      ctx.fillStyle = NEUTRAL_PIECE;
      ctx.fillRect(left, top, cell + 0.2, cell + 0.2);
    } else {
      paintInk(ctx, stage, (game.done && !game.completing ? ink : piece.ink?.[index]) || ink, left, top, cell);
    }
  }

  if (reveal && stage.image && occupied.size) {
    ctx.save(); ctx.beginPath();
    for (const [x,y] of stage.pixels) if (occupied.has(x+","+y)) ctx.rect(x0+x*cell,y0+y*cell,cell,cell);
    ctx.clip(); drawStageImage(ctx, stage, x0, y0, cell); ctx.restore();
  }

  // outline around each placed piece
  for (let i = 0; i < game.pieces.length; i++) {
    const piece = game.pieces[i];
    if (!piece.at || (game.drag?.active && game.drag.index === i)) continue;
    const mine = new Set(piece.cells.map(([a, b]) => piece.at[0] + a + ',' + (piece.at[1] + b)));
    const selected = game.selected === i;
    ctx.beginPath();
    for (const [a, b] of piece.cells) {
      const gx = piece.at[0] + a;
      const gy = piece.at[1] + b;
      const left = x0 + gx * cell;
      const top = y0 + gy * cell;
      const edges = [
        [-1, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 1],
        [0, -1, 0, 0, 1, 0],
        [0, 1, 0, 1, 1, 1],
      ];
      for (const [dx, dy, ax, ay, bx, by] of edges) {
        if (mine.has(gx + dx + ',' + (gy + dy))) continue;
        ctx.moveTo(left + ax * cell, top + ay * cell);
        ctx.lineTo(left + bx * cell, top + by * cell);
      }
    }
    // A contrasting two-pass perimeter makes adjacent placed pieces readable
    // over both dark and light artwork, without adding internal cell lines.
    const fade = game.done && !stage.challenge ? (game.completing ? 1 - game.completing : 0) : 1;
    const weight = Math.max(1.4, Math.min(2.6, cell * 0.065));
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.globalAlpha = fade;
    ctx.strokeStyle = 'rgba(255,250,236,.95)';
    ctx.lineWidth = weight + 1.8;
    ctx.stroke();
    ctx.strokeStyle = selected ? '#6943cf' : 'rgba(65,43,49,.92)';
    ctx.lineWidth = selected ? weight + 0.65 : weight;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineCap = 'butt';
  }

  if (game.hint) overlay(ctx, game, game.hint, true, true);
  if (game.hover && game.selected >= 0) {
    const piece = game.pieces[game.selected];
    const [hx, hy] = game.hover;
    const cells = piece.cells.map(([a, b]) => [hx + a, hy + b]);
    const reserved = new Map();
    overlay(ctx, game, cells, canPlace(game, game.selected, hx, hy), true);
  }

  if (game.done && showDone && stage.image) {
    if (!game.completing) ctx.clearRect(x0, y0, stage.w * cell + 1, stage.h * cell + 1);
    const alpha = game.completing > 0 ? Math.min(1, game.completing) : 1;
    ctx.globalAlpha = alpha;
    drawStageImage(ctx, stage, x0, y0, cell);
    ctx.globalAlpha = 1;
  }
}

function overlay(ctx, game, cells, ok, dashed) {
  const { cell, x0, y0 } = game.geom;
  ctx.save();
  ctx.setLineDash(dashed ? [Math.max(3, cell * 0.22), Math.max(2, cell * 0.14)] : []);
  ctx.lineWidth = Math.max(1.6, cell * 0.08);
  ctx.fillStyle = ok ? 'rgba(122,214,168,.42)' : 'rgba(238,128,120,.34)';
  ctx.strokeStyle = ok ? '#1f7a5a' : '#a63b3b';
  for (const [x, y] of cells) {
    const left = x0 + x * cell;
    const top = y0 + y * cell;
    ctx.fillRect(left, top, cell, cell);
    ctx.strokeRect(left + 1, top + 1, cell - 2, cell - 2);
  }
  ctx.restore();
}

function canPlace(game, index, x, y) {
  const piece = game.pieces[index];
  const taken = new Set();
  game.pieces.forEach((p, i) => {
    if (i !== index && p.at) p.cells.forEach(([a, b]) => taken.add(p.at[0] + a + ',' + (p.at[1] + b)));
  });
  return piece.cells.every(([a, b]) => game.mask.has(x + a + ',' + (y + b)) && !taken.has(x + a + ',' + (y + b)));
}

let imageCache = new WeakMap();
let ghostCache = new WeakMap();

/** A flat grey copy of the sprite: the goal reads clearly on cream paper. */
function ghostImage(stage) {
  if (ghostCache.has(stage)) return ghostCache.get(stage);
  const { canvas, w, h } = stageImage(stage);
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d');
  ctx.drawImage(canvas, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#8d8178';
  ctx.fillRect(0, 0, w, h);
  const entry = { canvas: off, w, h };
  ghostCache.set(stage, entry);
  return entry;
}

export function drawGhostImage(ctx, stage, x0, y0, cell) {
  if (!stage.image) return;
  const { canvas, w, h } = ghostImage(stage);
  const sx = (cell * stage.w) / w;
  const sy = (cell * stage.h) / h;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(canvas, x0, y0, w * sx, h * sy);
}

function stageImage(stage) {
  if (imageCache.has(stage)) return imageCache.get(stage);
  const rows = stage.image;
  const h = rows.length;
  const w = rows[0].length;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      if (ch === '.') continue;
      const color = stage.imagePalette[parseInt(ch, 36)];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  imageCache.set(stage, { canvas: off, w, h });
  return imageCache.get(stage);
}

export function drawStageImage(ctx, stage, x0, y0, cell) {
  if (!stage.image) return;
  const { canvas, w, h } = stageImage(stage);
  const sx = (cell * stage.w) / w;
  const sy = (cell * stage.h) / h;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(canvas, x0, y0, w * sx, h * sy);
}

/** Preview of a pentomino board: the twelve pieces in pastel colours. */
export function drawBoardSprite(canvas, stage, { locked = false, padding = 6 } = {}) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const box = canvas.getBoundingClientRect();
  const width = Math.max(20, box.width || canvas.width);
  const height = Math.max(20, box.height || canvas.height);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const unit = Math.min((width - padding * 2) / stage.w, (height - padding * 2) / stage.h);
  const x0 = (width - stage.w * unit) / 2;
  const y0 = (height - stage.h * unit) / 2;
  ctx.globalAlpha = locked ? 0.45 : 1;
  stage.solution.forEach(([, points], index) => {
    const colour = stage.palette[index % stage.palette.length];
    for (const [x, y] of points) {
      ctx.fillStyle = colour;
      ctx.fillRect(x0 + x * unit, y0 + y * unit, unit + 0.3, unit + 0.3);
    }
    ctx.strokeStyle = 'rgba(90,70,80,.22)';
    ctx.lineWidth = 0.7;
    for (const [x, y] of points) ctx.strokeRect(x0 + x * unit, y0 + y * unit, unit, unit);
  });
  ctx.globalAlpha = 1;
}

/** Small thumbnail for a piece in the tray. */
export function drawTrayPiece(canvas, stage, piece, size, dpr = 2, { ink = true } = {}) {
  const w = Math.max(...piece.cells.map((c) => c[0])) + 1;
  const h = Math.max(...piece.cells.map((c) => c[1])) + 1;
  canvas.width = 104 * dpr;
  canvas.height = 78 * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, 104, 78);
  const cell = Math.min(88 / w, 62 / h, 24);
  drawPiece(ctx, stage, piece, (104 - w * cell) / 2, (78 - h * cell) / 2, cell, { ink });
}

export function clearSpriteCache() {
  spriteCache.clear();
  imageCache = new WeakMap();
  ghostCache = new WeakMap();
}
