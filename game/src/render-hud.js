// render-hud.js — everything around the beds: the four-season 28-day calendar with a
// three-day forecast across the top, the sixteen-crop seed shop with almanac trend
// arrows and the village order board on the right, and the five-tool belt with seed
// pouch, harvest basket, coins, compost, water and energy along the bottom. Also
// exports the click rectangles.

import { CROP_BY_ID, CROP_CATALOG, GOLDEN_SELL_MULTIPLIER, WILDCAP } from './crop-catalog.js';
import {
  CAN_UPGRADE_COSTS, FESTIVAL_COIN_GOAL, FESTIVAL_CROP_GOAL, LAYOUT, SEASON_DAYS,
  basketTotal, canCapacityOf,
} from './garden-state.js';
import { roundRect } from './render-garden.js';
import { festivalRibbons, festivalScore } from './day-cycle.js';
import {
  SEASONS, forecastForDay, seasonOfDay,
} from './season-calendar.js';
import { almanacHeadlineToday, almanacSellPriceToday, trendArrowForCropOnDay } from './price-almanac.js';
import { canFulfilOrder, orderProgressInBasket } from './market-orders.js';
import { GARDEN_FEATS, orderRewardToday, sellMultiplierToday } from './garden-events.js';

const INK = '#4a2f16';
const PANEL = '#fff8e7';
const PANEL_EDGE = '#b5651d';

export const TOOLS = [
  { id: 'seeds', label: 'Seeds', key: '1' },
  { id: 'water', label: 'Water', key: '2' },
  { id: 'hands', label: 'Harvest', key: '3' },
  { id: 'hoe', label: 'Hoe', key: '4' },
  { id: 'mulch', label: 'Mulch', key: '5' },
];

export function toolButtonRect(index) {
  return { x: 24 + index * 99, y: 662, w: 92, h: 48 };
}
export function seedChipRect(index) {
  return { x: 528 + index * 36, y: 662, w: 33, h: 48 };
}
export function sleepButtonRect() {
  return { x: 1104, y: 662, w: 152, h: 48 };
}
export function shopRowRect(index) {
  const p = LAYOUT.shopPanel;
  const col = index % 2;
  const row = Math.floor(index / 2);
  return { x: p.x + 11 + col * 163, y: p.y + 60 + row * 31, w: 156, h: 29 };
}
export function buyButtonRect(index) {
  const row = shopRowRect(index);
  return { x: row.x + row.w - 47, y: row.y + 3, w: 42, h: 23 };
}
export function orderRowRect(index) {
  const p = LAYOUT.shopPanel;
  return { x: p.x + 11, y: p.y + 324 + index * 34, w: p.w - 22, h: 31 };
}
export function fulfilButtonRect(index) {
  const row = orderRowRect(index);
  return { x: row.x + row.w - 84, y: row.y + 4, w: 78, h: 23 };
}
export function sellButtonRect() {
  return { x: LAYOUT.shopPanel.x + 11, y: LAYOUT.shopPanel.y + 430, w: 156, h: 34 };
}
export function shipButtonRect() {
  return { x: LAYOUT.shopPanel.x + 173, y: LAYOUT.shopPanel.y + 430, w: 156, h: 34 };
}
export function canUpgradeButtonRect() {
  return { x: LAYOUT.shopPanel.x + 173, y: LAYOUT.shopPanel.y + 470, w: 156, h: 25 };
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
  } else if (weather) {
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
  const season = seasonOfDay(state.day);
  ctx.fillStyle = INK;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Sprout & Ember', cal.x + 14, cal.y + 25);
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillStyle = '#7a5a2e';
  ctx.fillText('Emberwick Allotments', cal.x + 172, cal.y + 25);
  const daysLeft = SEASON_DAYS - state.day;
  const weatherName = state.weather === 'sunny' ? 'Sunny' : state.weather === 'rain' ? 'Rainy' : 'Cloudy';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = season.color;
  const dayLine = `Day ${Math.min(state.day, SEASON_DAYS)} · ${season.title} · ${weatherName}`;
  ctx.fillText(dayLine, cal.x + 14, cal.y + 48);
  const dayLineW = ctx.measureText(dayLine).width;
  ctx.fillStyle = '#7a5a2e';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.fillText(`${daysLeft === 0 ? 'Festival day!' : `Festival in ${daysLeft}d`} · ${state.event.name}`, cal.x + 24 + dayLineW, cal.y + 48);

  // 28 day cells in four season bands, each band labelled — big numerals so the
  // season's calendar reads at a glance even at thumbnail size.
  const cellW = 27.5;
  const cellStep = 29.5;
  const startX = cal.x + 400;
  SEASONS.forEach((bandSeason, bandIndex) => {
    const bandX = startX + bandIndex * 7 * cellStep - 3;
    const bandW = 7 * cellStep - 2;
    ctx.fillStyle = bandSeason.soft;
    roundRect(ctx, bandX, cal.y + 5, bandW, 56, 6); ctx.fill();
    ctx.fillStyle = bandSeason.color;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(bandSeason.name.toUpperCase(), bandX + bandW / 2, cal.y + 16);
  });
  for (let day = 1; day <= SEASON_DAYS; day++) {
    const cx = startX + (day - 1) * cellStep;
    const cy = cal.y + 20;
    const isToday = day === state.day;
    const isPast = day < state.day;
    const isFestival = day === SEASON_DAYS;
    ctx.fillStyle = isToday ? '#ffc93c' : isFestival ? '#e86a5e' : isPast ? '#d8c9a8' : '#fffdf4';
    roundRect(ctx, cx, cy, cellW, 37, 5); ctx.fill();
    ctx.strokeStyle = isToday ? '#b5651d' : '#c9b183';
    ctx.lineWidth = isToday ? 2.6 : 1;
    roundRect(ctx, cx, cy, cellW, 37, 5); ctx.stroke();
    ctx.fillStyle = isFestival ? '#fff8e7' : INK;
    ctx.font = `bold ${isToday ? 17 : 14}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(isFestival ? '★' : String(day), cx + cellW / 2, cy + 17);
    if (isPast) {
      ctx.strokeStyle = '#7a9a3a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx + 7, cy + 27); ctx.lineTo(cx + 11.5, cy + 32); ctx.lineTo(cx + 20, cy + 22);
      ctx.stroke();
    } else if (isToday) {
      drawWeatherIcon(ctx, state.weather, cx + cellW / 2, cy + 28, 0.38);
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
  const season = seasonOfDay(state.day);
  ctx.fillStyle = INK;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Seed Shop — 16 crops', p.x + 12, p.y + 25);
  ctx.font = 'bold 9px Georgia, serif';
  ctx.fillStyle = '#3d7d27';
  ctx.fillText(almanacHeadlineToday(CROP_CATALOG, state.day, state.seed), p.x + 180, p.y + 25);

  // Season banner with the three-day forecast.
  ctx.fillStyle = season.soft;
  roundRect(ctx, p.x + 11, p.y + 31, p.w - 22, 27, 6); ctx.fill();
  ctx.fillStyle = season.color;
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.fillText(`${season.title}: ${season.name} crops pay ×1.5`, p.x + 19, p.y + 49);
  const forecast = forecastForDay(state.day, state.seed);
  forecast.forEach((entry, i) => {
    const fx = p.x + 252 + i * 30;
    if (entry.weather) drawWeatherIcon(ctx, entry.weather, fx, p.y + 42, 0.62);
    ctx.fillStyle = '#7a5a2e';
    ctx.font = 'bold 9.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(entry.day > 28 ? '★' : `d${entry.day}`, fx, p.y + 57);
    ctx.textAlign = 'left';
  });

  CROP_CATALOG.forEach((crop, i) => {
    const row = shopRowRect(i);
    const inSeason = crop.season === season.id;
    ctx.fillStyle = state.selectedCropId === crop.id ? '#ffedb8' : '#fffdf4';
    roundRect(ctx, row.x, row.y, row.w, row.h, 6); ctx.fill();
    ctx.strokeStyle = state.selectedCropId === crop.id ? '#e09a00' : inSeason ? SEASONS[crop.season].color : '#e2d3ac';
    ctx.lineWidth = state.selectedCropId === crop.id ? 2.2 : inSeason ? 1.8 : 1;
    roundRect(ctx, row.x, row.y, row.w, row.h, 6); ctx.stroke();
    // A season-coloured spine on the row's left edge: which season rewards this crop.
    ctx.fillStyle = SEASONS[crop.season].color;
    roundRect(ctx, row.x + 2.5, row.y + 4, 4.5, row.h - 8, 2); ctx.fill();
    cropDot(ctx, crop, row.x + 16, row.y + 15, 8.4);
    ctx.fillStyle = INK;
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, row.x + 28, row.y + 13);
    ctx.font = 'bold 10.5px Georgia, serif';
    const arrow = trendArrowForCropOnDay(crop, state.day, state.seed);
    ctx.fillStyle = arrow === '▲' ? '#3d7d27' : arrow === '▼' ? '#b02a22' : '#7a5a2e';
    ctx.fillText(`${crop.growDays}d${crop.regrows ? '↻' : ''}${crop.needsTrellis ? ' ⩜' : ''} · ${almanacSellPriceToday(crop, state.day, state.seed)}c${arrow} · ×${state.seeds[crop.id]}`, row.x + 28, row.y + 25);
    const buy = buyButtonRect(i);
    const afford = state.coins >= crop.seedPrice;
    ctx.fillStyle = afford ? '#57a639' : '#b8b8ae';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 5); ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${crop.seedPrice}c`, buy.x + buy.w / 2, buy.y + 16);
  });

  // Village order board.
  ctx.fillStyle = INK;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Village Orders', p.x + 12, p.y + 316);
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.fillStyle = '#7a5a2e';
  ctx.fillText(`premium pay · ${state.ordersDone} filled`, p.x + 148, p.y + 316);
  state.orders.forEach((order, i) => {
    const row = orderRowRect(i);
    const crop = CROP_BY_ID[order.cropId];
    const ready = canFulfilOrder(state, order);
    ctx.fillStyle = order.done ? '#e8e2cc' : ready ? '#e2f2c4' : '#fffdf4';
    roundRect(ctx, row.x, row.y, row.w, row.h, 6); ctx.fill();
    ctx.strokeStyle = ready ? '#57a639' : '#e2d3ac';
    ctx.lineWidth = ready ? 2 : 1;
    roundRect(ctx, row.x, row.y, row.w, row.h, 6); ctx.stroke();
    cropDot(ctx, crop, row.x + 15, row.y + 16, 8.4);
    ctx.fillStyle = INK;
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.fillText(order.done ? `${order.regular} — filled ✓` : `${order.regular}: ${order.qty}× ${crop.name}`, row.x + 28, row.y + 14);
    ctx.font = 'bold 10.5px Georgia, serif';
    ctx.fillStyle = '#7a5a2e';
    ctx.fillText(order.done ? 'thank you!' : `basket ${orderProgressInBasket(state, order)}/${order.qty} · pays ${orderRewardToday(state, order)}c`, row.x + 28, row.y + 27);
    if (!order.done) {
      const fulfil = fulfilButtonRect(i);
      ctx.fillStyle = ready ? '#57a639' : '#b8b8ae';
      roundRect(ctx, fulfil.x, fulfil.y, fulfil.w, fulfil.h, 5); ctx.fill();
      ctx.fillStyle = '#fff8e7';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Fulfil', fulfil.x + fulfil.w / 2, fulfil.y + 17);
      ctx.textAlign = 'left';
    }
  });

  // Market stall + can upgrade.
  const sell = sellButtonRect();
  ctx.fillStyle = basketTotal(state) > 0 ? '#e09a00' : '#b8b8ae';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 7); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Sell basket · ${basketSellValue(state)}c`, sell.x + sell.w / 2, sell.y + 23);
  const ship = shipButtonRect();
  ctx.fillStyle = basketTotal(state) > 0 ? '#e86a5e' : '#b8b8ae';
  roundRect(ctx, ship.x, ship.y, ship.w, ship.h, 7); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.fillText('Ship to festival', ship.x + ship.w / 2, ship.y + 23);

  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`Feats ${state.feats.length}/${GARDEN_FEATS.length}`, p.x + 12, p.y + 482);
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillStyle = '#7a5a2e';
  ctx.fillText(`compost ×${state.compost} · golden ×${state.goldenHarvested}`, p.x + 12, p.y + 497);
  const upgrade = canUpgradeButtonRect();
  const nextCost = CAN_UPGRADE_COSTS[state.canLevel];
  ctx.fillStyle = nextCost && state.coins >= nextCost ? '#5b8db8' : '#b8b8ae';
  roundRect(ctx, upgrade.x, upgrade.y, upgrade.w, upgrade.h, 6); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(nextCost ? `Bigger can · ${nextCost}c` : 'Largest can ✓', upgrade.x + upgrade.w / 2, upgrade.y + 18);
  ctx.textAlign = 'left';

  // Festival goal progress.
  const goalY = p.y + 503;
  progressBar(ctx, p.x + 11, goalY, p.w - 22, 12, state.shippedToFestival / FESTIVAL_CROP_GOAL,
    `shipped ${state.shippedToFestival} / ${FESTIVAL_CROP_GOAL} crops`, '#e86a5e');
  progressBar(ctx, p.x + 11, goalY + 14, p.w - 22, 12, state.totalEarned / FESTIVAL_COIN_GOAL,
    `earned ${state.totalEarned} / ${FESTIVAL_COIN_GOAL} coins`, '#e09a00');
}

export function basketSellValue(state) {
  let value = state.wildcaps * WILDCAP.sellPrice;
  let goldenLeft = state.basketGolden;
  for (const crop of CROP_CATALOG) {
    const price = almanacSellPriceToday(crop, state.day, state.seed);
    value += state.basket[crop.id] * price;
    // Golden crops in the basket sell at triple: add the extra two shares.
    const goldenHere = Math.min(goldenLeft, state.basket[crop.id]);
    value += goldenHere * price * (GOLDEN_SELL_MULTIPLIER - 1);
    goldenLeft -= goldenHere;
  }
  return Math.round(value * sellMultiplierToday(state));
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
    drawToolIcon(ctx, tool.id, r.x + 18, r.y + 26);
    ctx.fillStyle = INK;
    ctx.font = 'bold 13.5px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(tool.label, r.x + 34, r.y + 24);
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = '#7a5a2e';
    ctx.fillText(`key ${tool.key}`, r.x + 34, r.y + 40);
  });

  // Seed pouch chips: all sixteen crops, compact.
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEED POUCH — 16 CROPS', 528, 658);
  CROP_CATALOG.forEach((crop, i) => {
    const r = seedChipRect(i);
    const selected = state.selectedCropId === crop.id;
    ctx.fillStyle = selected ? '#ffedb8' : '#fffdf4';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
    ctx.strokeStyle = selected ? '#e09a00' : '#c9b183';
    ctx.lineWidth = selected ? 2.4 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.stroke();
    cropDot(ctx, crop, r.x + 10, r.y + 13, 7);
    ctx.fillStyle = INK;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`×${state.seeds[crop.id]}`, r.x + 19, r.y + 18);
    ctx.font = 'bold 8.5px Georgia, serif';
    ctx.fillStyle = SEASONS[crop.season].color;
    ctx.fillText(crop.name.slice(0, 6), r.x + 3, r.y + 32);
    ctx.fillStyle = '#7a5a2e';
    ctx.fillText(SEASONS[crop.season].name, r.x + 3, r.y + 42);
  });

  // Sleep button.
  const sleep = sleepButtonRect();
  ctx.fillStyle = '#3d5a99';
  roundRect(ctx, sleep.x, sleep.y, sleep.w, sleep.h, 9); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('☾  Sleep →', sleep.x + sleep.w / 2, sleep.y + 30);

  // Second row: basket, coins, compost, water, energy, message.
  const rowY = 730;
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.basketGolden > 0 ? `HARVEST BASKET  ★${state.basketGolden} golden ×3` : 'HARVEST BASKET', 24, rowY - 4);
  let bx = 24;
  const basketItems = CROP_CATALOG.map((crop) => ({ crop, count: state.basket[crop.id] }));
  basketItems.push({ crop: WILDCAP, count: state.wildcaps });
  for (const item of basketItems) {
    ctx.fillStyle = item.count > 0 ? '#fff3cf' : '#f4ecd8';
    roundRect(ctx, bx, rowY + 2, 38, 34, 6); ctx.fill();
    ctx.strokeStyle = '#c9b183';
    ctx.lineWidth = 1;
    roundRect(ctx, bx, rowY + 2, 38, 34, 6); ctx.stroke();
    if (item.crop.id === 'wildcap') {
      ctx.fillStyle = item.crop.fruit;
      ctx.beginPath(); ctx.arc(bx + 11, rowY + 19, 6, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#f3e6cf';
      ctx.fillRect(bx + 9, rowY + 19, 4, 7);
    } else {
      cropDot(ctx, item.crop, bx + 11, rowY + 19, 6.5);
    }
    ctx.fillStyle = INK;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`×${item.count}`, bx + 19, rowY + 24);
    bx += 42;
  }
  // Coins.
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.arc(756, rowY + 19, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c79a1e';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(756, rowY + 19, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a5a12';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', 756, rowY + 24);
  ctx.fillStyle = INK;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins}`, 772, rowY + 25);

  // Water + energy bars.
  const capacity = canCapacityOf(state);
  meterBar(ctx, 824, rowY + 4, 138, 13, state.water / capacity, '#5b8db8', `Water ${state.water}/${capacity}`);
  meterBar(ctx, 824, rowY + 22, 138, 13, state.energy / 100, '#57a639', `Energy ${Math.round(state.energy)}`);

  // Message line.
  ctx.fillStyle = '#fffdf4';
  roundRect(ctx, 972, rowY + 2, 284, 34, 6); ctx.fill();
  ctx.strokeStyle = '#c9b183';
  ctx.lineWidth = 1;
  roundRect(ctx, 972, rowY + 2, 284, 34, 6); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'left';
  wrapText(ctx, state.message, 981, rowY + 17, 266, 14);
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
  } else if (toolId === 'mulch') {
    ctx.fillStyle = '#e8c96a';
    roundRect(ctx, x - 9, y - 5, 18, 13, 3); ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x - 3, y - 5); ctx.lineTo(x - 3, y + 8);
    ctx.moveTo(x + 4, y - 5); ctx.lineTo(x + 4, y + 8);
    ctx.stroke();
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
  panel(ctx, 340, 130, 600, 500);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(state.festivalWon ? 'Festival Triumph!' : 'The Season Ends', 640, 196);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#7a5a2e';
  ctx.fillText(state.festivalWon
    ? 'Emberwick feasts on your harvest — the allotments shine.'
    : 'The festival tables were thin this year. Grow again!', 640, 226);

  const rows = [
    ['Crops shipped to festival', `${state.shippedToFestival} / ${FESTIVAL_CROP_GOAL}`],
    ['Coins earned all season', `${state.totalEarned} / ${FESTIVAL_COIN_GOAL}`],
    ['Crops harvested', String(state.totalHarvested)],
    ['Village orders filled', String(state.ordersDone)],
    ['Garden feats earned', `${state.feats.length} / ${GARDEN_FEATS.length}`],
    ['Golden crops picked', String(state.goldenHarvested)],
    ['Season score', String(festivalScore(state))],
  ];
  ctx.font = '17px Georgia, serif';
  rows.forEach(([label, value], i) => {
    const y = 268 + i * 34;
    ctx.fillStyle = '#7a5a2e';
    ctx.textAlign = 'left';
    ctx.fillText(label, 420, y);
    ctx.fillStyle = INK;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(value, 860, y);
    ctx.font = '17px Georgia, serif';
  });

  // Festival judging ribbons: three named awards pinned under the season's numbers.
  const ribbons = festivalRibbons(state);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#7a5a2e';
  ctx.textAlign = 'left';
  ctx.fillText('Festival judging ribbons:', 420, 516);
  ribbons.forEach((ribbon, i) => {
    const rx = 420 + i * 148;
    ctx.fillStyle = ribbon.earned ? '#e8493f' : '#d8c9a8';
    ctx.beginPath(); ctx.arc(rx + 14, 540, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ribbon.earned ? '#fff8e7' : '#7a5a2e';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ribbon.earned ? '★' : '·', rx + 14, 545);
    ctx.fillStyle = INK;
    ctx.font = 'bold 11.5px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(ribbon.name, rx + 30, 537);
    ctx.font = '10px Georgia, serif';
    ctx.fillStyle = '#7a5a2e';
    ctx.fillText(ribbon.detail, rx + 30, 550);
  });

  const restart = restartButtonRect();
  ctx.fillStyle = '#57a639';
  roundRect(ctx, restart.x, restart.y, restart.w, restart.h, 9); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Grow a new season', restart.x + restart.w / 2, restart.y + 33);
}
