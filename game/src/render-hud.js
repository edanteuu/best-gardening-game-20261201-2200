// render-hud.js — everything around the beds: the 28-day season calendar across the top,
// the seed shop and market stall on the right, and the tool belt with seed pouch, harvest
// basket, coins, water and energy along the bottom. Also exports the click rectangles.

import { CROP_CATALOG, WILDCAP } from './crop-catalog.js';
import {
  CAN_CAPACITY, FESTIVAL_COIN_GOAL, FESTIVAL_CROP_GOAL, LAYOUT, SEASON_DAYS, basketTotal,
} from './garden-state.js';
import { roundRect } from './render-garden.js';
import { festivalScore } from './day-cycle.js';

const INK = '#4a2f16';
const PANEL = '#fff8e7';
const PANEL_EDGE = '#b5651d';

export const TOOLS = [
  { id: 'seeds', label: 'Seeds', key: '1' },
  { id: 'water', label: 'Water', key: '2' },
  { id: 'hands', label: 'Harvest', key: '3' },
  { id: 'hoe', label: 'Hoe', key: '4' },
];

export function toolButtonRect(index) {
  return { x: 24 + index * 118, y: 662, w: 108, h: 48 };
}
export function seedChipRect(index) {
  return { x: 512 + index * 74, y: 662, w: 66, h: 48 };
}
export function sleepButtonRect() {
  return { x: 1104, y: 662, w: 152, h: 48 };
}
export function shopRowRect(index) {
  return { x: LAYOUT.shopPanel.x + 12, y: LAYOUT.shopPanel.y + 44 + index * 54, w: LAYOUT.shopPanel.w - 24, h: 48 };
}
export function buyButtonRect(index) {
  const row = shopRowRect(index);
  return { x: row.x + row.w - 92, y: row.y + 8, w: 84, h: 32 };
}
export function sellButtonRect() {
  return { x: LAYOUT.shopPanel.x + 12, y: LAYOUT.shopPanel.y + 404, w: 168, h: 40 };
}
export function shipButtonRect() {
  return { x: LAYOUT.shopPanel.x + 192, y: LAYOUT.shopPanel.y + 404, w: 168, h: 40 };
}
export function restartButtonRect() {
  return { x: 540, y: 560, w: 200, h: 52 };
}

export function drawHud(ctx, state) {
  drawCalendarStrip(ctx, state);
  drawShopPanel(ctx, state);
  drawBottomBar(ctx, state);
  drawFloaters(ctx, state);
  if (state.screen === 'festival') drawFestivalOverlay(ctx, state);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10); ctx.stroke();
}

function drawWeatherIcon(ctx, weather, x, y, scale = 1) {
  if (weather === 'sunny') {
    ctx.strokeStyle = '#e09a00';
    ctx.lineWidth = 2.4 * scale;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 10 * scale, y + Math.sin(a) * 10 * scale);
      ctx.lineTo(x + Math.cos(a) * 15 * scale, y + Math.sin(a) * 15 * scale);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffc93c';
    ctx.beginPath(); ctx.arc(x, y, 8.4 * scale, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = weather === 'rain' ? '#8fa8bc' : '#c9c9c2';
    ctx.beginPath();
    ctx.arc(x - 7 * scale, y + 2 * scale, 7 * scale, 0, Math.PI * 2);
    ctx.arc(x + 2 * scale, y - 2 * scale, 9 * scale, 0, Math.PI * 2);
    ctx.arc(x + 9 * scale, y + 3 * scale, 6.4 * scale, 0, Math.PI * 2);
    ctx.fill();
    if (weather === 'rain') {
      ctx.strokeStyle = '#5b8db8';
      ctx.lineWidth = 2 * scale;
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.moveTo(x + dx * scale, y + 9 * scale);
        ctx.lineTo(x + dx * scale - 2 * scale, y + 15 * scale);
        ctx.stroke();
      }
    }
  }
}

function drawCalendarStrip(ctx, state) {
  const cal = LAYOUT.calendar;
  panel(ctx, cal.x, cal.y, cal.w, cal.h);
  ctx.fillStyle = INK;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Sprout & Ember — Emberwick Allotments', cal.x + 14, cal.y + 24);
  const daysLeft = SEASON_DAYS - state.day;
  const weatherName = state.weather === 'sunny' ? 'Sunny' : state.weather === 'rain' ? 'Rainy' : 'Cloudy';
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.fillStyle = '#7a5a2e';
  ctx.fillText(`Day ${Math.min(state.day, SEASON_DAYS)} · ${weatherName} · ${daysLeft === 0 ? 'Festival day!' : `Festival in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`}`, cal.x + 14, cal.y + 44);

  // 28 day cells.
  const cellW = 26;
  const cellStep = 28.5;
  const startX = cal.x + 414;
  for (let day = 1; day <= SEASON_DAYS; day++) {
    const cx = startX + (day - 1) * cellStep;
    const cy = cal.y + 12;
    const isToday = day === state.day;
    const isPast = day < state.day;
    const isFestival = day === SEASON_DAYS;
    ctx.fillStyle = isToday ? '#ffc93c' : isFestival ? '#e86a5e' : isPast ? '#d8c9a8' : '#fffdf4';
    roundRect(ctx, cx, cy, cellW, 38, 5); ctx.fill();
    ctx.strokeStyle = isToday ? '#b5651d' : '#c9b183';
    ctx.lineWidth = isToday ? 2.4 : 1;
    roundRect(ctx, cx, cy, cellW, 38, 5); ctx.stroke();
    ctx.fillStyle = isFestival ? '#fff8e7' : INK;
    ctx.font = `bold ${isToday ? 13 : 11}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(isFestival ? '★' : String(day), cx + cellW / 2, cy + 17);
    if (isPast) {
      ctx.strokeStyle = '#7a9a3a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 7, cy + 28); ctx.lineTo(cx + 11, cy + 32); ctx.lineTo(cx + 19, cy + 23);
      ctx.stroke();
    } else if (isToday) {
      drawWeatherIcon(ctx, state.weather, cx + cellW / 2, cy + 29, 0.38);
    }
  }
}

function cropDot(ctx, crop, x, y, r = 7) {
  ctx.fillStyle = crop.leaf;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath(); ctx.arc(x + r * 0.3, y - r * 0.2, r * 0.55, 0, Math.PI * 2); ctx.fill();
}

function drawShopPanel(ctx, state) {
  const p = LAYOUT.shopPanel;
  panel(ctx, p.x, p.y, p.w, p.h);
  ctx.fillStyle = INK;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Seed Shop', p.x + 14, p.y + 26);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = '#7a5a2e';
  ctx.fillText('coins buy seeds · ripe crops sell at the stall', p.x + 120, p.y + 26);

  CROP_CATALOG.forEach((crop, i) => {
    const row = shopRowRect(i);
    ctx.fillStyle = state.selectedCropId === crop.id ? '#ffedb8' : '#fffdf4';
    roundRect(ctx, row.x, row.y, row.w, row.h, 7); ctx.fill();
    ctx.strokeStyle = state.selectedCropId === crop.id ? '#e09a00' : '#e2d3ac';
    ctx.lineWidth = state.selectedCropId === crop.id ? 2.2 : 1;
    roundRect(ctx, row.x, row.y, row.w, row.h, 7); ctx.stroke();
    cropDot(ctx, crop, row.x + 18, row.y + 24, 9);
    ctx.fillStyle = INK;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, row.x + 34, row.y + 20);
    ctx.font = '11.5px Georgia, serif';
    ctx.fillStyle = '#7a5a2e';
    ctx.fillText(`${crop.growDays}d grow${crop.regrows ? ' · regrows' : ''} · sells ${crop.sellPrice}c · have ${state.seeds[crop.id]}`, row.x + 34, row.y + 38);
    const buy = buyButtonRect(i);
    const afford = state.coins >= crop.seedPrice;
    ctx.fillStyle = afford ? '#57a639' : '#b8b8ae';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 6); ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Buy · ${crop.seedPrice}c`, buy.x + buy.w / 2, buy.y + 21);
  });

  // Market stall.
  const marketY = p.y + 380;
  ctx.fillStyle = INK;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Market Stall', p.x + 14, marketY);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = '#7a5a2e';
  const basketValue = basketSellValue(state);
  ctx.fillText(`basket holds ${basketTotal(state)} crops · worth ${basketValue}c`, p.x + 130, marketY);
  const sell = sellButtonRect();
  ctx.fillStyle = basketTotal(state) > 0 ? '#e09a00' : '#b8b8ae';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 7); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell basket', sell.x + sell.w / 2, sell.y + 26);
  const ship = shipButtonRect();
  ctx.fillStyle = basketTotal(state) > 0 ? '#e86a5e' : '#b8b8ae';
  roundRect(ctx, ship.x, ship.y, ship.w, ship.h, 7); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.fillText('Ship to festival', ship.x + ship.w / 2, ship.y + 26);

  // Festival goal progress.
  const goalY = p.y + 458;
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Festival Goal', p.x + 14, goalY);
  progressBar(ctx, p.x + 14, goalY + 8, p.w - 28, 16, state.shippedToFestival / FESTIVAL_CROP_GOAL,
    `shipped ${state.shippedToFestival} / ${FESTIVAL_CROP_GOAL} crops`, '#e86a5e');
  progressBar(ctx, p.x + 14, goalY + 30, p.w - 28, 16, state.totalEarned / FESTIVAL_COIN_GOAL,
    `earned ${state.totalEarned} / ${FESTIVAL_COIN_GOAL} coins`, '#e09a00');

  ctx.font = '11.5px Georgia, serif';
  ctx.fillStyle = '#7a5a2e';
  ctx.fillText('WASD / arrows or click to walk · Space/E use tool', p.x + 14, goalY + 60);
  ctx.fillText('1–4 tools · Q cycle seed · refill the can at the well', p.x + 14, goalY + 76);
}

export function basketSellValue(state) {
  let value = state.wildcaps * WILDCAP.sellPrice;
  for (const crop of CROP_CATALOG) value += state.basket[crop.id] * crop.sellPrice;
  return value;
}

function progressBar(ctx, x, y, w, h, fraction, label, color) {
  ctx.fillStyle = '#efe3c2';
  roundRect(ctx, x, y, w, h, 5); ctx.fill();
  ctx.fillStyle = color;
  const filled = Math.max(0, Math.min(1, fraction)) * w;
  if (filled > 4) { roundRect(ctx, x, y, filled, h, 5); ctx.fill(); }
  ctx.strokeStyle = '#c9b183';
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, 5); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 8, y + h - 4.5);
}

function drawBottomBar(ctx, state) {
  const bar = LAYOUT.bottomBar;
  panel(ctx, bar.x, bar.y, bar.w, bar.h);

  // Tool belt.
  TOOLS.forEach((tool, i) => {
    const r = toolButtonRect(i);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#ffc93c' : '#fffdf4';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = active ? '#b5651d' : '#c9b183';
    ctx.lineWidth = active ? 2.6 : 1.2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke();
    drawToolIcon(ctx, tool.id, r.x + 22, r.y + 26);
    ctx.fillStyle = INK;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(tool.label, r.x + 40, r.y + 24);
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = '#7a5a2e';
    ctx.fillText(`key ${tool.key}`, r.x + 40, r.y + 40);
  });

  // Seed pouch chips.
  ctx.fillStyle = INK;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEED POUCH', 512, 658);
  CROP_CATALOG.forEach((crop, i) => {
    const r = seedChipRect(i);
    const selected = state.selectedCropId === crop.id;
    ctx.fillStyle = selected ? '#ffedb8' : '#fffdf4';
    roundRect(ctx, r.x, r.y, r.w, r.h, 7); ctx.fill();
    ctx.strokeStyle = selected ? '#e09a00' : '#c9b183';
    ctx.lineWidth = selected ? 2.4 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 7); ctx.stroke();
    cropDot(ctx, crop, r.x + 16, r.y + 18, 8);
    ctx.fillStyle = INK;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`×${state.seeds[crop.id]}`, r.x + 28, r.y + 23);
    ctx.font = '10px Georgia, serif';
    ctx.fillStyle = '#7a5a2e';
    ctx.fillText(crop.name.slice(0, 9), r.x + 7, r.y + 42);
  });

  // Sleep button.
  const sleep = sleepButtonRect();
  ctx.fillStyle = '#3d5a99';
  roundRect(ctx, sleep.x, sleep.y, sleep.w, sleep.h, 9); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('☾  Sleep →', sleep.x + sleep.w / 2, sleep.y + 30);

  // Second row: basket, coins, water, energy, message.
  const rowY = 730;
  ctx.fillStyle = INK;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('HARVEST BASKET', 24, rowY - 4);
  let bx = 24;
  const basketItems = CROP_CATALOG.map((crop) => ({ crop, count: state.basket[crop.id] }));
  basketItems.push({ crop: WILDCAP, count: state.wildcaps });
  for (const item of basketItems) {
    ctx.fillStyle = item.count > 0 ? '#fff3cf' : '#f4ecd8';
    roundRect(ctx, bx, rowY + 2, 62, 34, 6); ctx.fill();
    ctx.strokeStyle = '#c9b183';
    ctx.lineWidth = 1;
    roundRect(ctx, bx, rowY + 2, 62, 34, 6); ctx.stroke();
    if (item.crop.id === 'wildcap') {
      ctx.fillStyle = item.crop.fruit;
      ctx.beginPath(); ctx.arc(bx + 14, rowY + 19, 7, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#f3e6cf';
      ctx.fillRect(bx + 12, rowY + 19, 4, 7);
    } else {
      cropDot(ctx, item.crop, bx + 14, rowY + 19, 8);
    }
    ctx.fillStyle = INK;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`×${item.count}`, bx + 26, rowY + 24);
    bx += 68;
  }

  // Coins.
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.arc(530, rowY + 19, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c79a1e';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(530, rowY + 19, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a5a12';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', 530, rowY + 24);
  ctx.fillStyle = INK;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins} coins`, 548, rowY + 25);

  // Water + energy bars.
  meterBar(ctx, 700, rowY + 4, 180, 13, state.water / CAN_CAPACITY, '#5b8db8', `Water ${state.water}/${CAN_CAPACITY}`);
  meterBar(ctx, 700, rowY + 22, 180, 13, state.energy / 100, '#57a639', `Energy ${Math.round(state.energy)}`);

  // Message line.
  ctx.fillStyle = '#fffdf4';
  roundRect(ctx, 896, rowY + 2, 360, 34, 6); ctx.fill();
  ctx.strokeStyle = '#c9b183';
  ctx.lineWidth = 1;
  roundRect(ctx, 896, rowY + 2, 360, 34, 6); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '12.5px Georgia, serif';
  ctx.textAlign = 'left';
  wrapText(ctx, state.message, 906, rowY + 17, 342, 14);
}

function meterBar(ctx, x, y, w, h, fraction, color, label) {
  ctx.fillStyle = '#efe3c2';
  roundRect(ctx, x, y, w, h, 4); ctx.fill();
  ctx.fillStyle = color;
  const filled = Math.max(0, Math.min(1, fraction)) * w;
  if (filled > 3) { roundRect(ctx, x, y, filled, h, 4); ctx.fill(); }
  ctx.fillStyle = INK;
  ctx.font = 'bold 10.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 6, y + h - 3);
}

function drawToolIcon(ctx, toolId, x, y) {
  if (toolId === 'water') {
    ctx.fillStyle = '#5b8db8';
    roundRect(ctx, x - 8, y - 6, 16, 12, 3); ctx.fill();
    ctx.strokeStyle = '#3d6a94';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x + 8, y); ctx.lineTo(x + 16, y - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 4, y - 6); ctx.quadraticCurveTo(x, y - 12, x + 6, y - 10); ctx.stroke();
  } else if (toolId === 'seeds') {
    ctx.fillStyle = '#a9743f';
    roundRect(ctx, x - 8, y - 5, 16, 13, 3); ctx.fill();
    ctx.fillStyle = '#57a639';
    ctx.beginPath(); ctx.ellipse(x - 2, y + 2, 3.4, 2, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 3, y + 2, 3.4, 2, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (toolId === 'hoe') {
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 8, y + 8); ctx.lineTo(x + 8, y - 9); ctx.stroke();
    ctx.fillStyle = '#9a9a92';
    ctx.beginPath();
    ctx.moveTo(x + 8, y - 9); ctx.lineTo(x + 16, y - 5); ctx.lineTo(x + 12, y); ctx.lineTo(x + 6, y - 4);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.moveTo(x - 9, y - 3); ctx.lineTo(x + 9, y - 3); ctx.lineTo(x + 6, y + 8); ctx.lineTo(x - 6, y + 8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a9743f';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y - 3, 8, Math.PI, 0); ctx.stroke();
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      line = word;
      lines += 1;
      if (lines >= 2) return;
    } else {
      line = test;
    }
  }
  if (line && lines < 2) ctx.fillText(line, x, y + lines * lineHeight);
}

function drawFloaters(ctx, state) {
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  for (const floater of state.floaters) {
    const alpha = Math.max(0, 1 - floater.age / 1.4);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.text, floater.x, floater.y - floater.age * 34);
  }
  ctx.globalAlpha = 1;
}

function drawFestivalOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(46,32,18,.62)';
  ctx.fillRect(0, 0, 1280, 800);
  // Petal confetti.
  const petalColors = ['#ffc93c', '#e86a5e', '#57a639', '#9b59c9', '#5b8db8'];
  for (let i = 0; i < 70; i++) {
    const px = (i * 181 + Math.sin(state.time + i) * 12) % 1280;
    const py = ((i * 67 + state.time * 60) % 800);
    ctx.fillStyle = petalColors[i % petalColors.length];
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(state.time * 2 + i);
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  panel(ctx, 340, 150, 600, 470);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(state.festivalWon ? 'Festival Triumph!' : 'The Season Ends', 640, 216);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#7a5a2e';
  ctx.fillText(state.festivalWon
    ? 'Emberwick feasts on your harvest — the allotments shine.'
    : 'The festival tables were thin this year. Grow again!', 640, 246);

  const rows = [
    ['Crops shipped to festival', `${state.shippedToFestival} / ${FESTIVAL_CROP_GOAL}`],
    ['Coins earned all season', `${state.totalEarned} / ${FESTIVAL_COIN_GOAL}`],
    ['Crops harvested', String(state.totalHarvested)],
    ['Coins in purse', String(state.coins)],
    ['Season score', String(festivalScore(state))],
  ];
  ctx.font = '17px Georgia, serif';
  rows.forEach(([label, value], i) => {
    const y = 300 + i * 42;
    ctx.fillStyle = '#7a5a2e';
    ctx.textAlign = 'left';
    ctx.fillText(label, 420, y);
    ctx.fillStyle = INK;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(value, 860, y);
    ctx.font = '17px Georgia, serif';
  });

  const restart = restartButtonRect();
  ctx.fillStyle = '#57a639';
  roundRect(ctx, restart.x, restart.y, restart.w, restart.h, 9); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Grow a new season', restart.x + restart.w / 2, restart.y + 33);
}
