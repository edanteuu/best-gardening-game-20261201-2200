// garden-events.js — the living allotment: a seeded morning event each day (golden hour,
// aphid drift, a helpful crow, bee festival) and fifteen garden feats to chase all year,
// including the rootlink, mulch and almanac feats the newer systems earn.

import { makeSeededRandom } from './garden-state.js';
import { totalRootlinkFlowPercent } from './rootlink-network.js';

export const GARDEN_EVENTS = [
  { id: 'calm', name: 'A calm morning', blurb: 'Nothing stirs but the bee.' },
  { id: 'golden-hour', name: 'Golden Hour', blurb: 'The stall pays double for everything sold today.' },
  { id: 'aphid-drift', name: 'Aphid drift', blurb: 'Aphids settled on two plots overnight — hoe them off.' },
  { id: 'crow-visit', name: 'The crow visits', blurb: 'The crow scared every pest away and left a seed.' },
  { id: 'bee-festival', name: 'Bee festival', blurb: 'The bee works every bed today, not just one.' },
  { id: 'dew-gift', name: 'Heavy dew', blurb: 'Dew soaked every bed before dawn.' },
  { id: 'market-rush', name: 'Market rush', blurb: 'Order rewards pay a quarter more today.' },
];

export function eventForDay(day, seed) {
  if (day === 1) return GARDEN_EVENTS[0];
  const rand = makeSeededRandom(seed * 4243 + day * 104729);
  const roll = rand();
  if (roll < 0.34) return GARDEN_EVENTS[0];
  return GARDEN_EVENTS[1 + Math.floor(rand() * (GARDEN_EVENTS.length - 1))];
}

export function isGoldenHour(state) {
  return state.event?.id === 'golden-hour';
}

export function sellMultiplierToday(state) {
  return isGoldenHour(state) ? 2 : 1;
}

export function orderRewardToday(state, order) {
  return state.event?.id === 'market-rush' ? Math.round(order.reward * 1.25) : order.reward;
}

// Morning effects land before the player acts, so the day always opens with news.
export function applyMorningEvent(state) {
  const event = state.event;
  if (!event) return;
  if (event.id === 'dew-gift') {
    state.beds.forEach((bed) => bed.forEach((row) => row.forEach((plot) => {
      plot.moisture = Math.min(1, plot.moisture + 0.4);
    })));
  } else if (event.id === 'aphid-drift') {
    const rand = makeSeededRandom(state.seed * 17 + state.day * 131);
    let placed = 0;
    for (let attempt = 0; attempt < 40 && placed < 2; attempt++) {
      const bed = Math.floor(rand() * 4);
      const row = Math.floor(rand() * 3);
      const col = Math.floor(rand() * 4);
      const plot = state.beds[bed][row][col];
      if (plot.cropId && !plot.pest) { plot.pest = true; placed += 1; }
    }
  } else if (event.id === 'crow-visit') {
    state.beds.forEach((bed) => bed.forEach((row) => row.forEach((plot) => { plot.pest = false; })));
    const giftCrop = ['sunpetal', 'emberberry', 'dewlettuce'][state.day % 3];
    state.seeds[giftCrop] += 1;
  }
}

export function beeBoostsBedToday(state, bedIndex) {
  if (state.event?.id === 'bee-festival') return true;
  return state.bee.bedIndex === bedIndex;
}

// Fifteen feats: small named goals that reward playing the whole system, not one crop.
export const GARDEN_FEATS = [
  { id: 'first-harvest', name: 'First Pick', test: (s) => s.totalHarvested >= 1 },
  { id: 'ten-harvests', name: 'Basket Filler', test: (s) => s.totalHarvested >= 10 },
  { id: 'fifty-harvests', name: 'Harvest Hand', test: (s) => s.totalHarvested >= 50 },
  { id: 'first-order', name: 'Order Filled', test: (s) => s.ordersDone >= 1 },
  { id: 'six-orders', name: 'Village Favourite', test: (s) => s.ordersDone >= 6 },
  { id: 'golden-pick', name: 'Golden Touch', test: (s) => s.goldenHarvested >= 1 },
  { id: 'compost-maker', name: 'Compost Maker', test: (s) => s.compostMade >= 3 },
  { id: 'season-seller', name: 'Season Seller', test: (s) => s.seasonSales >= 5 },
  { id: 'rich-purse', name: 'Full Purse', test: (s) => s.coins >= 400 },
  { id: 'festival-half', name: 'Halfway to Feast', test: (s) => s.shippedToFestival >= 20 },
  { id: 'full-beds', name: 'Every Plot Working', test: (s) => s.beds.every((bed) => bed.every((row) => row.every((p) => p.cropId))) },
  { id: 'forager', name: 'Wildcap Forager', test: (s) => s.wildcapsForaged >= 5 },
  { id: 'rootlink-keeper', name: 'Rootlink Keeper', test: (s) => totalRootlinkFlowPercent(s) >= 55 },
  { id: 'mulch-layer', name: 'Mulch Layer', test: (s) => (s.mulchedPlots ?? 0) >= 6 },
  { id: 'almanac-trader', name: 'Almanac Trader', test: (s) => (s.risingArrowSales ?? 0) >= 3 },
];

export function checkGardenFeats(state) {
  const newlyEarned = [];
  for (const feat of GARDEN_FEATS) {
    if (!state.feats.includes(feat.id) && feat.test(state)) {
      state.feats.push(feat.id);
      newlyEarned.push(feat);
    }
  }
  return newlyEarned;
}

export function featName(featId) {
  return GARDEN_FEATS.find((feat) => feat.id === featId)?.name ?? featId;
}
