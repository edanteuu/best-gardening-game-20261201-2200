// day-cycle.js — what happens when the gardener sleeps: crops grow on wet soil,
// rain soaks every bed, sun dries it, weeds and pests creep in, and the season ticks on.

import { CROP_BY_ID, isRipe } from './crop-catalog.js';
import {
  DAY_ENERGY, SEASON_DAYS, FESTIVAL_COIN_GOAL, FESTIVAL_CROP_GOAL,
  eachPlot, makeSeededRandom, showMessage, weatherForDay,
} from './garden-state.js';

const EVAPORATION = { sunny: 0.34, cloudy: 0.2, rain: -0.55 };
const MOISTURE_TO_GROW = 0.22;

export function advanceToNextDay(state) {
  const rand = makeSeededRandom(state.seed * 31 + state.day * 977);
  const evaporation = EVAPORATION[state.weather] ?? 0.25;
  let newlyRipe = 0;

  eachPlot(state, (plot, bedIndex) => {
    plot.moisture = clamp01(plot.moisture - evaporation);
    if (!plot.cropId) {
      if (!plot.weed && rand() < 0.05) plot.weed = true;
      return;
    }
    const wasRipe = isRipe(plot);
    if (plot.moisture >= MOISTURE_TO_GROW && !wasRipe) {
      const crop = CROP_BY_ID[plot.cropId];
      let step = 1 / crop.growDays;
      if (state.bee.bedIndex === bedIndex) step *= 1.5; // the bee's bed grows half again as fast
      if (plot.weed) step *= 0.5;
      if (plot.pest) step *= 0.4;
      plot.growth = Math.min(1, plot.growth + step);
      plot.popTimer = 0.6;
      if (isRipe(plot)) newlyRipe += 1;
    }
    if (!plot.weed && rand() < 0.07) plot.weed = true;
    if (!plot.pest && rand() < 0.045) plot.pest = true;
  });

  for (const mushroom of state.mushrooms) mushroom.ready = true;
  state.day += 1;
  state.energy = DAY_ENERGY;

  if (state.day > SEASON_DAYS) {
    finishSeason(state);
    return;
  }

  state.weather = weatherForDay(state.day, state.seed);
  const weatherLine = state.weather === 'rain'
    ? 'Rain soaked every bed overnight.'
    : state.weather === 'cloudy' ? 'A soft grey morning; soil dries slowly.' : 'Bright sun — water before noon.';
  const ripeLine = newlyRipe > 0 ? ` ${newlyRipe} crop${newlyRipe === 1 ? '' : 's'} ripe!` : '';
  showMessage(state, `Day ${state.day} of ${SEASON_DAYS}. ${weatherLine}${ripeLine}`);
}

export function finishSeason(state) {
  state.screen = 'festival';
  state.festivalWon = state.shippedToFestival >= FESTIVAL_CROP_GOAL || state.totalEarned >= FESTIVAL_COIN_GOAL;
}

export function festivalScore(state) {
  return state.shippedToFestival * 25 + state.totalEarned + state.totalHarvested * 5 + state.coins;
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}
