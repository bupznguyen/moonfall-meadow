// Screenshot scenes behind ?shot=title|day|night|end. Each one builds a real
// garden state with the world's own rules and pieces, so the frame is what the
// game truly looks like at that moment — the same seed, the same frame.

import { PHASE_DAY, PHASE_NIGHT, PHASE_OVER, PHASE_TITLE } from './world.js';
import { plotRect } from './render.js';

function setPlot(world, index, crop, stage, moisture, extra = {}) {
  const plot = world.plots[index];
  plot.crop = crop;
  plot.stage = stage;
  plot.moisture = moisture;
  plot.weed = !!extra.weed;
  plot.pest = !!extra.pest;
}

/** A lived-in mid-season garden shared by the day and night scenes. */
function midSeasonGarden(world) {
  setPlot(world, 0, 'tomato', 3, 1); // budding tomatoes (ripe needs stage == nights)
  setPlot(world, 1, 'bean', 2, 2); // leafy beans, ripe (2 nights)
  setPlot(world, 2, 'melon', 3, 2); // budding moonmelon
  setPlot(world, 3, null, 0, 0, { weed: true }); // empty, weedy
  setPlot(world, 4, 'bean', 1, 1); // sprout
  setPlot(world, 5, 'tomato', 2, 2, { pest: true }); // leafy tomato with aphids
  setPlot(world, 6, 'melon', 1, 0); // dry sprout
  setPlot(world, 7, null, 0, 0);
  setPlot(world, 8, 'tomato', 3, 2);
  setPlot(world, 9, 'bean', 2, 1);
  setPlot(world, 10, 'melon', 2, 2); // leafy moonmelon
  setPlot(world, 11, 'bean', 0, 2); // fresh seed
  world.seeds = { bean: 3, tomato: 2, melon: 1 };
  world.basket = { bean: 2, tomato: 1, melon: 0 };
  world.coins = 64;
  world.earned = 87;
  world.harvested = 9;
}

export function stageShot(name, world, view, effects) {
  world.reset();
  if (name === 'day') {
    midSeasonGarden(world);
    world.day = 4; // a full-moon night is coming (gold ring on today)
    world.phase = PHASE_DAY;
    world.tool = 'can';
    world.water = 4;
    view.hover = 10;
    view.mouseX = plotRect(10).x + 60;
    view.mouseY = plotRect(10).y + 40;
    view.waterAnim = 1; // Mae's can is tilted, mid-watering
    const r = plotRect(10);
    effects.droplets(r.x + r.w / 2, r.y + 30, world.rand);
    world.message = 'Watering the Moonmelon — tonight is a full moon, so it may ripen early.';
    return;
  }
  if (name === 'night') {
    midSeasonGarden(world);
    world.day = 6;
    world.phase = PHASE_NIGHT;
    world.water = 5;
    world.night = { t: 0.45, full: false, coverStart: 0.55, coverSpan: 0.34, resolved: new Set([0, 1, 4, 5, 8, 9]), grew: [1, 9], blocked: [] };
    // The beam has passed the two left columns: their crops already grew.
    world.plots[1].stage = 2;
    world.plots[9].stage = 2;
    const r1 = plotRect(9);
    effects.sparkles(r1.x + r1.w / 2, r1.y + 40, world.rand);
    const r2 = plotRect(2);
    effects.sparkles(r2.x + r2.w / 2, r2.y + 46, world.rand);
    world.message = 'Moonlight sweeps the beds… but a storm cloud is swallowing the moon — the last beds may miss tonight.';
    return;
  }
  if (name === 'end') {
    midSeasonGarden(world);
    setPlot(world, 3, 'melon', 4, 1);
    setPlot(world, 6, 'melon', 3, 1);
    setPlot(world, 7, 'tomato', 3, 1);
    setPlot(world, 11, 'bean', 2, 1);
    world.day = 11;
    world.phase = PHASE_OVER;
    world.won = true;
    world.earned = 173;
    world.coins = 58;
    world.harvested = 24;
    world.basket = { bean: 0, tomato: 0, melon: 0 };
    world.message = 'The Moonfall Festival is saved — the meadow glows!';
    return;
  }
  // Title: dusk over a young garden, the moon about to rise.
  setPlot(world, 0, 'tomato', 2, 1);
  setPlot(world, 1, 'bean', 1, 2);
  setPlot(world, 2, 'melon', 2, 2);
  setPlot(world, 5, 'tomato', 1, 1);
  setPlot(world, 6, 'melon', 3, 2);
  setPlot(world, 9, 'bean', 2, 1);
  world.phase = PHASE_TITLE;
  world.message = 'Welcome to Moonfall Meadow. Plant by day — your crops grow by moonlight.';
}
