// shot-states.js — deterministic garden tableaux for screenshots (?shot=cover|plant|harvest|
// festival): real game states posed so each frame shows beds, tools, inventories and the
// season calendar exactly as a player would meet them mid-season.

import { weatherForDay } from './garden-state.js';

// Growth values chosen so every bed shows seed, sprout, leafy and fruiting side by side.
const COVER_PATTERN = [
  ['sunpetal', 1.0], ['emberberry', 0.78], ['frostmint', 0.45], ['goldwheat', 0.2],
  ['moonmelon', 0.66], ['sunpetal', 0.4], ['violetsquash', 0.9], ['emberberry', 1.0],
  ['frostmint', 0.85], ['goldwheat', 0.55], ['sunpetal', 0.15], ['moonmelon', 0.35],
];
const HARVEST_PATTERN = [
  ['emberberry', 1.0], ['sunpetal', 1.0], ['moonmelon', 1.0], ['frostmint', 0.8],
  ['goldwheat', 1.0], ['violetsquash', 1.0], ['emberberry', 0.7], ['sunpetal', 0.9],
  ['frostmint', 1.0], ['moonmelon', 0.85], ['goldwheat', 0.6], ['violetsquash', 1.0],
];

function fillBed(state, bedIndex, pattern, moistureBase) {
  let slot = 0;
  state.beds[bedIndex].forEach((rowPlots) => {
    rowPlots.forEach((plot) => {
      const [cropId, growth] = pattern[slot % pattern.length];
      plot.cropId = cropId;
      plot.growth = growth;
      plot.moisture = Math.min(1, moistureBase + (slot % 4) * 0.09);
      slot += 1;
    });
  });
}

function rotatePattern(pattern, offset) {
  return pattern.map((_, i) => pattern[(i + offset) % pattern.length]);
}

export function applyShotState(state, shotName) {
  state.shotMode = shotName;
  if (shotName === 'cover') {
    state.day = 12;
    state.weather = 'sunny';
    state.coins = 342;
    state.water = 8;
    state.energy = 64;
    state.shippedToFestival = 14;
    state.totalEarned = 412;
    state.totalHarvested = 31;
    fillBed(state, 0, COVER_PATTERN, 0.62);
    fillBed(state, 1, rotatePattern(COVER_PATTERN, 3), 0.7);
    fillBed(state, 2, rotatePattern(COVER_PATTERN, 5), 0.55);
    fillBed(state, 3, rotatePattern(COVER_PATTERN, 7), 0.66);
    state.beds[2][1][2].weed = true;
    Object.assign(state.seeds, { frostmint: 4, sunpetal: 5, emberberry: 3, goldwheat: 2, violetsquash: 1, moonmelon: 2 });
    Object.assign(state.basket, { frostmint: 4, sunpetal: 3, emberberry: 2, goldwheat: 1, violetsquash: 0, moonmelon: 1 });
    state.wildcaps = 2;
    state.tool = 'water';
    state.selectedCropId = 'emberberry';
    state.bee.bedIndex = 1;
    state.gardener.x = 600;
    state.gardener.y = 232;
    state.gardener.facing = 1;
    state.gardener.actionTimer = 10;
    state.message = 'Day 12 — watering the Emberberries before the sun climbs.';
  } else if (shotName === 'plant') {
    state.day = 3;
    state.weather = 'sunny';
    state.coins = 48;
    state.water = 11;
    state.energy = 82;
    state.shippedToFestival = 0;
    state.totalEarned = 36;
    state.totalHarvested = 4;
    fillBed(state, 0, [
      ['sunpetal', 0.3], ['frostmint', 0.5], ['sunpetal', 0.05], ['emberberry', 0.18],
      ['frostmint', 0.65], ['sunpetal', 0.42], [null, 0], [null, 0],
      [null, 0], ['goldwheat', 0.08], [null, 0], [null, 0],
    ].map(([cropId, growth]) => [cropId ?? 'sunpetal', growth]), 0.5);
    state.beds[0][1][2].cropId = null;
    state.beds[0][1][3].cropId = null;
    state.beds[0][2][0].cropId = null;
    state.beds[0][2][2].cropId = null;
    state.beds[0][2][3].cropId = null;
    // Bed 2 is half-sown too, so the young garden already looks worked.
    fillBed(state, 1, [
      ['frostmint', 0.22], ['emberberry', 0.06], ['frostmint', 0.4], ['sunpetal', 0.14],
      ['sunpetal', 0.5], ['goldwheat', 0.05], ['emberberry', 0.3], ['frostmint', 0.6],
      ['sunpetal', 0.08], ['sunpetal', 0.36], ['goldwheat', 0.16], ['emberberry', 0.44],
    ], 0.48);
    state.beds[1][2][1].weed = true;
    state.beds[2][0][1].cropId = 'violetsquash';
    state.beds[2][0][1].growth = 0.1;
    state.beds[2][0][1].moisture = 0.5;
    Object.assign(state.seeds, { frostmint: 2, sunpetal: 6, emberberry: 3, goldwheat: 2, violetsquash: 1, moonmelon: 0 });
    Object.assign(state.basket, { frostmint: 2, sunpetal: 1, emberberry: 0, goldwheat: 0, violetsquash: 0, moonmelon: 0 });
    state.tool = 'seeds';
    state.selectedCropId = 'sunpetal';
    state.bee.bedIndex = 0;
    state.gardener.x = 300;
    state.gardener.y = 246;
    state.gardener.facing = 1;
    state.gardener.actionTimer = 10;
    state.message = 'Day 3 — Sunpetal seeds going into Bed 1.';
  } else if (shotName === 'harvest') {
    state.day = 20;
    state.weather = 'cloudy';
    state.coins = 618;
    state.water = 5;
    state.energy = 38;
    state.shippedToFestival = 27;
    state.totalEarned = 764;
    state.totalHarvested = 52;
    fillBed(state, 0, HARVEST_PATTERN, 0.5);
    fillBed(state, 1, rotatePattern(HARVEST_PATTERN, 4), 0.58);
    fillBed(state, 2, rotatePattern(HARVEST_PATTERN, 2), 0.46);
    fillBed(state, 3, rotatePattern(HARVEST_PATTERN, 6), 0.52);
    Object.assign(state.seeds, { frostmint: 1, sunpetal: 2, emberberry: 1, goldwheat: 0, violetsquash: 1, moonmelon: 1 });
    Object.assign(state.basket, { frostmint: 5, sunpetal: 4, emberberry: 6, goldwheat: 3, violetsquash: 2, moonmelon: 2 });
    state.wildcaps = 3;
    state.tool = 'hands';
    state.selectedCropId = 'moonmelon';
    state.bee.bedIndex = 3;
    state.gardener.x = 648;
    state.gardener.y = 470;
    state.gardener.facing = 1;
    state.gardener.actionTimer = 10;
    state.message = 'Day 20 — Moonmelons ripe! Basket nearly full.';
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
    fillBed(state, 0, COVER_PATTERN, 0.6);
    fillBed(state, 1, rotatePattern(COVER_PATTERN, 4), 0.64);
    fillBed(state, 2, rotatePattern(COVER_PATTERN, 6), 0.58);
    fillBed(state, 3, rotatePattern(HARVEST_PATTERN, 3), 0.62);
    Object.assign(state.seeds, { frostmint: 0, sunpetal: 1, emberberry: 0, goldwheat: 1, violetsquash: 0, moonmelon: 0 });
    Object.assign(state.basket, { frostmint: 1, sunpetal: 0, emberberry: 1, goldwheat: 0, violetsquash: 0, moonmelon: 1 });
    state.wildcaps = 1;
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
