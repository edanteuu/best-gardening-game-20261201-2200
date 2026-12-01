// crop-catalog.js — the six Emberwick crops: seed price, sell price, days to ripen,
// whether the plant fruits again after picking, and the colours each growth stage wears.

export const CROP_CATALOG = [
  { id: 'frostmint',    name: 'Frostmint',    seedPrice: 4,  sellPrice: 9,  growDays: 3, regrows: true,  regrowDays: 2,
    leaf: '#3fae8a', leafDark: '#2b7d63', fruit: '#bfe9ff', fruitDark: '#7fc4e8', blurb: 'Quick mint, fruits again' },
  { id: 'sunpetal',     name: 'Sunpetal',     seedPrice: 6,  sellPrice: 14, growDays: 4, regrows: false, regrowDays: 0,
    leaf: '#57a639', leafDark: '#3d7d27', fruit: '#ffc93c', fruitDark: '#e09a00', blurb: 'Bright bloom, steady coin' },
  { id: 'emberberry',   name: 'Emberberry',   seedPrice: 8,  sellPrice: 20, growDays: 5, regrows: true,  regrowDays: 3,
    leaf: '#4c9a4c', leafDark: '#337033', fruit: '#e8493f', fruitDark: '#b02a22', blurb: 'Hot berries, fruits again' },
  { id: 'goldwheat',    name: 'Goldwheat',    seedPrice: 10, sellPrice: 26, growDays: 6, regrows: false, regrowDays: 0,
    leaf: '#a9b93c', leafDark: '#7d8c26', fruit: '#f2c94c', fruitDark: '#c79a1e', blurb: 'Slow grain, rich harvest' },
  { id: 'violetsquash', name: 'Violetsquash', seedPrice: 14, sellPrice: 38, growDays: 7, regrows: false, regrowDays: 0,
    leaf: '#3f8f5f', leafDark: '#2a6b44', fruit: '#9b59c9', fruitDark: '#6f3a99', blurb: 'Heavy squash, big payout' },
  { id: 'moonmelon',    name: 'Moonmelon',    seedPrice: 20, sellPrice: 58, growDays: 9, regrows: false, regrowDays: 0,
    leaf: '#2f7d5c', leafDark: '#1f5c42', fruit: '#e8f3d8', fruitDark: '#a9c98a', blurb: 'Nine days, festival star' },
];

export const CROP_BY_ID = Object.fromEntries(CROP_CATALOG.map((crop) => [crop.id, crop]));

// The foraged extra: wildcaps grow at the garden edge and sell without a seed ever being bought.
export const WILDCAP = { id: 'wildcap', name: 'Wildcap', sellPrice: 12, fruit: '#d96f4e', fruitDark: '#a84a2e' };

export const GROWTH_STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Fruiting'];

// Growth is stored as a 0..1 fraction of the crop's growDays; the stage is which quarter it sits in.
export function growthStageOf(plot) {
  if (!plot.cropId) return -1;
  if (plot.growth >= 1) return 3;
  if (plot.growth >= 0.62) return 3;
  if (plot.growth >= 0.34) return 2;
  if (plot.growth >= 0.12) return 1;
  return 0;
}

export function isRipe(plot) {
  return Boolean(plot.cropId) && plot.growth >= 1;
}
