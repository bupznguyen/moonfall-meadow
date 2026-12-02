// Mouse and keyboard: clicking a bed uses the selected tool on it, clicking
// the well refills the can, the panel buttons pick tools, seeds and End Day.
// Every action answers at once — a sound, particles and a message line.

import { CROPS, CROP_ORDER, TOOLS } from './config.js';
import { plotIndexAt, plotRect, ui } from './render.js';
import { PHASE_DAY, PHASE_OVER, PHASE_TITLE } from './world.js';

const RESULT_TEXT = {
  busy: 'That bed is already growing something.',
  weedy: 'Weeds choke that bed — clear them with the trowel first.',
  noseed: 'No seeds of that kind left — buy more from the pouch.',
  poor: 'Not enough coins for that seed yet.',
  dry: 'The watering can is empty — click the well to refill it.',
  wet: 'That bed is already well watered.',
  nothing: 'Nothing to do there with that tool.',
  wait: 'Wait for the day — hands off the beds at night.',
};

export function attachInput(canvas, world, view, effects, sound, actions) {
  function canvasPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - rect.left) * (canvas.width / rect.width),
      y: (evt.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function react(result, plot, index) {
    const r = plotRect(index);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    switch (result) {
      case 'planted':
        sound.plant(); effects.leaves(cx, cy, world.rand);
        world.message = `Planted a ${CROPS[world.seedChoice].name}. It will grow in moonlight, if watered.`;
        break;
      case 'watered':
        sound.water(); effects.droplets(cx, cy - 10, world.rand);
        view.waterAnim = 0.4;
        world.message = 'Watered. Wet soil carries the moonlight into growth tonight.';
        break;
      case 'weeded':
        sound.weed(); effects.leaves(cx, cy, world.rand);
        world.message = 'Weeds cleared — that crop can grow again.';
        break;
      case 'dug':
        sound.weed();
        world.message = 'Dug the bed clean.';
        break;
      case 'squashed':
        sound.squash(); effects.puff(cx, cy - 16, world.rand);
        world.message = 'Aphids squashed. The crop can breathe again.';
        break;
      case 'harvested': {
        sound.harvest();
        const id = CROP_ORDER.find((c) => world.basket[c] > 0) || 'bean';
        effects.sparkles(cx, cy, world.rand);
        effects.floatText(cx, cy - 30, '+1 to basket', '#ffd94d');
        world.message = `Harvested! The basket grows — it sells at dawn.`;
        break;
      }
      default:
        if (RESULT_TEXT[result]) { sound.error(); world.message = RESULT_TEXT[result]; }
    }
  }

  canvas.addEventListener('mousemove', (evt) => {
    const p = canvasPos(evt);
    view.mouseX = p.x;
    view.mouseY = p.y;
    view.hover = plotIndexAt(p.x, p.y);
  });

  canvas.addEventListener('click', (evt) => {
    sound.ensure();
    const p = canvasPos(evt);
    if (world.phase === PHASE_TITLE) { actions.startGame(); return; }
    if (world.phase !== PHASE_DAY) return;
    if (ui.inRect(p.x, p.y, ui.wellRect())) {
      const res = world.refillCan();
      if (res === 'refilled') { sound.water(); world.message = 'Can refilled at the well.'; }
      else world.message = 'The can is already full.';
      return;
    }
    for (let i = 0; i < TOOLS.length; i += 1) {
      if (ui.inRect(p.x, p.y, ui.toolRect(i))) { world.tool = TOOLS[i].id; sound.plant(); return; }
    }
    for (let i = 0; i < CROP_ORDER.length; i += 1) {
      const id = CROP_ORDER[i];
      if (ui.inRect(p.x, p.y, ui.buyRect(i))) {
        const res = world.buySeed(id);
        if (res === 'bought') { sound.coin(); world.message = `Bought a ${CROPS[id].name} seed.`; }
        else { sound.error(); world.message = RESULT_TEXT.poor; }
        return;
      }
      if (ui.inRect(p.x, p.y, ui.seedRect(i))) { world.seedChoice = id; world.tool = 'seed'; sound.plant(); return; }
    }
    if (ui.inRect(p.x, p.y, ui.endDayRect())) { actions.endDay(); return; }
    const index = plotIndexAt(p.x, p.y);
    if (index >= 0) {
      const plot = world.plots[index];
      const res = world.useTool(plot);
      react(res, plot, index);
    }
  });

  window.addEventListener('keydown', (evt) => {
    if (world.phase === PHASE_TITLE && (evt.key === 'Enter' || evt.key === ' ')) { sound.ensure(); actions.startGame(); return; }
    if (world.phase === PHASE_OVER && (evt.key === 'r' || evt.key === 'R')) { actions.restart(); return; }
    if (world.phase !== PHASE_DAY) return;
    const tool = TOOLS.find((t) => t.key === evt.key);
    if (tool) { world.tool = tool.id; return; }
    if (evt.key === 'q' || evt.key === 'Q') {
      const i = CROP_ORDER.indexOf(world.seedChoice);
      world.seedChoice = CROP_ORDER[(i + 1) % CROP_ORDER.length];
      world.tool = 'seed';
      return;
    }
    if (evt.key === 'e' || evt.key === 'E') actions.endDay();
  });
}
