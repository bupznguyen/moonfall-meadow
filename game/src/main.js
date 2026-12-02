// MOONFALL MEADOW — boot and the day/night heartbeat.
// Day: a real-time sun crosses the sky (75 s) while the player tends the beds.
// Night: the moonbeam sweeps the beds column by column over ~7 s, growing what
// it touches; then dawn sells the basket and the next day begins.
// With ?shot=title|day|night|end the game stages one deterministic scene
// instead — that is how the maker's screenshots are taken.

import { DAY_SECONDS, GRID } from './config.js';
import { Effects } from './effects.js';
import { attachInput } from './input.js';
import { drawWorld, plotRect } from './render.js';
import { stageShot } from './shots.js';
import { Sound } from './sound.js';
import { PHASE_DAY, PHASE_NIGHT, PHASE_OVER, PHASE_TITLE, World } from './world.js';

const NIGHT_SECONDS = 7;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261202');

const world = new World(seed);
const effects = new Effects();
const sound = new Sound();
const view = { mouseX: -1, mouseY: -1, hover: -1, dayFrac: 0.25, waterAnim: 0 };

const actions = {
  startGame() {
    world.phase = PHASE_DAY;
    view.dayFrac = 0;
    world.message = 'Day 1 of spring. Plant seeds, water them, and end the day to let the moon work.';
    sound.chime();
  },
  endDay() {
    if (world.phase !== PHASE_DAY) return;
    world.beginNight();
    sound.chime();
  },
  restart() {
    world.reset();
    world.phase = PHASE_DAY;
    view.dayFrac = 0;
    effects.clear();
  },
};

const shot = params.get('shot');
if (shot) {
  document.body.classList.add('shot');
  stageShot(shot, world, view, effects);
  // Step the particles a little so droplets and sparkles hang mid-air.
  for (let i = 0; i < 8; i += 1) effects.step(1 / 30);
  drawWorld(ctx, world, view, effects);
  window.__shotReady = true;
} else {
  attachInput(canvas, world, view, effects, sound, actions);
  let last = performance.now();
  let nightColumn = -1;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (view.waterAnim > 0) view.waterAnim = Math.max(0, view.waterAnim - dt);
    if (world.phase === PHASE_DAY) {
      view.dayFrac += dt / DAY_SECONDS;
      if (view.dayFrac >= 1) actions.endDay();
    } else if (world.phase === PHASE_NIGHT && world.night) {
      world.night.t += dt / NIGHT_SECONDS;
      const col = Math.min(GRID.cols - 1, Math.floor(world.night.t * GRID.cols));
      if (col !== nightColumn) {
        nightColumn = col;
        for (let row = 0; row < GRID.rows; row += 1) {
          const index = row * GRID.cols + col;
          const before = world.plots[index].stage;
          world.resolvePlotAtNight(index);
          const plot = world.plots[index];
          const r = plotRect(index);
          const cx = r.x + r.w / 2;
          const cy = r.y + r.h / 2;
          if (plot.crop && plot.stage > before) {
            effects.sparkles(cx, cy, world.rand);
            effects.floatText(cx, cy - 34, plot.stage >= 4 ? 'RIPE!' : 'grew!', '#ffe066');
            sound.chime();
          } else if (plot.crop && world.night.blocked.includes(index)) {
            effects.puff(cx, cy - 10, world.rand);
            effects.floatText(cx, cy - 34, 'clouded out', '#9aa3b2');
          }
        }
      }
      if (world.night.t >= 1) {
        world.dawn();
        nightColumn = -1;
        view.dayFrac = 0;
        if (world.lastMarket > 0) sound.coin();
        if (world.phase === PHASE_OVER) sound.harvest();
      }
    }
    effects.step(dt);
    drawWorld(ctx, world, view, effects);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
