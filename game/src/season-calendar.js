// season-calendar.js — the four-season year: Sprout, Sun, Ember and Frost, seven days each.
// The season decides what grows fast and what sells dear, so planting is always a choice
// between what pays now and what the coming season will reward.

import { makeSeededRandom, weatherForDay } from './garden-state.js';

export const SEASON_LENGTH_DAYS = 7;

export const SEASONS = [
  { id: 0, name: 'Sprout', title: 'Sprout Season', color: '#57a639', soft: '#dff2c4', skyTop: '#fdf6da', skyBottom: '#cdeeb0',
    blurb: 'Spring greens race; plant quick crops and bank early coins.' },
  { id: 1, name: 'Sun', title: 'Sun Season', color: '#e09a00', soft: '#ffedb8', skyTop: '#fff3cf', skyBottom: '#f7e3a1',
    blurb: 'High summer: Sunpetal, carrots and wheat sell at their peak.' },
  { id: 2, name: 'Ember', title: 'Ember Season', color: '#d3542a', soft: '#ffd9c4', skyTop: '#fdeeda', skyBottom: '#f2c48d',
    blurb: 'Autumn heavies: berries, onions and squash carry the festival.' },
  { id: 3, name: 'Frost', title: 'Frost Season', color: '#5b8db8', soft: '#d6e9f7', skyTop: '#eef6fb', skyBottom: '#c4dcee',
    blurb: 'First frost: plums, melons and grapes are worth a fortune.' },
];

export function seasonOfDay(day) {
  const clamped = Math.max(1, Math.min(28, day));
  return SEASONS[Math.floor((clamped - 1) / SEASON_LENGTH_DAYS)];
}

export function seasonDayOf(day) {
  return ((Math.max(1, day) - 1) % SEASON_LENGTH_DAYS) + 1;
}

export function daysUntilNextSeason(day) {
  return SEASON_LENGTH_DAYS - seasonDayOf(day) + 1;
}

// In-season crops grow 40% faster; the opposite season slows a crop to 70%.
// That gap is the planting choice: sow for today's season, or gamble on the next one.
export function seasonGrowthMultiplier(crop, day) {
  const season = seasonOfDay(day).id;
  if (crop.season === season) return 1.4;
  const distance = Math.min(Math.abs(crop.season - season), 4 - Math.abs(crop.season - season));
  return distance === 1 ? 1.0 : 0.7;
}

// The market pays half again for a crop sold in its own season.
export function seasonSellMultiplier(crop, day) {
  return crop.season === seasonOfDay(day).id ? 1.5 : 1.0;
}

export function cropSellPriceToday(crop, day) {
  return Math.round(crop.sellPrice * seasonSellMultiplier(crop, day));
}

// A three-day forecast the player can plan watering around.
export function forecastForDay(day, seed) {
  return [0, 1, 2].map((offset) => {
    const forecastDay = day + offset;
    return {
      day: forecastDay,
      weather: forecastDay > 28 ? null : weatherForDay(forecastDay, seed),
      season: forecastDay > 28 ? null : seasonOfDay(forecastDay),
    };
  });
}

// Bed soils: each bed dries and feeds a little differently, named on its plate.
export const BED_SOILS = [
  { name: 'Loam', evaporationScale: 1.0, growthScale: 1.0, tint: [0, 0, 0] },
  { name: 'Sandy', evaporationScale: 1.35, growthScale: 0.95, tint: [26, 14, -8] },
  { name: 'Clay', evaporationScale: 0.7, growthScale: 0.95, tint: [-8, -2, 10] },
  { name: 'Rich', evaporationScale: 0.9, growthScale: 1.12, tint: [-14, -6, -4] },
];

export function soilOfBed(bedIndex) {
  return BED_SOILS[bedIndex % BED_SOILS.length];
}

// Companion planting: a crop beside a different crop grows a fifth faster —
// friends help, monocultures sulk. Checked per plot against its four neighbours.
export function companionBonusForPlot(state, bedIndex, col, row) {
  const bed = state.beds[bedIndex];
  const plot = bed[row][col];
  if (!plot.cropId) return 1.0;
  const neighbours = [[col - 1, row], [col + 1, row], [col, row - 1], [col, row + 1]];
  for (const [nc, nr] of neighbours) {
    const neighbour = bed[nr]?.[nc];
    if (neighbour?.cropId && neighbour.cropId !== plot.cropId) return 1.2;
  }
  return 1.0;
}

export function hasCompanionFriend(state, bedIndex, col, row) {
  return companionBonusForPlot(state, bedIndex, col, row) > 1.0;
}

// Deterministic daily luck for golden crops, seeded so screenshots stay reproducible.
export function goldenRollForPlot(seed, day, bedIndex, col, row) {
  const rand = makeSeededRandom(seed * 131 + day * 1009 + bedIndex * 101 + col * 17 + row * 7);
  return rand();
}
