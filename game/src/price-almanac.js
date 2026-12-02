// price-almanac.js — the market almanac: every crop's stall price drifts a little
// each day on a seeded walk, so yesterday's bargain can be today's glut. The almanac
// prints a trend arrow beside each price — sell into a rising arrow, hold through a
// falling one, and let the season bonus stack on top.

import { makeSeededRandom } from './garden-state.js';
import { seasonSellMultiplier } from './season-calendar.js';

const TREND_SWING = 0.22; // prices wander at most 22% either side of their base

// One deterministic drift per crop per day: the same morning always prints the same page.
export function priceTrendForCropOnDay(crop, day, seed) {
  const rand = makeSeededRandom(seed * 6151 + day * 389 + crop.seedPrice * 97 + crop.growDays * 13);
  return Math.round((1 + (rand() * 2 - 1) * TREND_SWING) * 100) / 100;
}

export function trendArrowForCropOnDay(crop, day, seed) {
  const trend = priceTrendForCropOnDay(crop, day, seed);
  if (trend >= 1.08) return '▲';
  if (trend <= 0.92) return '▼';
  return '•';
}

export function trendWordForCropOnDay(crop, day, seed) {
  const arrow = trendArrowForCropOnDay(crop, day, seed);
  return arrow === '▲' ? 'rising' : arrow === '▼' ? 'falling' : 'steady';
}

// The full stall price: base × season bonus × almanac drift, rounded to whole coins.
export function almanacSellPriceToday(crop, day, seed) {
  return Math.round(crop.sellPrice * seasonSellMultiplier(crop, day) * priceTrendForCropOnDay(crop, day, seed));
}

// The almanac's headline: the crop whose drift is kindest this morning.
export function bestPricedCropToday(catalog, day, seed) {
  let best = null;
  for (const crop of catalog) {
    const trend = priceTrendForCropOnDay(crop, day, seed);
    if (!best || trend > best.trend) best = { crop, trend };
  }
  return best;
}

export function almanacHeadlineToday(catalog, day, seed) {
  const best = bestPricedCropToday(catalog, day, seed);
  const percent = Math.round((best.trend - 1) * 100);
  return percent > 0
    ? `Almanac: ${best.crop.name} ▲ +${percent}% today`
    : `Almanac: prices steady — ${best.crop.name} leads`;
}
