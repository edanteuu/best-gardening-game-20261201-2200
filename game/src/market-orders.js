// market-orders.js — the village order board: six regulars ask for named crops each day
// and pay a premium over the stall price, so the basket always has somewhere better to go.

import { CROP_BY_ID, CROP_CATALOG } from './crop-catalog.js';
import { makeSeededRandom } from './garden-state.js';
import { seasonOfDay } from './season-calendar.js';

export const MARKET_REGULARS = [
  { name: 'Mira the Baker', wants: 'bread and bright things for the morning stall' },
  { name: 'Old Fen', wants: 'heavy crops that keep through winter' },
  { name: 'Sari the Weaver', wants: 'colourful fruit for festival dye' },
  { name: 'Pip the Innkeeper', wants: 'whatever ripened this morning' },
  { name: 'Grandma Luma', wants: 'sweet things for the grandchildren' },
  { name: 'Tomas the Carter', wants: 'sturdy produce for the road market' },
];

export const ORDER_PREMIUM = 1.6;

// Three deterministic orders a day, weighted toward the current season's crops
// so the board teaches the season choice without a tutorial.
export function makeDailyOrders(day, seed) {
  const rand = makeSeededRandom(seed * 31337 + day * 7919);
  const season = seasonOfDay(day).id;
  const orders = [];
  const usedCrops = new Set();
  for (let i = 0; i < 3; i++) {
    let crop = null;
    for (let attempt = 0; attempt < 12 && !crop; attempt++) {
      const candidate = CROP_CATALOG[Math.floor(rand() * CROP_CATALOG.length)];
      if (usedCrops.has(candidate.id)) continue;
      if (candidate.season === season || rand() < 0.45) crop = candidate;
    }
    if (!crop) crop = CROP_CATALOG[(day + i) % CROP_CATALOG.length];
    usedCrops.add(crop.id);
    const qty = 2 + Math.floor(rand() * 3); // 2–4 crops
    orders.push({
      regular: MARKET_REGULARS[Math.floor(rand() * MARKET_REGULARS.length)].name,
      cropId: crop.id,
      qty,
      reward: Math.round(crop.sellPrice * qty * ORDER_PREMIUM),
      done: false,
    });
  }
  return orders;
}

export function orderProgressInBasket(state, order) {
  return Math.min(state.basket[order.cropId] ?? 0, order.qty);
}

export function canFulfilOrder(state, order) {
  return !order.done && (state.basket[order.cropId] ?? 0) >= order.qty;
}

// Fulfilling pays the premium, counts toward the festival coin goal, and frees the slot.
export function fulfilOrder(state, orderIndex) {
  const order = state.orders[orderIndex];
  if (!order || !canFulfilOrder(state, order)) return null;
  state.basket[order.cropId] -= order.qty;
  state.coins += order.reward;
  state.totalEarned += order.reward;
  state.ordersDone += 1;
  order.done = true;
  const crop = CROP_BY_ID[order.cropId];
  return { order, crop, reward: order.reward };
}

export function openOrdersCount(state) {
  return state.orders.filter((order) => !order.done).length;
}
