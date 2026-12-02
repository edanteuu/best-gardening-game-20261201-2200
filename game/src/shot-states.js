// shot-states.js — deterministic garden tableaux for screenshots (?shot=cover|plant|harvest|
// festival): real game states posed so each frame shows beds at five growth stages, trellis
// vines and straw mulch, glowing rootlinks, tools, inventories, the village order board
// and the four-season calendar exactly as a player would meet them mid-year.

import { weatherForDay } from './garden-state.js';
import { makeDailyOrders } from './market-orders.js';
import { eventForDay } from './garden-events.js';
import { cropNeedsTrellis } from './mulch-and-trellis.js';

// All sixteen crops across the four seasons, growth values spanning all five stages
// (seed 0.05 · sprout 0.2 · leafy 0.45 · budding 0.7 · fruiting 0.9–1.0).
const COVER_PATTERN = [
  ['sunpetal', 1.0], ['cindercarrot', 0.95], ['coppercorn', 0.92], ['dewlettuce', 0.45],
  ['emberberry', 1.0], ['peavine', 0.98], ['moonmelon', 0.92], ['frostmint', 0.2],
  ['violetsquash', 0.98], ['honeyroot', 0.7], ['starplumvine', 0.96], ['velvetgrape', 0.06],
];
const HARVEST_PATTERN = [
  ['emberberry', 1.0], ['violetsquash', 1.0], ['honeyroot', 1.0], ['coppercorn', 0.95],
  ['moonmelon', 1.0], ['sunpetal', 1.0], ['starplumvine', 0.92], ['cindercarrot', 1.0],
  ['peavine', 0.9], ['velvetgrape', 0.7], ['dewlettuce', 1.0], ['frostmint', 0.95],
];

function fillBed(state, bedIndex, pattern, moistureBase) {
  let slot = 0;
  state.beds[bedIndex].forEach((rowPlots) => {
    rowPlots.forEach((plot) => {
      const [cropId, growth] = pattern[slot % pattern.length];
      plot.cropId = cropId;
      plot.growth = growth;
      plot.moisture = Math.min(1, moistureBase + (slot % 4) * 0.09);
      plot.fertility = 0.3 + (slot % 3) * 0.3;
      plot.trellis = cropNeedsTrellis(cropId); // vines in the tableau stand on their frames
      plot.mulchDays = slot % 4 === 1 ? 2 : 0; // a mulched plot in every row of four
      slot += 1;
    });
  });
}

function rotatePattern(pattern, offset) {
  return pattern.map((_, i) => pattern[(i + offset) % pattern.length]);
}

function refreshDaySystems(state) {
  state.orders = makeDailyOrders(state.day, state.seed);
  state.event = eventForDay(state.day, state.seed);
}

export function applyShotState(state, shotName) {
  state.shotMode = shotName;
  if (shotName === 'cover') {
    // Day 12, Sun Season: the cover shows the whole game at once — twelve crops at five
    // stages, the gardener watering with the can, orders on the board, calendar mid-Sun.
    state.day = 12;
    state.weather = 'sunny';
    state.coins = 342;
    state.water = 8;
    state.energy = 64;
    state.shippedToFestival = 14;
    state.totalEarned = 412;
    state.totalHarvested = 31;
    state.ordersDone = 3;
    state.compost = 3;
    state.feats = ['first-harvest', 'ten-harvests', 'first-order', 'compost-maker', 'mulch-layer'];
    state.mulchedPlots = 9;
    fillBed(state, 0, COVER_PATTERN, 0.62);
    fillBed(state, 1, rotatePattern(COVER_PATTERN, 3), 0.7);
    fillBed(state, 2, rotatePattern(COVER_PATTERN, 5), 0.55);
    fillBed(state, 3, rotatePattern(COVER_PATTERN, 7), 0.66);
    state.beds[2][1][2].weed = true;
    state.beds[0][0][0].golden = true; // one golden Sunpetal glints in Bed 1
    state.beds[1][2][1].golden = true; // and a second golden crop sparkles beside the splash in Bed 2
    Object.assign(state.seeds, {
      dewlettuce: 3, frostmint: 4, starbean: 2, peavine: 2, sunpetal: 5, cindercarrot: 3, goldwheat: 2, coppercorn: 1,
      emberberry: 3, amberonion: 1, violetsquash: 1, honeyroot: 2, brambleplum: 1, moonmelon: 2, velvetgrape: 0, starplumvine: 1,
    });
    Object.assign(state.basket, {
      dewlettuce: 2, frostmint: 4, starbean: 1, peavine: 2, sunpetal: 3, cindercarrot: 2, goldwheat: 1, coppercorn: 1,
      emberberry: 2, amberonion: 0, violetsquash: 0, honeyroot: 1, brambleplum: 0, moonmelon: 1, velvetgrape: 0, starplumvine: 1,
    });
    state.wildcaps = 2;
    state.basketGolden = 1;
    refreshDaySystems(state);
    // Make two orders fulfilable so the board shows green Fulfil buttons at a glance.
    state.basket[state.orders[0].cropId] = Math.max(state.basket[state.orders[0].cropId], state.orders[0].qty);
    state.basket[state.orders[2].cropId] = Math.max(state.basket[state.orders[2].cropId], state.orders[2].qty);
    state.tool = 'water';
    state.selectedCropId = 'emberberry';
    state.bee.bedIndex = 1;
    // Centre-frame on the path between the top beds, watering into Bed 2.
    state.gardener.x = 466;
    state.gardener.y = 222;
    state.gardener.facing = 1;
    state.gardener.actionTimer = 10;
    state.message = 'Day 12 · Sun Season — watering Bed 2; rootlinks carry it to the neighbours.';
  } else if (shotName === 'plant') {
    state.day = 3;
    state.weather = 'sunny';
    state.coins = 48;
    state.water = 11;
    state.energy = 82;
    state.shippedToFestival = 0;
    state.totalEarned = 36;
    state.totalHarvested = 4;
    state.compost = 1;
    fillBed(state, 0, [
      ['dewlettuce', 0.3], ['frostmint', 0.5], ['dewlettuce', 0.05], ['starbean', 0.18],
      ['frostmint', 0.65], ['sunpetal', 0.42], ['sunpetal', 0.05], ['sunpetal', 0.05],
      ['sunpetal', 0.05], ['cindercarrot', 0.08], ['sunpetal', 0.05], ['sunpetal', 0.05],
    ], 0.5);
    state.beds[0][1][2].cropId = null;
    state.beds[0][1][3].cropId = null;
    state.beds[0][2][0].cropId = null;
    state.beds[0][2][2].cropId = null;
    state.beds[0][2][3].cropId = null;
    // Bed 2 is half-sown too, so the young garden already looks worked.
    fillBed(state, 1, [
      ['frostmint', 0.22], ['starbean', 0.06], ['frostmint', 0.4], ['dewlettuce', 0.14],
      ['dewlettuce', 0.5], ['sunpetal', 0.05], ['peavine', 0.3], ['frostmint', 0.6],
      ['dewlettuce', 0.08], ['sunpetal', 0.36], ['cindercarrot', 0.16], ['starbean', 0.44],
    ], 0.48);
    state.beds[1][1][2].trellis = true; // the young Pea Vine already has its frame
    state.beds[1][1][2].mulchDays = 3;
    state.beds[0][0][1].mulchDays = 2;
    state.beds[1][2][1].weed = true;
    state.beds[2][0][1].cropId = 'goldwheat';
    state.beds[2][0][1].growth = 0.1;
    state.beds[2][0][1].moisture = 0.5;
    Object.assign(state.seeds, {
      dewlettuce: 4, frostmint: 2, starbean: 2, sunpetal: 4, cindercarrot: 1, goldwheat: 1,
      emberberry: 0, amberonion: 0, violetsquash: 0, brambleplum: 0, moonmelon: 0, velvetgrape: 0,
    });
    Object.assign(state.basket, { dewlettuce: 2, frostmint: 1 });
    refreshDaySystems(state);
    state.tool = 'seeds';
    state.selectedCropId = 'dewlettuce';
    state.bee.bedIndex = 0;
    state.gardener.x = 300;
    state.gardener.y = 246;
    state.gardener.facing = 1;
    state.gardener.actionTimer = 10;
    state.message = 'Day 3 · Sprout Season — Dewlettuce going into Bed 1.';
  } else if (shotName === 'harvest') {
    state.day = 20;
    state.weather = 'cloudy';
    state.coins = 618;
    state.water = 5;
    state.energy = 38;
    state.shippedToFestival = 27;
    state.totalEarned = 764;
    state.totalHarvested = 52;
    state.ordersDone = 7;
    state.compost = 4;
    state.goldenHarvested = 2;
    state.feats = ['first-harvest', 'ten-harvests', 'fifty-harvests', 'first-order', 'six-orders', 'golden-pick'];
    fillBed(state, 0, HARVEST_PATTERN, 0.5);
    fillBed(state, 1, rotatePattern(HARVEST_PATTERN, 4), 0.58);
    fillBed(state, 2, rotatePattern(HARVEST_PATTERN, 2), 0.46);
    fillBed(state, 3, rotatePattern(HARVEST_PATTERN, 6), 0.52);
    state.beds[1][0][0].golden = true;
    Object.assign(state.seeds, { frostmint: 1, sunpetal: 2, emberberry: 1, violetsquash: 1, moonmelon: 1, peavine: 1, honeyroot: 1 });
    Object.assign(state.basket, {
      dewlettuce: 3, frostmint: 5, starbean: 2, peavine: 3, sunpetal: 4, cindercarrot: 3, goldwheat: 3, coppercorn: 2,
      emberberry: 6, amberonion: 2, violetsquash: 2, honeyroot: 2, brambleplum: 1, moonmelon: 2, velvetgrape: 0, starplumvine: 1,
    });
    state.wildcaps = 3;
    state.basketGolden = 2;
    refreshDaySystems(state);
    state.basket[state.orders[0].cropId] = Math.max(state.basket[state.orders[0].cropId], state.orders[0].qty);
    state.tool = 'hands';
    state.selectedCropId = 'moonmelon';
    state.bee.bedIndex = 3;
    state.gardener.x = 648;
    state.gardener.y = 470;
    state.gardener.facing = 1;
    state.gardener.actionTimer = 10;
    state.message = 'Day 20 · Ember Season — Moonmelons ripe! Basket nearly full.';
    state.floaters.push({ x: 690, y: 440, text: '+1 Moonmelon', color: '#b02a22', age: 0.2 });
    state.floaters.push({ x: 210, y: 200, text: '+1 Emberberry', color: '#b02a22', age: 0.5 });
  } else if (shotName === 'festival') {
    state.day = 28;
    state.weather = 'sunny';
    state.coins = 386;
    state.water = 9;
    state.energy = 100;
    state.shippedToFestival = 47;
    state.totalEarned = 1048;
    state.totalHarvested = 63;
    state.ordersDone = 11;
    state.goldenHarvested = 3;
    state.feats = ['first-harvest', 'ten-harvests', 'fifty-harvests', 'first-order', 'six-orders', 'golden-pick', 'compost-maker', 'season-seller', 'festival-half', 'rootlink-keeper', 'mulch-layer', 'almanac-trader'];
    state.mulchedPlots = 14;
    state.risingArrowSales = 4;
    fillBed(state, 0, COVER_PATTERN, 0.6);
    fillBed(state, 1, rotatePattern(COVER_PATTERN, 4), 0.64);
    fillBed(state, 2, rotatePattern(COVER_PATTERN, 6), 0.58);
    fillBed(state, 3, rotatePattern(HARVEST_PATTERN, 3), 0.62);
    Object.assign(state.seeds, { sunpetal: 1, goldwheat: 1 });
    Object.assign(state.basket, { frostmint: 1, emberberry: 1, moonmelon: 1 });
    state.wildcaps = 1;
    refreshDaySystems(state);
    state.tool = 'hands';
    state.bee.bedIndex = 0;
    state.gardener.x = 240;
    state.gardener.y = 470;
    state.screen = 'festival';
    state.festivalWon = true;
    state.message = 'Festival day — 47 crops shipped!';
  } else {
    state.weather = weatherForDay(state.day, state.seed);
  }
  state.messageTimer = 999;
}
