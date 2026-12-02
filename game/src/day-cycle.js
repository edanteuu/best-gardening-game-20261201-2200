// day-cycle.js — what happens when the gardener sleeps: crops grow on wet, fed soil at
// their season's pace, companions help neighbours, framed vines climb faster, straw
// mulch holds the day's water in, rootlinks share moisture between beds, rain soaks
// and sun dries each soil differently, weeds and pests creep in, golden crops appear,
// and the year ticks on.

import { CROP_BY_ID, GOLDEN_CHANCE, isRipe } from './crop-catalog.js';
import {
  DAY_ENERGY, SEASON_DAYS, FESTIVAL_COIN_GOAL, FESTIVAL_CROP_GOAL,
  eachPlot, makeSeededRandom, showMessage, weatherForDay,
} from './garden-state.js';
import {
  companionBonusForPlot, goldenRollForPlot, seasonGrowthMultiplier, seasonOfDay, soilOfBed,
} from './season-calendar.js';
import { makeDailyOrders } from './market-orders.js';
import { applyMorningEvent, beeBoostsBedToday, checkGardenFeats, eventForDay, GARDEN_FEATS } from './garden-events.js';
import { shareMoistureThroughRootlinksOvernight, totalRootlinkFlowPercent } from './rootlink-network.js';
import { mulchEvaporationScaleForPlot, rotMulchDownOvernight, trellisGrowthMultiplierForPlot } from './mulch-and-trellis.js';

const EVAPORATION = { sunny: 0.34, cloudy: 0.2, rain: -0.55 };
const MOISTURE_TO_GROW = 0.22;

export function advanceToNextDay(state) {
  const rand = makeSeededRandom(state.seed * 31 + state.day * 977);
  const baseEvaporation = EVAPORATION[state.weather] ?? 0.25;
  let newlyRipe = 0;
  let newlyGolden = 0;

  eachPlot(state, (plot, bedIndex, col, row) => {
    const soil = soilOfBed(bedIndex);
    // Straw mulch keeps the soil's water in: mulched plots dry at a third of the pace.
    plot.moisture = clamp01(plot.moisture - baseEvaporation * soil.evaporationScale * mulchEvaporationScaleForPlot(plot));
    rotMulchDownOvernight(plot);
    plot.fertility = clamp01(plot.fertility - 0.04);
    if (!plot.cropId) {
      if (!plot.weed && rand() < 0.05) plot.weed = true;
      return;
    }
    const wasRipe = isRipe(plot);
    if (plot.moisture >= MOISTURE_TO_GROW && !wasRipe) {
      const crop = CROP_BY_ID[plot.cropId];
      let step = 1 / crop.growDays;
      step *= seasonGrowthMultiplier(crop, state.day); // the season rewards its own crops
      step *= soil.growthScale;
      step *= 0.85 + plot.fertility * 0.5; // fed soil grows faster; compost matters
      step *= companionBonusForPlot(state, bedIndex, col, row);
      step *= trellisGrowthMultiplierForPlot(plot); // framed vines climb; sprawling ones crawl
      if (beeBoostsBedToday(state, bedIndex)) step *= 1.5;
      if (plot.weed) step *= 0.5;
      if (plot.pest) step *= 0.4;
      plot.growth = Math.min(1, plot.growth + step);
      plot.popTimer = 0.6;
      if (isRipe(plot)) {
        newlyRipe += 1;
        if (!plot.golden && goldenRollForPlot(state.seed, state.day, bedIndex, col, row) < GOLDEN_CHANCE) {
          plot.golden = true;
          newlyGolden += 1;
        }
      }
    }
    if (!plot.weed && rand() < 0.07) plot.weed = true;
    if (!plot.pest && rand() < 0.045) plot.pest = true;
  });

  // Before dawn the rootlinks even the beds out: linked beds share moisture, so a
  // bed the gardener forgot still wakes damp if its neighbours were watered.
  shareMoistureThroughRootlinksOvernight(state);

  for (const mushroom of state.mushrooms) mushroom.ready = true;
  const previousSeason = seasonOfDay(state.day).id;
  state.day += 1;
  state.energy = DAY_ENERGY;

  if (state.day > SEASON_DAYS) {
    finishSeason(state);
    return;
  }

  state.weather = weatherForDay(state.day, state.seed);
  state.event = eventForDay(state.day, state.seed);
  state.orders = makeDailyOrders(state.day, state.seed);
  applyMorningEvent(state);

  const season = seasonOfDay(state.day);
  const seasonLine = season.id !== previousSeason
    ? `${season.title} begins! ${season.blurb} `
    : '';
  const weatherLine = state.weather === 'rain'
    ? 'Rain soaked every bed overnight.'
    : state.weather === 'cloudy' ? 'A soft grey morning; soil dries slowly.' : 'Bright sun — water before noon.';
  const ripeLine = newlyRipe > 0 ? ` ${newlyRipe} crop${newlyRipe === 1 ? '' : 's'} ripe!` : '';
  const rootlinkLine = ` Rootlinks flow ${totalRootlinkFlowPercent(state)}%.`;
  const goldenLine = newlyGolden > 0 ? ' Something golden glints in the beds!' : '';
  const eventLine = state.event.id !== 'calm' ? ` ${state.event.name}: ${state.event.blurb}` : '';
  showMessage(state, `Day ${state.day} of ${SEASON_DAYS} · ${season.title}. ${seasonLine}${weatherLine}${ripeLine}${rootlinkLine}${goldenLine}${eventLine}`);

  const newFeats = checkGardenFeats(state);
  if (newFeats.length > 0) {
    showMessage(state, `Feat earned: ${newFeats[0].name}! (${state.feats.length}/${GARDEN_FEATS.length} feats)`);
  }
}

export function finishSeason(state) {
  state.screen = 'festival';
  state.festivalWon = state.shippedToFestival >= FESTIVAL_CROP_GOAL || state.totalEarned >= FESTIVAL_COIN_GOAL;
}

export function festivalScore(state) {
  return state.shippedToFestival * 25 + state.totalEarned + state.totalHarvested * 5
    + state.ordersDone * 30 + state.feats.length * 20 + state.coins;
}

// Festival judging awards three ribbons on top of the feast itself: the fullest
// tables, the village's favourite grower, and the golden touch.
export function festivalRibbons(state) {
  return [
    { name: 'Biggest Harvest', earned: state.shippedToFestival >= 45, detail: `${state.shippedToFestival} crops shipped` },
    { name: 'Village Favourite', earned: state.ordersDone >= 9, detail: `${state.ordersDone} orders filled` },
    { name: 'Golden Touch', earned: state.goldenHarvested >= 3, detail: `${state.goldenHarvested} golden crops` },
  ];
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}
