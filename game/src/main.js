// Main browser bootstrap for HEARTHCROWN (HiDPI 1280x720 tabletop canvas, shot capture & RAF loop).

import { TABLE_H, TABLE_W } from './lanes.js';
import { attachInput } from './input.js';
import { renderCodexScreen, renderDefeatScreen, renderTitleScreen, renderVictoryScreen } from './render-screens.js';
import { renderTabletop } from './render-table.js';
import { SCREEN_CODEX, SCREEN_DEFEAT, SCREEN_TITLE, SCREEN_VICTORY } from './rules.js';
import { stageShotScene } from './shots.js';
import { createGameState, stepState } from './state.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const seedParam = Number(params.get('seed') || '7');

const state = createGameState(seedParam);

function announceStatus(msg) {
  if (statusEl) statusEl.textContent = msg;
}

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const vw = window.innerWidth || TABLE_W;
  const vh = window.innerHeight || TABLE_H;
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
}

function renderFrame() {
  const cw = canvas.width;
  const ch = canvas.height;
  ctx.save();
  ctx.fillStyle = '#2B170A';
  ctx.fillRect(0, 0, cw, ch);

  // Uniform fit preserving 16:9 tabletop composition at any window ratio
  const scale = Math.min(cw / TABLE_W, ch / TABLE_H);
  const ox = (cw - TABLE_W * scale) / 2;
  const oy = (ch - TABLE_H * scale) / 2;
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  if (state.screen === SCREEN_TITLE) renderTitleScreen(ctx, state);
  else if (state.screen === SCREEN_CODEX) renderCodexScreen(ctx, state);
  else if (state.screen === SCREEN_VICTORY) renderVictoryScreen(ctx, state);
  else if (state.screen === SCREEN_DEFEAT) renderDefeatScreen(ctx, state);
  else renderTabletop(ctx, state);

  ctx.restore();
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
attachInput(canvas, state, announceStatus);

if (shotParam) {
  stageShotScene(state, shotParam, seedParam);
  renderFrame();
  window.__HEARTHCROWN_READY = true;
  window.__HEARTHCROWN_STATE = state;
} else {
  let lastTime = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    stepState(state, dt);
    renderFrame();
    requestAnimationFrame(loop);
  };
  window.__HEARTHCROWN_READY = true;
  window.__HEARTHCROWN_STATE = state;
  requestAnimationFrame(loop);
}
