/**
 * Main app entry point for Brutus the orange ragdoll cat.
 *
 * Owns the game loop, canvas sizing, input wiring, and LLM trigger schedule.
 */

import { createCat, tickCat, speakCat, pokeCat } from '../engine/cat.js';
import { drawCat, drawSpeechBubble } from '../renderer/draw.js';
import { askBrutus, probeOllama } from '../llm/bridge.js';

// ── Canvas setup ──────────────────────────────────────────────────────────────

const canvas = document.getElementById('brutus-canvas');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

// ── Cat state ─────────────────────────────────────────────────────────────────

const cat = createCat(window.innerWidth / 2, 0);
const cursor = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

// ── Input ─────────────────────────────────────────────────────────────────────

window.addEventListener('mousemove', e => {
  cursor.x = e.clientX;
  cursor.y = e.clientY;
});

canvas.addEventListener('click', async e => {
  // Click on Brutus (64×64 rendered size)
  const cx = cat.pos.x;
  const cy = cat.pos.y;
  if (e.clientX >= cx && e.clientX <= cx + 64 &&
      e.clientY >= cy && e.clientY <= cy + 64) {
    pokeCat(cat);
    const { text } = await askBrutus('', 'poked');
    speakCat(cat, text, 240);
  }
});

// Chat input from the panel
const chatInput  = document.getElementById('chat-input');
const chatButton = document.getElementById('chat-send');
const ollamaStatus = document.getElementById('ollama-status');

async function sendChat() {
  const msg = chatInput.value.trim();
  chatInput.value = '';
  if (!msg) return;
  cat.state = 'talking';
  const { text, source } = await askBrutus(msg, 'idle');
  speakCat(cat, text, 360);
  if (ollamaStatus) {
    ollamaStatus.textContent = source === 'ollama' ? '🤖 Ollama' : '💭 fallback';
  }
}

chatButton?.addEventListener('click', sendChat);
chatInput?.addEventListener('keydown', e => {
  if (e.key === 'Enter') sendChat();
});

// ── Autonomous LLM triggers ───────────────────────────────────────────────────

// Every 30–90 seconds Brutus says something unprompted based on his current state.
function scheduleAmbient() {
  const delay = 30_000 + Math.random() * 60_000;
  setTimeout(async () => {
    if (!cat.speechBubble) {
      const context = ['idle', 'environment', 'walking', 'sleeping'][
        Math.floor(Math.random() * 4)
      ];
      const { text } = await askBrutus('', context);
      speakCat(cat, text, 300);
    }
    scheduleAmbient();
  }, delay);
}
scheduleAmbient();

// ── Greeting on load ──────────────────────────────────────────────────────────

setTimeout(async () => {
  const { text } = await askBrutus('', 'greeting');
  speakCat(cat, text, 360);

  const { available, model } = await probeOllama();
  if (ollamaStatus) {
    ollamaStatus.textContent = available
      ? `🤖 Ollama: ${model}`
      : '💭 personality mode (no Ollama)';
  }
}, 1200);

// ── Game loop ─────────────────────────────────────────────────────────────────

let lastTime = 0;
const TICK_MS = 1000 / 60;

function loop(now) {
  requestAnimationFrame(loop);
  if (now - lastTime < TICK_MS) return;
  lastTime = now;

  tickCat(cat, cursor, canvas.width, canvas.height);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawCat(ctx, cat);
  drawSpeechBubble(ctx, cat);
}

requestAnimationFrame(loop);
