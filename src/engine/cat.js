import { BEHAVIOR, pickNextState } from './states.js';

const WALK_SPEED = 1.2;     // px per tick
const FOLLOW_SPEED = 2.2;   // px per tick
const SPRITE_W = 32;

/**
 * @typedef {Object} CatEntity
 * @property {{ x: number, y: number }} pos
 * @property {import('./states.js').CatState} state
 * @property {'left'|'right'} direction
 * @property {number} frame
 * @property {number} frameTimer
 * @property {number} stateTimer
 * @property {string|null} speechBubble
 * @property {number} speechTimer
 * @property {{ x: number, y: number }} target  walk target
 */

/** @returns {CatEntity} */
export function createCat(x, y) {
  return {
    pos: { x, y },
    state: 'idle',
    direction: 'right',
    frame: 0,
    frameTimer: 0,
    stateTimer: randomDuration('idle'),
    speechBubble: null,
    speechTimer: 0,
    target: { x, y },
  };
}

/** @param {import('./states.js').CatState} state */
function randomDuration(state) {
  const [lo, hi] = BEHAVIOR[state].durationRange;
  return Math.floor(lo + Math.random() * (hi - lo));
}

/**
 * Advance the cat one tick.
 * @param {CatEntity} cat
 * @param {{ x: number, y: number }} cursor  current cursor position
 * @param {number} canvasW
 * @param {number} canvasH
 */
export function tickCat(cat, cursor, canvasW, canvasH) {
  const floor = canvasH - SPRITE_W;
  cat.pos.y = floor;

  tickAnimation(cat);
  tickSpeech(cat);

  switch (cat.state) {
    case 'idle':    tickIdle(cat, canvasW);    break;
    case 'walking': tickWalking(cat, canvasW); break;
    case 'sitting': tickSitting(cat);          break;
    case 'sleeping':tickSleeping(cat);         break;
    case 'talking': tickTalking(cat, canvasW); break;
    case 'following':tickFollowing(cat, cursor, canvasW); break;
  }

  cat.stateTimer--;
  if (cat.stateTimer <= 0) transition(cat, cursor, canvasW);
}

function tickAnimation(cat) {
  const cfg = BEHAVIOR[cat.state];
  const ticksPerFrame = Math.max(1, Math.round(60 / cfg.fps));
  cat.frameTimer++;
  if (cat.frameTimer >= ticksPerFrame) {
    cat.frameTimer = 0;
    cat.frame = (cat.frame + 1) % cfg.frameCount;
  }
}

function tickSpeech(cat) {
  if (cat.speechTimer > 0) {
    cat.speechTimer--;
    if (cat.speechTimer === 0) cat.speechBubble = null;
  }
}

function tickIdle(cat, canvasW) {
  // occasional tiny fidget
  if (Math.random() < 0.002) {
    const dx = (Math.random() - 0.5) * 20;
    cat.pos.x = Math.max(0, Math.min(canvasW - SPRITE_W, cat.pos.x + dx));
  }
}

function tickWalking(cat, canvasW) {
  const dx = cat.target.x - cat.pos.x;
  if (Math.abs(dx) < 2) {
    transition(cat, null, canvasW);
    return;
  }
  cat.direction = dx > 0 ? 'right' : 'left';
  cat.pos.x += Math.sign(dx) * WALK_SPEED;
  cat.pos.x = Math.max(0, Math.min(canvasW - SPRITE_W, cat.pos.x));
}

function tickSitting(cat) {
  // stationary
}

function tickSleeping(cat) {
  // stationary
}

function tickTalking(cat, canvasW) {
  // stationary while talking
}

function tickFollowing(cat, cursor, canvasW) {
  if (!cursor) return;
  const dx = cursor.x - cat.pos.x - SPRITE_W / 2;
  if (Math.abs(dx) < 4) return;
  cat.direction = dx > 0 ? 'right' : 'left';
  cat.pos.x += Math.sign(dx) * FOLLOW_SPEED;
  cat.pos.x = Math.max(0, Math.min(canvasW - SPRITE_W, cat.pos.x));
}

/**
 * Choose a new state and reset the timer.
 * @param {CatEntity} cat
 * @param {{ x: number, y: number }|null} cursor
 * @param {number} canvasW
 */
function transition(cat, cursor, canvasW) {
  const next = /** @type {import('./states.js').CatState} */ (
    pickNextState(BEHAVIOR[cat.state].transitions)
  );
  cat.state = next;
  cat.frame = 0;
  cat.frameTimer = 0;
  cat.stateTimer = randomDuration(next);

  if (next === 'walking') {
    cat.target = { x: Math.random() * (canvasW - SPRITE_W), y: 0 };
  }
}

/**
 * Force a speech event from outside the engine (LLM response).
 * @param {CatEntity} cat
 * @param {string} text
 * @param {number} durationTicks
 */
export function speakCat(cat, text, durationTicks = 300) {
  cat.speechBubble = text;
  cat.speechTimer = durationTicks;
  cat.state = 'talking';
  cat.stateTimer = durationTicks;
}

/**
 * Poke Brutus — he follows the cursor for a bit.
 * @param {CatEntity} cat
 */
export function pokeCat(cat) {
  cat.state = 'following';
  cat.stateTimer = 180 + Math.floor(Math.random() * 180);
  cat.frame = 0;
}
