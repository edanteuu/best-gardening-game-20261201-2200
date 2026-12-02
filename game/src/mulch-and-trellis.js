// mulch-and-trellis.js — two ways to tend a plot beyond water: straw mulch, which
// holds moisture in the soil for three days at the cost of one compost, and trellises,
// the A-frames climbing crops need — a trellis crop planted without one sulks at half
// speed, so the frame goes up the moment its seed goes in.

import { CROP_BY_ID } from './crop-catalog.js';

export const MULCH_DAYS_PER_APPLICATION = 3;
export const MULCH_EVAPORATION_SCALE = 0.35; // mulched soil loses barely a third of its water
export const MULCH_COMPOST_COST = 1;
export const TRELLIS_ENERGY_COST = 2;
export const TRELLIS_GROWTH_BONUS = 1.3; // a framed vine climbs 30% faster
export const UNFRAMED_VINE_PENALTY = 0.5; // a vine sprawling on bare soil crawls

export function cropNeedsTrellis(cropId) {
  return Boolean(CROP_BY_ID[cropId]?.needsTrellis);
}

// Planting a vine raises its frame in the same motion; the caller charges the energy.
export function raiseTrellisForVine(plot) {
  plot.trellis = true;
}

export function trellisGrowthMultiplierForPlot(plot) {
  if (!plot.cropId || !cropNeedsTrellis(plot.cropId)) return 1;
  return plot.trellis ? TRELLIS_GROWTH_BONUS : UNFRAMED_VINE_PENALTY;
}

export function isPlotMulched(plot) {
  return (plot.mulchDays ?? 0) > 0;
}

export function mulchEvaporationScaleForPlot(plot) {
  return isPlotMulched(plot) ? MULCH_EVAPORATION_SCALE : 1;
}

// Spreading mulch spends one compost and lays three days of straw over the plot.
export function spreadMulchOnPlot(state, plot) {
  if (state.compost < MULCH_COMPOST_COST) return false;
  state.compost -= MULCH_COMPOST_COST;
  plot.mulchDays = MULCH_DAYS_PER_APPLICATION;
  state.mulchedPlots = (state.mulchedPlots ?? 0) + 1;
  return true;
}

// Straw rots down a day at a time; the last day still counts as mulched.
export function rotMulchDownOvernight(plot) {
  if ((plot.mulchDays ?? 0) > 0) plot.mulchDays -= 1;
}

export function mulchedPlotCount(state) {
  let count = 0;
  for (const bed of state.beds) {
    for (const row of bed) {
      for (const plot of row) if (isPlotMulched(plot)) count += 1;
    }
  }
  return count;
}

export function trellisCount(state) {
  let count = 0;
  for (const bed of state.beds) {
    for (const row of bed) {
      for (const plot of row) if (plot.trellis) count += 1;
    }
  }
  return count;
}
