// rootlink-network.js — the Emberwick rootlinks: glowing root channels that join the
// four beds in a ring. A link carries water only while both beds it joins hold mature
// crops, so the gardener waters one bed and its neighbours drink too — and overnight
// linked beds share their moisture toward the wetter one. Strong links reward keeping
// every bed planted, not just one.

import { growthStageOf } from './crop-catalog.js';

// The ring: Bed 1 joins Bed 2 and Bed 3, Bed 4 joins both — every bed has two neighbours.
export const ROOT_LINKS = [
  { fromBed: 0, toBed: 1, label: 'B1–B2' },
  { fromBed: 1, toBed: 3, label: 'B2–B4' },
  { fromBed: 3, toBed: 2, label: 'B4–B3' },
  { fromBed: 2, toBed: 0, label: 'B3–B1' },
];

const MAX_TRICKLE_SHARE = 0.16; // a full-strength link passes 16% of a watering onward
const OVERNIGHT_SHARE = 0.22; // linked beds pull 22% of the way toward each other's moisture

function matureCropCountInBed(state, bedIndex) {
  let count = 0;
  for (const row of state.beds[bedIndex]) {
    for (const plot of row) {
      if (plot.cropId && growthStageOf(plot) >= 2) count += 1;
    }
  }
  return count;
}

function averageMoistureOfBed(state, bedIndex) {
  let total = 0;
  let plots = 0;
  for (const row of state.beds[bedIndex]) {
    for (const plot of row) { total += plot.moisture; plots += 1; }
  }
  return plots ? total / plots : 0;
}

// Flow is 0..1: half from the weaker bed's mature crops (a link needs roots at both
// ends), half from how evenly wet the two beds already are.
export function rootlinkFlowBetween(state, fromBed, toBed) {
  const weakerRoots = Math.min(matureCropCountInBed(state, fromBed), matureCropCountInBed(state, toBed));
  const rootStrength = Math.min(1, weakerRoots / 6);
  const moistureGap = Math.abs(averageMoistureOfBed(state, fromBed) - averageMoistureOfBed(state, toBed));
  const evenness = Math.max(0, 1 - moistureGap * 1.6);
  return Math.round((rootStrength * 0.7 + evenness * 0.3) * 100) / 100;
}

export function rootlinkFlows(state) {
  return ROOT_LINKS.map((link) => ({
    ...link,
    flow: rootlinkFlowBetween(state, link.fromBed, link.toBed),
  }));
}

// The headline number the cover banner shows: mean flow across the ring, as a percent.
export function totalRootlinkFlowPercent(state) {
  const flows = rootlinkFlows(state);
  const mean = flows.reduce((sum, link) => sum + link.flow, 0) / flows.length;
  return Math.round(mean * 100);
}

export function linkedBedsOf(bedIndex) {
  const neighbours = [];
  for (const link of ROOT_LINKS) {
    if (link.fromBed === bedIndex) neighbours.push(link.toBed);
    if (link.toBed === bedIndex) neighbours.push(link.fromBed);
  }
  return neighbours;
}

// Watering one plot sends a trickle through every live link out of its bed: each
// neighbouring bed's plots gain a little moisture, scaled by that link's flow.
export function trickleWaterThroughRootlinks(state, wateredBedIndex, wateredAmount) {
  let trickledBeds = 0;
  for (const neighbourBed of linkedBedsOf(wateredBedIndex)) {
    const flow = rootlinkFlowBetween(state, wateredBedIndex, neighbourBed);
    if (flow < 0.25) continue;
    const share = wateredAmount * MAX_TRICKLE_SHARE * flow;
    for (const row of state.beds[neighbourBed]) {
      for (const plot of row) plot.moisture = Math.min(1, plot.moisture + share);
    }
    trickledBeds += 1;
  }
  return trickledBeds;
}

// Overnight, linked beds share: each plot moves a little toward its linked beds'
// average moisture, so one forgotten bed does not dry out alone.
export function shareMoistureThroughRootlinksOvernight(state) {
  const averages = state.beds.map((_, bedIndex) => averageMoistureOfBed(state, bedIndex));
  state.beds.forEach((bedPlots, bedIndex) => {
    const neighbours = linkedBedsOf(bedIndex);
    if (neighbours.length === 0) return;
    const neighbourAverage = neighbours.reduce((sum, n) => sum + averages[n], 0) / neighbours.length;
    const pull = (neighbourAverage - averages[bedIndex]) * OVERNIGHT_SHARE;
    if (Math.abs(pull) < 0.01) return;
    for (const row of bedPlots) {
      for (const plot of row) {
        plot.moisture = Math.max(0, Math.min(1, plot.moisture + pull));
      }
    }
  });
}

// A link counts as "live" for the banner and feats when it carries at least a quarter flow.
export function liveRootlinkCount(state) {
  return rootlinkFlows(state).filter((link) => link.flow >= 0.25).length;
}
