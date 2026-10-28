/**
 * Procedural pixel-art renderer for Brutus the orange ragdoll cat.
 *
 * Each state+frame combo is a small canvas drawn once and cached.
 * The main draw() call just blits from the cache.
 */

const W = 32;
const H = 32;

// Orange ragdoll palette
const C = {
  orange:      '#e87d2b',
  orangeLight: '#f5a55a',
  orangeDark:  '#b85a10',
  cream:       '#fdf3e3',
  grey:        '#c8b8a8',
  brown:       '#7a4e2d',
  black:       '#1a1a1a',
  pink:        '#f4a7b9',
  white:       '#ffffff',
  eyeGreen:    '#5bb85d',
  none:        null,
};

// A 32x32 pixel grid using single-char color tokens.
// Each state has one or more frames (arrays of 32 strings of 32 chars).
const TOKEN = {
  O: C.orange,
  L: C.orangeLight,
  D: C.orangeDark,
  c: C.cream,
  g: C.grey,
  b: C.brown,
  K: C.black,
  p: C.pink,
  w: C.white,
  G: C.eyeGreen,
  '.': null,
};

// Helper: draw one token-row frame onto a canvas
function drawFrame(ctx, rows) {
  const px = W / rows[0].length;
  const py = H / rows.length;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      const col = TOKEN[rows[r][c]];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(c * px, r * py, px, py);
    }
  }
}

// 16×16 pixel art for Brutus, scaled to 32×32
// Each frame is 16 rows × 16 cols of tokens.

const FRAMES = {
  idle: [
    // frame 0 — sitting, eyes open
    [
      '................',
      '...OOOO.........',
      '..OOLLLOO.......',
      '..OGbGbLO.......',
      '..OOOOOcO.......',
      '...OppO.........',
      '..OOOOOOO.......',
      '.OOOOOOOOO......',
      '.OOcccccOO......',
      '.OOOOOOOO.......',
      '..OO..OO........',
      '..OD..OD........',
      '................',
      '................',
      '...........OOOOO',
      '...........OOOOO',
    ],
    // frame 1 — sitting, eyes half-closed (blink)
    [
      '................',
      '...OOOO.........',
      '..OOLLLOO.......',
      '..ObbbbLO.......',
      '..OOOOOcO.......',
      '...OppO.........',
      '..OOOOOOO.......',
      '.OOOOOOOOO......',
      '.OOcccccOO......',
      '.OOOOOOOO.......',
      '..OO..OO........',
      '..OD..OD........',
      '................',
      '................',
      '...........OOOOO',
      '...........OOOOO',
    ],
  ],
  walking: [
    // frame 0 — right leg forward
    [
      '................',
      '...OOOO.........',
      '..OOLLLOO.......',
      '..OGbGbLO.......',
      '..OOOOOcO.......',
      '...OppO.........',
      '..OOOOOOO.......',
      '.OOOOOOOOO......',
      '.OOcccccOO......',
      '..OOOOOOOO......',
      '...OO.OO........',
      '...OD..OD.......',
      '....OD..........',
      '................',
      '................',
      '................',
    ],
    // frame 1
    [
      '................',
      '...OOOO.........',
      '..OOLLLOO.......',
      '..OGbGbLO.......',
      '..OOOOOcO.......',
      '...OppO.........',
      '..OOOOOOO.......',
      '.OOOOOOOOO......',
      '.OOcccccOO......',
      '..OOOOOOOO......',
      '...OO.OO........',
      '..OD..OD........',
      '..OD............',
      '................',
      '................',
      '................',
    ],
    // frame 2 — left leg forward
    [
      '................',
      '...OOOO.........',
      '..OOLLLOO.......',
      '..OGbGbLO.......',
      '..OOOOOcO.......',
      '...OppO.........',
      '..OOOOOOO.......',
      '.OOOOOOOOO......',
      '.OOcccccOO......',
      '..OOOOOOOO......',
      '..OO..OO........',
      '..OD...OD.......',
      '.........OD.....',
      '................',
      '................',
      '................',
    ],
    // frame 3
    [
      '................',
      '...OOOO.........',
      '..OOLLLOO.......',
      '..OGbGbLO.......',
      '..OOOOOcO.......',
      '...OppO.........',
      '..OOOOOOO.......',
      '.OOOOOOOOO......',
      '.OOcccccOO......',
      '..OOOOOOOO......',
      '..OO..OO........',
      '.OD...OD........',
      '.OD.............',
      '................',
      '................',
      '................',
    ],
  ],
  sitting: [
    [
      '................',
      '....OOOO........',
      '...OOLLLOO......',
      '...OGbGbLO......',
      '...OOOOOcO......',
      '....OppO........',
      '...OOOOOOO......',
      '..OOOOOOOOO.....',
      '..OOcccccOO.....',
      '..OOOOOOOOO.....',
      '.OOOOOOOOOOO....',
      '.OO.......OO....',
      '.OOOOOOOOOOO....',
      '................',
      '................',
      '................',
    ],
    [
      '................',
      '....OOOO........',
      '...OOLLLOO......',
      '...ObbbbLO......',
      '...OOOOOcO......',
      '....OppO........',
      '...OOOOOOO......',
      '..OOOOOOOOO.....',
      '..OOcccccOO.....',
      '..OOOOOOOOO.....',
      '.OOOOOOOOOOO....',
      '.OO.......OO....',
      '.OOOOOOOOOOO....',
      '................',
      '................',
      '................',
    ],
  ],
  sleeping: [
    [
      '................',
      '................',
      '................',
      '....OOOOOO......',
      '...OOLLLLOOp....',
      '...ObbbbbO......',
      '...OOOOOOcO.....',
      '..OOOOOOOOO.....',
      '.OOOOOOOOOOO....',
      '.OOOOOOOOOOO....',
      '.OOOOOOOOOOO....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    // zzz frame
    [
      '................',
      '...........w....',
      '..........ww....',
      '....OOOOOOww....',
      '...OOLLLLOOp....',
      '...ObbbbbO......',
      '...OOOOOOcO.....',
      '..OOOOOOOOO.....',
      '.OOOOOOOOOOO....',
      '.OOOOOOOOOOO....',
      '.OOOOOOOOOOO....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  ],
  talking: [
    [
      '................',
      '...OOOO.........',
      '..OOLLLOO.......',
      '..OGbGbLO.......',
      '..OOOOOcO.......',
      '...OppO.........',
      '..OOOOOOO.......',
      '.OOOOOOOOO......',
      '.OOcccccOO......',
      '.OOOOOOOO.......',
      '..OO..OO........',
      '..OD..OD........',
      '................',
      '................',
      '................',
      '................',
    ],
    // mouth open
    [
      '................',
      '...OOOO.........',
      '..OOLLLOO.......',
      '..OGbGbLO.......',
      '..OOOOOpO.......',
      '...OppO.........',
      '..OOOOOOO.......',
      '.OOOOOOOOO......',
      '.OOcccccOO......',
      '.OOOOOOOO.......',
      '..OO..OO........',
      '..OD..OD........',
      '................',
      '................',
      '................',
      '................',
    ],
  ],
  following: [
    // same as walking but slightly different head tilt — reuse walking frames
    [
      '................',
      '...OOOO.........',
      '..OOLLLOO.......',
      '..OGbGbLO.......',
      '..OOOOOcO.......',
      '...OppO.........',
      '..OOOOOOO.......',
      '.OOOOOOOOO......',
      '.OOcccccOO......',
      '..OOOOOOOO......',
      '...OO.OO........',
      '...OD..OD.......',
      '....OD..........',
      '................',
      '................',
      '................',
    ],
    [
      '................',
      '...OOOO.........',
      '..OOLLLOO.......',
      '..OGbGbLO.......',
      '..OOOOOcO.......',
      '...OppO.........',
      '..OOOOOOO.......',
      '.OOOOOOOOO......',
      '.OOcccccOO......',
      '..OOOOOOOO......',
      '...OO.OO........',
      '..OD..OD........',
      '..OD............',
      '................',
      '................',
      '................',
    ],
    [
      '................',
      '...OOOO.........',
      '..OOLLLOO.......',
      '..OGbGbLO.......',
      '..OOOOOcO.......',
      '...OppO.........',
      '..OOOOOOO.......',
      '.OOOOOOOOO......',
      '.OOcccccOO......',
      '..OOOOOOOO......',
      '..OO..OO........',
      '..OD...OD.......',
      '.........OD.....',
      '................',
      '................',
      '................',
    ],
    [
      '................',
      '...OOOO.........',
      '..OOLLLOO.......',
      '..OGbGbLO.......',
      '..OOOOOcO.......',
      '...OppO.........',
      '..OOOOOOO.......',
      '.OOOOOOOOO......',
      '.OOcccccOO......',
      '..OOOOOOOO......',
      '..OO..OO........',
      '.OD...OD........',
      '.OD.............',
      '................',
      '................',
      '................',
    ],
  ],
};

// Pre-render cache: key = "state:frame:direction"
const cache = new Map();

function getSprite(state, frame, direction) {
  const key = `${state}:${frame}:${direction}`;
  if (cache.has(key)) return cache.get(key);

  const offscreen = document.createElement('canvas');
  offscreen.width = W;
  offscreen.height = H;
  const ctx = offscreen.getContext('2d');

  const stateFrames = FRAMES[state] ?? FRAMES['idle'];
  const rows = stateFrames[frame % stateFrames.length];
  drawFrame(ctx, rows);

  if (direction === 'left') {
    const flipped = document.createElement('canvas');
    flipped.width = W;
    flipped.height = H;
    const fctx = flipped.getContext('2d');
    fctx.save();
    fctx.scale(-1, 1);
    fctx.drawImage(offscreen, -W, 0);
    fctx.restore();
    cache.set(key, flipped);
    return flipped;
  }

  cache.set(key, offscreen);
  return offscreen;
}

/**
 * Draw Brutus onto the main canvas.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../engine/cat.js').CatEntity} cat
 */
export function drawCat(ctx, cat) {
  const sprite = getSprite(cat.state, cat.frame, cat.direction);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, cat.pos.x, cat.pos.y, W * 2, H * 2);
}

/**
 * Draw a speech bubble above Brutus.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../engine/cat.js').CatEntity} cat
 */
export function drawSpeechBubble(ctx, cat) {
  if (!cat.speechBubble) return;

  const x = cat.pos.x + W;
  const y = cat.pos.y - 10;
  const padding = 8;
  const maxWidth = 200;
  const lineHeight = 16;
  const fontSize = 13;

  ctx.font = `${fontSize}px 'Courier New', monospace`;

  // Word-wrap
  const words = cat.speechBubble.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth - padding * 2) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const bw = Math.min(maxWidth, Math.max(...lines.map(l => ctx.measureText(l).width)) + padding * 2);
  const bh = lines.length * lineHeight + padding * 2;

  // Keep bubble on screen
  let bx = x - bw / 2;
  bx = Math.max(4, Math.min(ctx.canvas.width - bw - 4, bx));
  const by = Math.max(4, y - bh - 12);

  // Bubble
  ctx.fillStyle = '#fffef0';
  ctx.strokeStyle = C.orangeDark;
  ctx.lineWidth = 2;
  roundRect(ctx, bx, by, bw, bh, 8);
  ctx.fill();
  ctx.stroke();

  // Tail
  ctx.beginPath();
  ctx.moveTo(x - 6, by + bh);
  ctx.lineTo(x, by + bh + 10);
  ctx.lineTo(x + 6, by + bh);
  ctx.fillStyle = '#fffef0';
  ctx.fill();
  ctx.strokeStyle = C.orangeDark;
  ctx.stroke();

  // Text
  ctx.fillStyle = '#2a1a0a';
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], bx + padding, by + padding + (i + 1) * lineHeight - 3);
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
