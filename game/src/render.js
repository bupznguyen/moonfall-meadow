// MOONFALL MEADOW — everything the player sees: sky and season calendar, the
// beds and their crops at every growth stage, the gardener with her watering
// can, the well, and the side panel (tools, seed pouch, water, basket, coins).
// Pure drawing: it reads the World and never changes it.

import { CAN_CAPACITY, CROPS, CROP_ORDER, FULL_MOON_DAYS, GOAL_COINS, GRID, SEASON_DAYS, SEASON_NAME, STAGE_NAMES, TOOLS, VIEW } from './config.js';
import { PHASE_DAY, PHASE_NIGHT, PHASE_OVER, PHASE_TITLE } from './world.js';

export const PANEL = { x: 908, y: 108, w: 332, h: 528 };
const HEADER_H = 100;

export function plotRect(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    x: GRID.x + col * (GRID.w + GRID.gapX),
    y: GRID.y + row * (GRID.h + GRID.gapY),
    w: GRID.w,
    h: GRID.h,
  };
}

export function plotIndexAt(x, y) {
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

// Clickable regions of the side panel, shared by drawing and input.
export const ui = {
  toolRect(i) { return { x: PANEL.x + 16 + i * 78, y: PANEL.y + 34, w: 70, h: 62 }; },
  seedRect(i) { return { x: PANEL.x + 16, y: PANEL.y + 128 + i * 58, w: 300, h: 50 }; },
  buyRect(i) { return { x: PANEL.x + 248, y: PANEL.y + 137 + i * 58, w: 58, h: 32 }; },
  wellRect() { return { x: 28, y: 268, w: 118, h: 108 }; },
  endDayRect() { return { x: PANEL.x + 16, y: PANEL.y + 452, w: 300, h: 56 }; },
  inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, world, view) {
  const night = world.phase === PHASE_NIGHT;
  const dusk = world.phase === PHASE_TITLE;
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  if (night) { g.addColorStop(0, '#101736'); g.addColorStop(0.6, '#1d2a52'); g.addColorStop(1, '#27335c'); }
  else if (dusk) { g.addColorStop(0, '#3b2f5e'); g.addColorStop(0.55, '#a34a6d'); g.addColorStop(1, '#e8906d'); }
  else { g.addColorStop(0, '#8ecdf0'); g.addColorStop(0.6, '#cdeffd'); g.addColorStop(1, '#fdf3cf'); }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (night || dusk) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 70; i += 1) {
      const sx = (i * 173) % VIEW.width;
      const sy = (i * 89) % 300;
      ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 14;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // Ground: grass below the sky band.
  ctx.fillStyle = night ? '#22402c' : dusk ? '#4a5d3a' : '#69a84f';
  ctx.fillRect(0, HEADER_H + 8, VIEW.width, VIEW.height - HEADER_H - 8);
  ctx.fillStyle = night ? '#1b3524' : dusk ? '#415234' : '#5b9a45';
  ctx.fillRect(0, VIEW.height - 84, VIEW.width, 84);
}

function drawSunMoon(ctx, world, view) {
  const night = world.phase === PHASE_NIGHT;
  if (night && world.night) {
    const t = world.night.t;
    const mx = 190 + t * 660;
    const my = 208 - Math.sin(t * Math.PI) * 52;
    // Moonbeam: a soft cone from the moon to the column it is passing.
    const beamX = GRID.x + t * (GRID.cols * (GRID.w + GRID.gapX));
    const grad = ctx.createLinearGradient(mx, my, beamX, 420);
    grad.addColorStop(0, 'rgba(245,238,200,0.38)');
    grad.addColorStop(1, 'rgba(245,238,200,0.02)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(mx - 16, my + 10);
    ctx.lineTo(mx + 16, my + 10);
    ctx.lineTo(beamX + 70, 640);
    ctx.lineTo(beamX - 70, 640);
    ctx.closePath();
    ctx.fill();
    // The moon disc itself is drawn later, over the beds (see drawMoonDisc).
  } else if (world.phase === PHASE_DAY) {
    const t = view.dayFrac;
    const sx = 150 + t * 700;
    const sy = 150 - Math.sin(Math.min(1, t) * Math.PI) * 62;
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(sx, sy, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,77,0.35)';
    ctx.beginPath(); ctx.arc(sx, sy, 38, 0, Math.PI * 2); ctx.fill();
    drawCloud(ctx, 320 + t * 60, 128, 0.9, 'rgba(255,255,255,0.9)');
    drawCloud(ctx, 640 - t * 40, 112, 0.7, 'rgba(255,255,255,0.8)');
  }
}

function drawCloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 24 * s, y + 4 * s, 17 * s, 0, Math.PI * 2);
  ctx.arc(x - 25 * s, y + 5 * s, 15 * s, 0, Math.PI * 2);
  ctx.arc(x + 2 * s, y + 9 * s, 18 * s, 0, Math.PI * 2);
  ctx.fill();
}

/** The moon and its thief, drawn over the beds so the night's star is never hidden. */
function drawMoonDisc(ctx, world) {
  if (world.phase !== PHASE_NIGHT || !world.night) return;
  const t = world.night.t;
  const mx = 190 + t * 660;
  const my = 208 - Math.sin(t * Math.PI) * 52;
  ctx.fillStyle = 'rgba(253,246,216,0.18)';
  ctx.beginPath(); ctx.arc(mx, my, (world.night.full ? 30 : 24) + 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = world.night.full ? '#fdf6d8' : '#e8e2c8';
  ctx.beginPath(); ctx.arc(mx, my, world.night.full ? 30 : 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,180,140,0.5)';
  ctx.beginPath(); ctx.arc(mx - 8, my - 5, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 9, my + 8, 4, 0, Math.PI * 2); ctx.fill();
  if (world.night.coverSpan > 0) {
    const cx = 190 + (world.night.coverStart + world.night.coverSpan / 2) * 660 + Math.sin(t * 9) * 6;
    drawCloud(ctx, cx, my - 4, 1.3, '#2c3247');
  }
}

function drawHeader(ctx, world) {
  ctx.fillStyle = 'rgba(20,24,40,0.55)';
  ctx.fillRect(0, 0, VIEW.width, HEADER_H);
  ctx.fillStyle = '#fdf6d8';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('MOONFALL MEADOW', 24, 40);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#cfd8ff';
  ctx.fillText('The garden that grows by moonlight', 24, 66);
  // Season calendar: one pip per day, full-moon days ringed in gold.
  const cx = 430;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${SEASON_NAME} · DAY ${Math.min(world.day, SEASON_DAYS)} OF ${SEASON_DAYS}`, cx, 36);
  for (let d = 1; d <= SEASON_DAYS; d += 1) {
    const x = cx + (d - 1) * 44;
    const y = 62;
    ctx.beginPath(); ctx.arc(x + 12, y, 11, 0, Math.PI * 2);
    if (d < world.day) ctx.fillStyle = '#7ed957';
    else if (d === world.day) ctx.fillStyle = '#ffd94d';
    else ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fill();
    if (FULL_MOON_DAYS.includes(d)) {
      ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x + 12, y, 14.5, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#101736';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + 12, y + 4);
    ctx.textAlign = 'left';
  }
  ctx.font = '12.5px Georgia, serif';
  ctx.fillStyle = '#ffe9a3';
  ctx.fillText('gold ring = full moon, growth ×2', cx, 92);
  // Phase + goal on the right.
  ctx.textAlign = 'right';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  const phaseName = world.phase === PHASE_NIGHT ? '☾ NIGHT' : world.phase === PHASE_DAY ? '☀ DAY' : world.phase === PHASE_TITLE ? 'DUSK' : 'SEASON OVER';
  ctx.fillText(phaseName, VIEW.width - 24, 38);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#cfd8ff';
  ctx.fillText(`Festival goal: ${world.earned} / ${GOAL_COINS} coins earned`, VIEW.width - 24, 64);
  const bw = 300;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, VIEW.width - 24 - bw, 74, bw, 12, 6); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  roundRect(ctx, VIEW.width - 24 - bw, 74, bw * Math.min(1, world.earned / GOAL_COINS), 12, 6); ctx.fill();
  ctx.textAlign = 'left';
}

function drawPlant(ctx, plot, cx, cy, night) {
  const crop = CROPS[plot.crop];
  const s = plot.stage;
  const base = cy + 46;
  if (s === 0) {
    ctx.fillStyle = crop.fruit;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.ellipse(cx + i * 16, base - 6, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  // Stem and leaves grow with the stage.
  const h = 16 + s * 13;
  ctx.strokeStyle = crop.dark;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx + 3, base - h / 2, cx, base - h); ctx.stroke();
  ctx.fillStyle = crop.leaf;
  const leaves = 2 + s * 2;
  for (let i = 0; i < leaves; i += 1) {
    const ly = base - 6 - (i * h) / leaves;
    const side = i % 2 === 0 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(cx + side * (8 + (i % 3) * 3), ly, 11, 5.5, side * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (plot.crop === 'bean') {
    ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 14, base); ctx.lineTo(cx - 14, base - 58); ctx.stroke();
    if (s >= 3) {
      ctx.fillStyle = s >= 4 ? crop.fruit : '#bfe8a8';
      for (let i = 0; i < (s >= 4 ? 4 : 2); i += 1) {
        ctx.beginPath(); ctx.ellipse(cx - 8 + i * 6, base - 34 - i * 5, 4, 10, 0.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (plot.crop === 'tomato') {
    if (s >= 3) {
      const n = s >= 4 ? 5 : 2;
      for (let i = 0; i < n; i += 1) {
        const fx = cx - 16 + (i % 3) * 16;
        const fy = base - 18 - Math.floor(i / 3) * 16 - (i % 2) * 5;
        ctx.fillStyle = s >= 4 ? crop.fruit : '#f2a65a';
        ctx.beginPath(); ctx.arc(fx, fy, s >= 4 ? 8 : 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.arc(fx - 2.5, fy - 2.5, 2.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (plot.crop === 'melon') {
    ctx.strokeStyle = crop.dark; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx - 26, base + 2, cx - 34, base - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx + 26, base + 2, cx + 34, base - 8); ctx.stroke();
    if (s >= 3) {
      const r = s >= 4 ? 17 : 11;
      if (night && s >= 3) {
        ctx.fillStyle = 'rgba(242,211,138,0.30)';
        ctx.beginPath(); ctx.arc(cx, base - 12, r + 12, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(cx, base - 12, r, r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c9a44f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, base - 12, r * 0.55, r * 0.78, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function drawPlot(ctx, world, index, view) {
  const plot = world.plots[index];
  const r = plotRect(index);
  const cx = r.x + r.w / 2;
  const night = world.phase === PHASE_NIGHT;
  // Wooden bed frame and soil (darker when moist).
  ctx.fillStyle = '#8a6b42';
  roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 10); ctx.fill();
  ctx.fillStyle = plot.moisture > 0 ? '#4e3421' : '#6e4a2f';
  roundRect(ctx, r.x, r.y, r.w, r.h, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + i * (r.h / 4)); ctx.lineTo(r.x + r.w - 8, r.y + i * (r.h / 4)); ctx.stroke();
  }
  if (view.hover === index && world.phase === PHASE_DAY) {
    ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 3;
    roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 10); ctx.stroke();
  }
  // Moisture pips.
  for (let i = 0; i < plot.moisture; i += 1) {
    ctx.fillStyle = '#6ec6ff';
    ctx.beginPath(); ctx.arc(r.x + 16 + i * 14, r.y + 16, 5, 0, Math.PI * 2); ctx.fill();
  }
  if (plot.crop) {
    drawPlant(ctx, plot, cx, r.y + r.h / 2, night);
    // Stage label under the plant.
    ctx.font = '12.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = plot.stage >= CROPS[plot.crop].nights ? '#ffd94d' : 'rgba(255,255,255,0.85)';
    const label = plot.stage >= CROPS[plot.crop].nights ? 'RIPE — harvest!' : `${CROPS[plot.crop].name} · ${STAGE_NAMES[plot.stage]}`;
    ctx.fillText(label, cx, r.y + r.h - 8);
    ctx.textAlign = 'left';
  } else {
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText('empty bed', cx, r.y + r.h - 8);
    ctx.textAlign = 'left';
  }
  if (plot.weed) {
    ctx.strokeStyle = '#7a8b4f'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 5; i += 1) {
      const wx = r.x + 14 + i * 9;
      ctx.beginPath(); ctx.moveTo(wx, r.y + r.h - 14); ctx.quadraticCurveTo(wx + 4, r.y + r.h - 30, wx + (i % 2 ? 7 : -3), r.y + r.h - 38); ctx.stroke();
    }
    ctx.font = '11.5px Georgia, serif'; ctx.fillStyle = '#c9d189'; ctx.textAlign = 'center';
    ctx.fillText('weeds', r.x + 32, r.y + r.h - 42);
    ctx.textAlign = 'left';
  }
  if (plot.pest && plot.crop) {
    const px = cx + 20;
    const py = r.y + r.h / 2 - 26;
    ctx.fillStyle = '#3d2b1f';
    ctx.beginPath(); ctx.ellipse(px, py, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3d2b1f'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.moveTo(px - 7, py + i * 4); ctx.lineTo(px - 13, py + i * 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px + 7, py + i * 4); ctx.lineTo(px + 13, py + i * 6); ctx.stroke();
    }
    ctx.fillStyle = '#ff9d5c';
    ctx.beginPath(); ctx.arc(px - 3, py - 2, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 3, py - 2, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.font = '11.5px Georgia, serif'; ctx.fillStyle = '#ffb27a'; ctx.textAlign = 'center';
    ctx.fillText('aphids!', px, py - 14);
    ctx.textAlign = 'left';
  }
}

function drawGardener(ctx, world, view) {
  const x = 84;
  const y = 596;
  const night = world.phase === PHASE_NIGHT;
  // Boots, overalls, shirt, head, straw hat.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x - 16, y - 8, 12, 10); ctx.fillRect(x + 5, y - 8, 12, 10);
  ctx.fillStyle = '#3f6186';
  roundRect(ctx, x - 15, y - 52, 30, 46, 6); ctx.fill();
  ctx.fillStyle = '#f3e5c3';
  roundRect(ctx, x - 17, y - 84, 34, 36, 8); ctx.fill();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(x, y - 96, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9c860';
  ctx.beginPath(); ctx.ellipse(x, y - 106, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 110, 11, 0, Math.PI * 2); ctx.fill();
  // The watering can in her hand — it tilts while she waters.
  const tilt = view.waterAnim > 0 ? -0.55 : 0;
  ctx.save();
  ctx.translate(x + 26, y - 62);
  ctx.rotate(tilt);
  ctx.fillStyle = night ? '#5f7f72' : '#6f9e8a';
  roundRect(ctx, -6, -14, 30, 24, 5); ctx.fill();
  ctx.strokeStyle = night ? '#5f7f72' : '#6f9e8a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(22, -6); ctx.lineTo(38, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, -8); ctx.quadraticCurveTo(-18, -16, -14, -24); ctx.stroke();
  ctx.fillStyle = '#476354';
  ctx.beginPath(); ctx.ellipse(40, 6, 5, 3.4, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.font = '12.5px Georgia, serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.textAlign = 'center';
  ctx.fillText('Mae the gardener', x + 4, y + 22);
  ctx.textAlign = 'left';
}

function drawWell(ctx) {
  const r = ui.wellRect();
  const cx = r.x + r.w / 2;
  ctx.fillStyle = '#7d7f85';
  roundRect(ctx, cx - 34, r.y + 44, 68, 44, 6); ctx.fill();
  ctx.fillStyle = '#4c4e54';
  ctx.beginPath(); ctx.ellipse(cx, r.y + 46, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e4a5e';
  ctx.beginPath(); ctx.ellipse(cx, r.y + 46, 27, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx - 38, r.y + 46); ctx.lineTo(cx - 38, r.y + 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 38, r.y + 46); ctx.lineTo(cx + 38, r.y + 12); ctx.stroke();
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(cx - 48, r.y + 14); ctx.lineTo(cx, r.y - 8); ctx.lineTo(cx + 48, r.y + 14); ctx.closePath(); ctx.fill();
  ctx.font = '12.5px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('WELL', cx, r.y + 106);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '11.5px Georgia, serif';
  ctx.fillText('click to refill the can', cx, r.y + 121);
  ctx.textAlign = 'left';
}

function drawToolIcon(ctx, id, cx, cy, s = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (id === 'seed') {
    ctx.fillStyle = '#c98d4b';
    roundRect(ctx, -11, -13, 22, 26, 4); ctx.fill();
    ctx.fillStyle = '#7ed957';
    ctx.beginPath(); ctx.arc(0, 1, 6, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'can') {
    ctx.fillStyle = '#6f9e8a';
    roundRect(ctx, -12, -9, 24, 18, 4); ctx.fill();
    ctx.strokeStyle = '#6f9e8a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(10, -3); ctx.lineTo(20, 5); ctx.stroke();
  } else if (id === 'trowel') {
    ctx.fillStyle = '#b9c0c9';
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(-7, -4); ctx.lineTo(7, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6b42';
    roundRect(ctx, -3, -14, 6, 11, 2); ctx.fill();
  } else {
    ctx.fillStyle = '#e8b48c';
    roundRect(ctx, -6, -13, 12, 22, 6); ctx.fill();
    ctx.fillRect(-11, -2, 5, 10); ctx.fillRect(7, -2, 5, 10);
  }
  ctx.restore();
}

function drawPanel(ctx, world, view) {
  ctx.fillStyle = 'rgba(24,20,16,0.88)';
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12); ctx.fill();
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 3;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12); ctx.stroke();
  ctx.fillStyle = '#fdf6d8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('TOOLS — keys 1–4', PANEL.x + 16, PANEL.y + 24);
  TOOLS.forEach((tool, i) => {
    const r = ui.toolRect(i);
    ctx.fillStyle = world.tool === tool.id ? '#ffd94d' : 'rgba(255,255,255,0.12)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    drawToolIcon(ctx, tool.id, r.x + r.w / 2, r.y + 22);
    ctx.fillStyle = world.tool === tool.id ? '#101736' : '#ffffff';
    ctx.font = '11.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(tool.name.split(' ')[0], r.x + r.w / 2, r.y + 48);
    ctx.font = '10.5px Georgia, serif';
    ctx.fillText(`key ${tool.key}`, r.x + r.w / 2, r.y + 59);
    ctx.textAlign = 'left';
  });
  // Seed pouch: choose with a click, buy another seed with the + button.
  ctx.fillStyle = '#fdf6d8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('SEED POUCH', PANEL.x + 16, PANEL.y + 118);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const r = ui.seedRect(i);
    ctx.fillStyle = world.seedChoice === id ? 'rgba(255,217,77,0.28)' : 'rgba(255,255,255,0.08)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(r.x + 24, r.y + 25, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14.5px Georgia, serif';
    ctx.fillText(`${crop.name}`, r.x + 44, r.y + 21);
    ctx.font = '12.5px Georgia, serif';
    ctx.fillStyle = '#cfd8ff';
    ctx.fillText(`seeds ×${world.seeds[id]} · ripe ${crop.nights} nights · sells ${crop.sell}c`, r.x + 44, r.y + 39);
    const b = ui.buyRect(i);
    ctx.fillStyle = world.coins >= crop.seedCost ? '#3fae5a' : 'rgba(255,255,255,0.15)';
    roundRect(ctx, b.x, b.y, b.w, b.h, 6); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+ ${crop.seedCost}c`, b.x + b.w / 2, b.y + 20);
    ctx.textAlign = 'left';
  });
  // Water gauge and harvest basket.
  const wy = PANEL.y + 318;
  ctx.fillStyle = '#fdf6d8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('WATERING CAN', PANEL.x + 16, wy);
  for (let i = 0; i < CAN_CAPACITY; i += 1) {
    ctx.fillStyle = i < world.water ? '#6ec6ff' : 'rgba(255,255,255,0.15)';
    ctx.beginPath(); ctx.arc(PANEL.x + 30 + i * 24, wy + 24, 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#fdf6d8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('HARVEST BASKET', PANEL.x + 176, wy);
  CROP_ORDER.forEach((id, i) => {
    const x = PANEL.x + 176 + i * 52;
    ctx.fillStyle = CROPS[id].fruit;
    ctx.beginPath(); ctx.arc(x + 10, wy + 24, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`×${world.basket[id]}`, x + 22, wy + 29);
  });
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#cfd8ff';
  ctx.fillText('the basket sells itself at dawn', PANEL.x + 16, wy + 52);
  // Coins.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(PANEL.x + 30, wy + 82, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6b1f';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', PANEL.x + 30, wy + 87);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`${world.coins} coins`, PANEL.x + 50, wy + 89);
  ctx.font = '13.5px Georgia, serif';
  ctx.fillStyle = '#cfd8ff';
  ctx.fillText(`harvested ${world.harvested} crops`, PANEL.x + 176, wy + 89);
  // End Day button.
  const e = ui.endDayRect();
  if (world.phase === PHASE_DAY) {
    ctx.fillStyle = '#3b4a8f';
    roundRect(ctx, e.x, e.y, e.w, e.h, 10); ctx.fill();
    ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2;
    roundRect(ctx, e.x, e.y, e.w, e.h, 10); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('☾  End Day — let the moon work', e.x + e.w / 2, e.y + 36);
    ctx.textAlign = 'left';
  } else if (world.phase === PHASE_NIGHT) {
    ctx.fillStyle = '#ffe9a3';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('☾ Night — the moon does the gardening…', e.x + e.w / 2, e.y + 34);
    ctx.textAlign = 'left';
  }
}

function drawMessage(ctx, world) {
  ctx.fillStyle = 'rgba(20,24,40,0.6)';
  ctx.fillRect(0, VIEW.height - 46, VIEW.width, 46);
  ctx.fillStyle = '#fdf6d8';
  ctx.font = '16.5px Georgia, serif';
  ctx.fillText(world.message, 24, VIEW.height - 17);
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(16,14,38,0.40)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fdf6d8';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('MOONFALL MEADOW', VIEW.width / 2, 218);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = '#ffe9a3';
  ctx.fillText('the garden that grows by moonlight', VIEW.width / 2, 258);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Plant, water and weed by day. At night the moonbeam sweeps the beds', VIEW.width / 2, 316);
  ctx.fillText('and every watered crop grows — unless a storm cloud steals the moon.', VIEW.width / 2, 342);
  ctx.fillText(`Earn ${GOAL_COINS} coins at the dawn market in ${SEASON_DAYS} spring days`, VIEW.width / 2, 384);
  ctx.fillText('to save the Moonfall Festival.', VIEW.width / 2, 410);
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('Click or press Enter to play', VIEW.width / 2, 470);
  ctx.font = '15.5px Georgia, serif';
  ctx.fillStyle = '#cfd8ff';
  ctx.fillText('Tools: 1 seed pouch · 2 watering can · 3 trowel · 4 glove — click a bed to use the tool', VIEW.width / 2, 512);
  ctx.fillText('Moonmelons earn the most but need 4 moonlit nights. Full moons (gold rings) grow crops twice as fast.', VIEW.width / 2, 538);
  ctx.textAlign = 'left';
}

function drawOver(ctx, world) {
  ctx.fillStyle = 'rgba(12,12,28,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 560;
  const h = 300;
  const x = (VIEW.width - w) / 2;
  const y = 190;
  ctx.fillStyle = '#1d2440';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = world.won ? '#ffd94d' : '#7a8199'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = world.won ? '#ffd94d' : '#ffffff';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(world.won ? '☾ THE FESTIVAL IS SAVED! ☾' : 'THE SEASON ENDS', VIEW.width / 2, y + 62);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`You earned ${world.earned} of ${GOAL_COINS} goal coins`, VIEW.width / 2, y + 112);
  ctx.fillText(`Crops harvested: ${world.harvested} · Coins in purse: ${world.coins}`, VIEW.width / 2, y + 146);
  ctx.fillText(`Final score: ${world.earned + world.harvested * 5}`, VIEW.width / 2, y + 180);
  ctx.font = 'italic 16.5px Georgia, serif';
  ctx.fillStyle = '#cfd8ff';
  ctx.fillText(world.won ? 'The meadow glows under the full moon tonight.' : 'Next spring, plant the Moonmelons earlier…', VIEW.width / 2, y + 222);
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('Press R to play again', VIEW.width / 2, y + 262);
  ctx.textAlign = 'left';
}

/** Draw the whole frame. `view` carries mouse, day fraction and anim state. */
export function drawWorld(ctx, world, view, effects) {
  drawSky(ctx, world, view);
  drawSunMoon(ctx, world, view);
  for (let i = 0; i < world.plots.length; i += 1) drawPlot(ctx, world, i, view);
  drawWell(ctx);
  drawGardener(ctx, world, view);
  drawPanel(ctx, world, view);
  drawMoonDisc(ctx, world);
  drawHeader(ctx, world);
  if (effects) effects.draw(ctx);
  drawMessage(ctx, world);
  if (world.phase === PHASE_TITLE) drawTitle(ctx, world);
  if (world.phase === PHASE_OVER) drawOver(ctx, world);
  // Tool cursor follows the mouse in the day phase.
  if (world.phase === PHASE_DAY && view.mouseX > 0) {
    drawToolIcon(ctx, world.tool, view.mouseX + 16, view.mouseY + 16, 0.8);
  }
}
