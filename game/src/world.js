// MOONFALL MEADOW — the garden itself: state and rules, no drawing here.
// Loop: by DAY you plant, water, weed and harvest with the mouse; press End Day
// (or let the sun set) and NIGHT falls — moonlight sweeps the beds and every
// watered, untroubled crop grows. At DAWN the market sells your basket, and
// weeds and aphids move in. Reach the coin goal before the season ends.

import { CAN_CAPACITY, CROPS, CROP_ORDER, FULL_MOON_DAYS, GOAL_COINS, GRID, SEASON_DAYS, START_COINS } from './config.js';
import { chance, makeRandom } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_DAY = 'day';
export const PHASE_NIGHT = 'night';
export const PHASE_OVER = 'over';

function emptyPlot() {
  return { crop: null, stage: 0, moisture: 0, weed: false, pest: false };
}

export class World {
  constructor(seed = 1) {
    this.rand = makeRandom(seed);
    this.reset();
  }

  reset() {
    this.plots = Array.from({ length: GRID.cols * GRID.rows }, emptyPlot);
    this.day = 1;
    this.phase = PHASE_TITLE;
    this.coins = START_COINS;
    this.earned = 0; // lifetime market earnings: the festival goal counts these
    this.harvested = 0;
    this.seeds = {};
    this.basket = {};
    for (const id of CROP_ORDER) {
      this.seeds[id] = CROPS[id].startStock;
      this.basket[id] = 0;
    }
    this.water = CAN_CAPACITY;
    this.tool = 'seed';
    this.seedChoice = 'bean';
    this.message = 'Welcome to Moonfall Meadow. Plant by day — your crops grow by moonlight.';
    this.night = null; // night-sweep state while phase is PHASE_NIGHT
    this.won = false;
    this.lastMarket = 0;
  }

  plotAt(col, row) {
    return this.plots[row * GRID.cols + col];
  }

  isFullMoon(day = this.day) {
    return FULL_MOON_DAYS.includes(day);
  }

  goalReached() {
    return this.earned >= GOAL_COINS;
  }

  // ---- day actions (each returns a short result the view can react to) ----

  plant(plot) {
    if (plot.crop) return 'busy';
    if (plot.weed) return 'weedy';
    const id = this.seedChoice;
    if (this.seeds[id] <= 0) return 'noseed';
    this.seeds[id] -= 1;
    plot.crop = id;
    plot.stage = 0;
    return 'planted';
  }

  buySeed(id) {
    const crop = CROPS[id];
    if (this.coins < crop.seedCost) return 'poor';
    this.coins -= crop.seedCost;
    this.seeds[id] += 1;
    return 'bought';
  }

  waterPlot(plot) {
    if (this.water <= 0) return 'dry';
    if (plot.moisture >= 2) return 'wet';
    this.water -= 1;
    plot.moisture = 2;
    return 'watered';
  }

  refillCan() {
    if (this.water >= CAN_CAPACITY) return 'full';
    this.water = CAN_CAPACITY;
    return 'refilled';
  }

  trowel(plot) {
    if (plot.weed) {
      plot.weed = false;
      return 'weeded';
    }
    if (plot.crop) {
      plot.crop = null;
      plot.stage = 0;
      return 'dug';
    }
    return 'nothing';
  }

  glove(plot) {
    if (plot.pest) {
      plot.pest = false;
      return 'squashed';
    }
    if (plot.crop && plot.stage >= CROPS[plot.crop].nights) {
      const id = plot.crop;
      this.basket[id] += 1;
      this.harvested += 1;
      plot.crop = null;
      plot.stage = 0;
      return 'harvested';
    }
    return 'nothing';
  }

  /** Apply the selected tool to a plot; returns the result word. */
  useTool(plot) {
    if (this.phase !== PHASE_DAY) return 'wait';
    switch (this.tool) {
      case 'seed': return this.plant(plot);
      case 'can': return this.waterPlot(plot);
      case 'trowel': return this.trowel(plot);
      case 'hand': return this.glove(plot);
      default: return 'nothing';
    }
  }

  // ---- night and dawn ----

  /** Begin the night: precompute which plots the moonbeam reaches unblocked. */
  beginNight() {
    this.phase = PHASE_NIGHT;
    // A storm cloud drifts across the moon on some nights and steals part of it.
    const cloudy = this.day > 1 && chance(this.rand, 0.55);
    const coverStart = cloudy ? 0.15 + this.rand() * 0.5 : 1; // fraction of the sweep
    const coverSpan = cloudy ? 0.18 + this.rand() * 0.25 : 0;
    this.night = {
      t: 0,
      full: this.isFullMoon(),
      coverStart,
      coverSpan,
      resolved: new Set(),
      grew: [],
      blocked: [],
    };
    if (cloudy) this.message = 'A storm cloud is drifting toward the moon tonight…';
    else if (this.night.full) this.message = 'A full moon! Crops grow twice as fast tonight.';
    else this.message = 'Moonlight sweeps the meadow…';
  }

  /** Is the moon behind the storm cloud at sweep fraction t? */
  moonBlocked(t) {
    if (!this.night) return false;
    return t >= this.night.coverStart && t <= this.night.coverStart + this.night.coverSpan;
  }

  /**
   * Resolve one plot as the moonbeam passes it (beam order is by column).
   * A crop grows when it has water, no weed, no aphid — and the moon is out.
   */
  resolvePlotAtNight(index) {
    const plot = this.plots[index];
    const night = this.night;
    night.resolved.add(index);
    if (!plot.crop) return;
    const blocked = this.moonBlocked(night.t);
    if (blocked) {
      night.blocked.push(index);
      return;
    }
    if (plot.moisture <= 0 || plot.weed || plot.pest) return;
    const need = CROPS[plot.crop].nights;
    if (plot.stage < need) {
      plot.stage = Math.min(need, plot.stage + (night.full ? 2 : 1));
      night.grew.push(index);
    }
  }

  /** Dawn: sell the basket, dry the soil a step, invite weeds and aphids, advance the day. */
  dawn() {
    let sold = 0;
    for (const id of CROP_ORDER) {
      sold += this.basket[id] * CROPS[id].sell;
      this.basket[id] = 0;
    }
    this.lastMarket = sold;
    this.coins += sold;
    this.earned += sold;
    for (const plot of this.plots) {
      if (plot.moisture > 0) plot.moisture -= 1;
      if (!plot.weed && chance(this.rand, 0.16)) plot.weed = true;
      if (plot.crop && !plot.pest && plot.stage > 0 && chance(this.rand, 0.13)) plot.pest = true;
    }
    this.day += 1;
    this.night = null;
    if (this.day > SEASON_DAYS) {
      this.phase = PHASE_OVER;
      this.won = this.goalReached();
      this.message = this.won
        ? 'The Moonfall Festival is saved — the meadow glows!'
        : 'The season ends. The festival will be smaller this year…';
    } else {
      this.phase = PHASE_DAY;
      this.message = sold > 0
        ? `Dawn market: your basket sold for ${sold} coins. Day ${this.day} of ${SEASON_DAYS}.`
        : `Day ${this.day} of ${SEASON_DAYS}. The beds are waiting.`;
    }
  }
}
