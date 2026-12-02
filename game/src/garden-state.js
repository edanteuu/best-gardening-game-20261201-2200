// garden-state.js — the whole garden in one object: four beds of plots on four soils
// (each plot tracking its mulch and trellis), the gardener, coins, water, energy,
// compost, seed pouch, harvest basket, the village order board, the day's event,
// garden feats, weather and the four-season 28-day clock.

import { CROP_CATALOG } from './crop-catalog.js';
import { makeDailyOrders } from './market-orders.js';
import { eventForDay } from './garden-events.js';

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const SEASON_DAYS = 28;
export const FESTIVAL_CROP_GOAL = 40;
export const FESTIVAL_COIN_GOAL = 900;
export const CAN_CAPACITY = 12;
export const CAN_UPGRADE_COSTS = [120, 260];
export const CAN_CAPACITIES = [12, 18, 26];
export const DAY_ENERGY = 100;

// Screen layout shared by rendering and input: season calendar strip on top, beds
// centre-left, shop + orders panel on the right, tool belt and inventories along the bottom.
export const LAYOUT = {
  calendar: { x: 16, y: 10, w: 1248, h: 62 },
  beds: [
    { x: 20, y: 92, w: 424, h: 246 },
    { x: 456, y: 92, w: 424, h: 246 },
    { x: 20, y: 350, w: 424, h: 246 },
    { x: 456, y: 350, w: 424, h: 246 },
  ],
  plotCols: 4,
  plotRows: 3,
  well: { x: 440, y: 340, r: 34 },
  mushroomSpots: [
    { x: 90, y: 616 }, { x: 250, y: 624 }, { x: 700, y: 618 },
  ],
  shopPanel: { x: 892, y: 88, w: 372, h: 548 },
  bottomBar: { x: 16, y: 644, w: 1248, h: 144 },
};

export function plotRect(bedIndex, col, row) {
  const bed = LAYOUT.beds[bedIndex];
  const pad = 14;
  const gap = 8;
  const w = (bed.w - pad * 2 - gap * (LAYOUT.plotCols - 1)) / LAYOUT.plotCols;
  const h = (bed.h - pad * 2 - 22 - gap * (LAYOUT.plotRows - 1)) / LAYOUT.plotRows;
  return { x: bed.x + pad + col * (w + gap), y: bed.y + pad + 22 + row * (h + gap), w, h };
}

export function plotCenter(bedIndex, col, row) {
  const r = plotRect(bedIndex, col, row);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

// A tiny seeded random generator so shot states, weather, orders and events are reproducible.
export function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const WEATHERS = ['sunny', 'sunny', 'cloudy', 'sunny', 'rain', 'cloudy', 'sunny', 'rain', 'cloudy', 'sunny'];

export function weatherForDay(day, seed) {
  const rand = makeSeededRandom(seed * 7919 + day * 104729);
  return WEATHERS[Math.floor(rand() * WEATHERS.length)];
}

function makeEmptyPlot() {
  return {
    cropId: null, growth: 0, moisture: 0.45, fertility: 0.3,
    weed: false, pest: false, golden: false, popTimer: 0,
    mulchDays: 0, trellis: false,
  };
}

export function createGardenState(seed = 1) {
  const beds = LAYOUT.beds.map(() =>
    Array.from({ length: LAYOUT.plotRows }, () =>
      Array.from({ length: LAYOUT.plotCols }, makeEmptyPlot)));
  const seeds = {};
  const basket = {};
  for (const crop of CROP_CATALOG) { seeds[crop.id] = 0; basket[crop.id] = 0; }
  seeds.dewlettuce = 4;
  seeds.frostmint = 3;
  seeds.sunpetal = 2;
  return {
    seed,
    day: 1,
    weather: weatherForDay(1, seed),
    event: eventForDay(1, seed),
    coins: 60,
    water: CAN_CAPACITY,
    canLevel: 0,
    energy: DAY_ENERGY,
    beds,
    seeds,
    basket,
    basketGolden: 0,
    wildcaps: 0,
    wildcapsForaged: 0,
    compost: 2,
    compostMade: 0,
    orders: makeDailyOrders(1, seed),
    ordersDone: 0,
    feats: [],
    goldenHarvested: 0,
    seasonSales: 0,
    selectedCropId: 'dewlettuce',
    tool: 'seeds',
    gardener: { x: 440, y: 360, targetX: null, targetY: null, facing: 1, walkPhase: 0, actionTimer: 0, pendingAction: null },
    bee: { bedIndex: 0, x: 200, y: 150, phase: 0, retargetTimer: 6 },
    mushrooms: LAYOUT.mushroomSpots.map(() => ({ ready: true })),
    shippedToFestival: 0,
    totalEarned: 0,
    totalHarvested: 0,
    mulchedPlots: 0,
    risingArrowSales: 0,
    particles: [],
    floaters: [],
    message: 'Day 1 of Sprout Season — plant quick greens, water the beds, sleep to grow.',
    messageTimer: 6,
    screen: 'playing', // 'playing' | 'festival'
    festivalWon: false,
    time: 0,
    shotMode: null,
  };
}

export function canCapacityOf(state) {
  return CAN_CAPACITIES[state.canLevel] ?? CAN_CAPACITY;
}

export function eachPlot(state, visit) {
  state.beds.forEach((bed, bedIndex) => {
    bed.forEach((rowPlots, row) => {
      rowPlots.forEach((plot, col) => visit(plot, bedIndex, col, row));
    });
  });
}

export function basketTotal(state) {
  let total = state.wildcaps;
  for (const crop of CROP_CATALOG) total += state.basket[crop.id];
  return total;
}

export function plantedPlotCount(state) {
  let count = 0;
  eachPlot(state, (plot) => { if (plot.cropId) count += 1; });
  return count;
}

export function showMessage(state, text) {
  state.message = text;
  state.messageTimer = 4.5;
}

export function addFloater(state, x, y, text, color = '#7a4a12') {
  state.floaters.push({ x, y, text, color, age: 0 });
}

export function burstParticles(state, x, y, color, count = 10, spread = 60) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 20 + Math.random() * spread;
    state.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 30,
      life: 0.5 + Math.random() * 0.4, age: 0, color, size: 2 + Math.random() * 3,
    });
  }
}
