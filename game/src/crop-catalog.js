// crop-catalog.js — the sixteen Emberwick crops, four for each of the four seasons:
// seed price, sell price, days to ripen, regrowth, the season that rewards it, whether
// it climbs a trellis, and the colours each of its five visible growth stages wears.

export const CROP_CATALOG = [
  // Sprout Season crops — quick spring greens that bank early coins.
  { id: 'dewlettuce',   name: 'Dewlettuce',   season: 0, seedPrice: 3,  sellPrice: 7,  growDays: 2, regrows: false, regrowDays: 0,
    leaf: '#7ac74f', leafDark: '#4d8f2f', fruit: '#cdeea8', fruitDark: '#8fc46a', blurb: 'Two-day spring green' },
  { id: 'frostmint',    name: 'Frostmint',    season: 0, seedPrice: 4,  sellPrice: 9,  growDays: 3, regrows: true,  regrowDays: 2,
    leaf: '#3fae8a', leafDark: '#2b7d63', fruit: '#bfe9ff', fruitDark: '#7fc4e8', blurb: 'Quick mint, fruits again' },
  { id: 'starbean',     name: 'Starbean',     season: 0, seedPrice: 9,  sellPrice: 22, growDays: 5, regrows: true,  regrowDays: 3,
    leaf: '#4f9e57', leafDark: '#35703d', fruit: '#ffe27a', fruitDark: '#d9a92e', blurb: 'Climbing pods, fruits again' },
  { id: 'peavine',      name: 'Pea Vine',     season: 0, seedPrice: 7,  sellPrice: 24, growDays: 5, regrows: true,  regrowDays: 3, needsTrellis: true,
    leaf: '#5cab4e', leafDark: '#3d7d34', fruit: '#a8e063', fruitDark: '#6fae3f', blurb: 'Trellis vine, pods again' },
  // Sun Season crops — bright summer earners.
  { id: 'sunpetal',     name: 'Sunpetal',     season: 1, seedPrice: 6,  sellPrice: 14, growDays: 4, regrows: false, regrowDays: 0,
    leaf: '#57a639', leafDark: '#3d7d27', fruit: '#ffc93c', fruitDark: '#e09a00', blurb: 'Bright bloom, steady coin' },
  { id: 'cindercarrot', name: 'Cindercarrot', season: 1, seedPrice: 7,  sellPrice: 16, growDays: 4, regrows: false, regrowDays: 0,
    leaf: '#5da244', leafDark: '#3f7530', fruit: '#f07f2e', fruitDark: '#c25a18', blurb: 'Sweet roots, fast turnover' },
  { id: 'goldwheat',    name: 'Goldwheat',    season: 1, seedPrice: 10, sellPrice: 26, growDays: 6, regrows: false, regrowDays: 0,
    leaf: '#a9b93c', leafDark: '#7d8c26', fruit: '#f2c94c', fruitDark: '#c79a1e', blurb: 'Slow grain, rich harvest' },
  { id: 'coppercorn',   name: 'Copper Corn',  season: 1, seedPrice: 12, sellPrice: 34, growDays: 7, regrows: false, regrowDays: 0,
    leaf: '#6aa84f', leafDark: '#4a7d38', fruit: '#e8a13c', fruitDark: '#b97a1e', blurb: 'Tall cobs, market favourite' },
  // Ember Season crops — heavy autumn payoffs.
  { id: 'emberberry',   name: 'Emberberry',   season: 2, seedPrice: 8,  sellPrice: 20, growDays: 5, regrows: true,  regrowDays: 3,
    leaf: '#4c9a4c', leafDark: '#337033', fruit: '#e8493f', fruitDark: '#b02a22', blurb: 'Hot berries, fruits again' },
  { id: 'amberonion',   name: 'Amberonion',   season: 2, seedPrice: 11, sellPrice: 30, growDays: 6, regrows: false, regrowDays: 0,
    leaf: '#6aa84f', leafDark: '#4a7d38', fruit: '#e8b04b', fruitDark: '#b97e26', blurb: 'Layered bulb, keeps well' },
  { id: 'violetsquash', name: 'Violetsquash', season: 2, seedPrice: 14, sellPrice: 38, growDays: 7, regrows: false, regrowDays: 0,
    leaf: '#3f8f5f', leafDark: '#2a6b44', fruit: '#9b59c9', fruitDark: '#6f3a99', blurb: 'Heavy squash, big payout' },
  { id: 'honeyroot',    name: 'Honeyroot',    season: 2, seedPrice: 13, sellPrice: 36, growDays: 6, regrows: true,  regrowDays: 3,
    leaf: '#57a639', leafDark: '#3d7d27', fruit: '#f2b04c', fruitDark: '#c47f1e', blurb: 'Sweet root, fruits again' },
  // Frost Season crops — slow winter stars for the festival table.
  { id: 'brambleplum',  name: 'Brambleplum',  season: 3, seedPrice: 16, sellPrice: 46, growDays: 8, regrows: false, regrowDays: 0,
    leaf: '#3d7a52', leafDark: '#2a573a', fruit: '#7d3c98', fruitDark: '#55256b', blurb: 'Dark plums, late-season gold' },
  { id: 'moonmelon',    name: 'Moonmelon',    season: 3, seedPrice: 20, sellPrice: 58, growDays: 9, regrows: false, regrowDays: 0,
    leaf: '#2f7d5c', leafDark: '#1f5c42', fruit: '#e8f3d8', fruitDark: '#a9c98a', blurb: 'Nine days, festival star' },
  { id: 'velvetgrape',  name: 'Velvetgrape',  season: 3, seedPrice: 22, sellPrice: 64, growDays: 10, regrows: true, regrowDays: 4, needsTrellis: true,
    leaf: '#497a3f', leafDark: '#32572c', fruit: '#8e44ad', fruitDark: '#5e2b78', blurb: 'Ten-day vine, fruits again' },
  { id: 'starplumvine', name: 'Starplum Vine', season: 3, seedPrice: 24, sellPrice: 72, growDays: 9, regrows: true, regrowDays: 4, needsTrellis: true,
    leaf: '#3d7a52', leafDark: '#2a573a', fruit: '#e8c96a', fruitDark: '#b8860b', blurb: 'Golden plums on a frame' },
];

export const CROP_BY_ID = Object.fromEntries(CROP_CATALOG.map((crop) => [crop.id, crop]));

// The foraged extra: wildcaps grow at the garden edge and sell without a seed ever being bought.
export const WILDCAP = { id: 'wildcap', name: 'Wildcap', sellPrice: 12, fruit: '#d96f4e', fruitDark: '#a84a2e' };

export const GROWTH_STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Budding', 'Fruiting'];

// Growth is stored as a 0..1 fraction of the crop's growDays; the stage is which band it sits in.
// Five stages mean a player can read a plot's age at a glance: seed, sprout, leafy, budding, fruiting.
export function growthStageOf(plot) {
  if (!plot.cropId) return -1;
  if (plot.growth >= 0.85) return 4;
  if (plot.growth >= 0.58) return 3;
  if (plot.growth >= 0.34) return 2;
  if (plot.growth >= 0.12) return 1;
  return 0;
}

export function isRipe(plot) {
  return Boolean(plot.cropId) && plot.growth >= 1;
}

// A golden crop sells for triple: the small lucky moment every season needs.
export const GOLDEN_SELL_MULTIPLIER = 3;
export const GOLDEN_CHANCE = 0.05;
