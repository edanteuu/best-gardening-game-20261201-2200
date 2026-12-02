// gardener-controls.js — walking, tool use and every button: WASD/arrows or click-to-walk,
// Space/E to use the tool in hand, 1–5 to swap tools (the fifth spreads straw mulch),
// Q to cycle seeds, clicks for the shop, stall, well, mushrooms and the sleep button.
// Planting a vine raises its trellis; watering sends a rootlink trickle to linked beds.

import { CROP_BY_ID, CROP_CATALOG, WILDCAP, isRipe } from './crop-catalog.js';
import {
  CAN_UPGRADE_COSTS, LAYOUT, addFloater, burstParticles, canCapacityOf, plotCenter, plotRect,
  showMessage,
} from './garden-state.js';
import { advanceToNextDay } from './day-cycle.js';
import {
  TOOLS, basketSellValue, buyButtonRect, canUpgradeButtonRect, fulfilButtonRect,
  restartButtonRect, seedChipRect, sellButtonRect, shipButtonRect, shopRowRect,
  sleepButtonRect, toolButtonRect,
} from './render-hud.js';
import { seasonOfDay } from './season-calendar.js';
import { fulfilOrder } from './market-orders.js';
import { checkGardenFeats, orderRewardToday, GARDEN_FEATS } from './garden-events.js';
import { trickleWaterThroughRootlinks } from './rootlink-network.js';
import {
  TRELLIS_ENERGY_COST, cropNeedsTrellis, isPlotMulched, raiseTrellisForVine, spreadMulchOnPlot,
} from './mulch-and-trellis.js';
import { trendArrowForCropOnDay } from './price-almanac.js';
import { SoundEffects, toggleMute } from './sound-effects.js';

const WALK_SPEED = 240;
const TOOL_REACH = 78;
const ENERGY_COST = { plant: 2, water: 1, harvest: 2, hoe: 3, forage: 2, mulch: 2 };

export function createControls(state, canvas, onRestart) {
  const keysDown = new Set();

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    keysDown.add(key);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (state.screen === 'festival') {
      if (key === 'enter' || key === ' ') onRestart();
      return;
    }
    if (key === '1' || key === '2' || key === '3' || key === '4' || key === '5') {
      state.tool = TOOLS[Number(key) - 1].id;
    } else if (key === 'q') {
      cycleSelectedSeed(state);
    } else if (key === ' ' || key === 'e') {
      useToolHere(state);
    } else if (key === 'm') {
      showMessage(state, toggleMute() ? 'Sound off.' : 'Sound on.');
    } else if (key === 'enter') {
      sleep(state);
    }
  });
  window.addEventListener('keyup', (event) => keysDown.delete(event.key.toLowerCase()));

  canvas.addEventListener('pointerdown', (event) => {
    const point = canvasPoint(event);
    handleClick(state, point, onRestart);
  });

  return {
    update(dt) {
      if (state.screen !== 'playing') return;
      const g = state.gardener;
      let dx = 0;
      let dy = 0;
      if (keysDown.has('a') || keysDown.has('arrowleft')) dx -= 1;
      if (keysDown.has('d') || keysDown.has('arrowright')) dx += 1;
      if (keysDown.has('w') || keysDown.has('arrowup')) dy -= 1;
      if (keysDown.has('s') || keysDown.has('arrowdown')) dy += 1;
      if (dx !== 0 || dy !== 0) {
        g.targetX = null;
        g.pendingAction = null;
        const length = Math.hypot(dx, dy);
        g.x += (dx / length) * WALK_SPEED * dt;
        g.y += (dy / length) * WALK_SPEED * dt;
        g.facing = dx < 0 ? -1 : dx > 0 ? 1 : g.facing;
        g.walkPhase += dt * 12;
      } else if (g.targetX !== null) {
        const tx = g.targetX - g.x;
        const ty = g.targetY - g.y;
        const distance = Math.hypot(tx, ty);
        if (distance < 6) {
          g.targetX = null;
          if (g.pendingAction) {
            const action = g.pendingAction;
            g.pendingAction = null;
            action();
          }
        } else {
          g.x += (tx / distance) * WALK_SPEED * dt;
          g.y += (ty / distance) * WALK_SPEED * dt;
          g.facing = tx < 0 ? -1 : 1;
          g.walkPhase += dt * 12;
        }
      }
      g.x = Math.max(30, Math.min(880, g.x));
      g.y = Math.max(120, Math.min(640, g.y));
      if (g.actionTimer > 0) g.actionTimer -= dt;
    },
  };
}

function cycleSelectedSeed(state) {
  const index = CROP_CATALOG.findIndex((crop) => crop.id === state.selectedCropId);
  state.selectedCropId = CROP_CATALOG[(index + 1) % CROP_CATALOG.length].id;
  state.tool = 'seeds';
  showMessage(state, `${CROP_BY_ID[state.selectedCropId].name} seeds in hand (${state.seeds[state.selectedCropId]}).`);
}

function nearestPlot(state) {
  const g = state.gardener;
  let best = null;
  state.beds.forEach((bedPlots, bedIndex) => {
    bedPlots.forEach((rowPlots, row) => {
      rowPlots.forEach((plot, col) => {
        const c = plotCenter(bedIndex, col, row);
        const distance = Math.hypot(c.x - g.x, c.y - g.y);
        if (!best || distance < best.distance) best = { plot, bedIndex, col, row, distance, center: c };
      });
    });
  });
  return best;
}

export function useToolHere(state) {
  const g = state.gardener;
  // The well refills the can whenever the gardener stands beside it with the can in hand.
  const wellDistance = Math.hypot(LAYOUT.well.x - g.x, LAYOUT.well.y - g.y);
  if (state.tool === 'water' && wellDistance < 90) {
    refillCan(state);
    return;
  }
  // Mushrooms are foraged with bare hands.
  if (state.tool === 'hands') {
    const spotIndex = LAYOUT.mushroomSpots.findIndex(
      (spot, i) => state.mushrooms[i].ready && Math.hypot(spot.x - g.x, spot.y - g.y) < 70);
    if (spotIndex >= 0) {
      forageMushroom(state, spotIndex);
      return;
    }
  }
  const target = nearestPlot(state);
  if (!target || target.distance > TOOL_REACH) {
    showMessage(state, 'Step closer to a bed to work it.');
    return;
  }
  applyToolToPlot(state, target);
}

function spendEnergy(state, amount) {
  if (state.energy < amount) {
    showMessage(state, 'Too tired — sleep to start a fresh day.');
    SoundEffects.denied();
    return false;
  }
  state.energy -= amount;
  return true;
}

function applyToolToPlot(state, { plot, center, bedIndex }) {
  const g = state.gardener;
  g.actionTimer = 0.45;
  if (state.tool === 'seeds') {
    if (plot.cropId) { showMessage(state, 'That plot is already growing.'); SoundEffects.denied(); return; }
    if (plot.weed) { showMessage(state, 'Hoe the weeds first.'); SoundEffects.denied(); return; }
    if (state.seeds[state.selectedCropId] <= 0) {
      showMessage(state, `No ${CROP_BY_ID[state.selectedCropId].name} seeds — buy some at the shop.`);
      SoundEffects.denied();
      return;
    }
    const plantingVine = cropNeedsTrellis(state.selectedCropId);
    if (!spendEnergy(state, ENERGY_COST.plant + (plantingVine ? TRELLIS_ENERGY_COST : 0))) return;
    state.seeds[state.selectedCropId] -= 1;
    plot.cropId = state.selectedCropId;
    plot.growth = 0.02;
    plot.popTimer = 0.6;
    if (plantingVine) raiseTrellisForVine(plot); // the A-frame goes up with the seed
    burstParticles(state, center.x, center.y, '#a9743f', 8, 40);
    addFloater(state, center.x, center.y - 14, plantingVine ? 'planted · trellis up' : 'planted', '#3d7d27');
    SoundEffects.plant();
  } else if (state.tool === 'water') {
    if (state.water <= 0) {
      showMessage(state, 'The can is empty — refill at the well.');
      SoundEffects.denied();
      return;
    }
    if (!spendEnergy(state, ENERGY_COST.water)) return;
    state.water -= 1;
    plot.moisture = Math.min(1, plot.moisture + 0.55);
    burstParticles(state, center.x, center.y - 6, '#5b8db8', 14, 70);
    // The rootlinks carry a trickle of this watering into every linked bed.
    const trickled = trickleWaterThroughRootlinks(state, bedIndex, 0.55);
    if (trickled > 0) addFloater(state, center.x, center.y - 26, 'rootlinks trickle →', '#3d7d27');
    SoundEffects.water();
  } else if (state.tool === 'hands') {
    if (!plot.cropId) { showMessage(state, 'Nothing to pick here.'); return; }
    if (!isRipe(plot)) { showMessage(state, `${CROP_BY_ID[plot.cropId].name} is still growing.`); return; }
    if (!spendEnergy(state, ENERGY_COST.harvest)) return;
    const crop = CROP_BY_ID[plot.cropId];
    state.basket[crop.id] += 1;
    state.totalHarvested += 1;
    if (plot.golden) {
      state.basketGolden += 1;
      state.goldenHarvested += 1;
      addFloater(state, center.x, center.y - 34, '★ GOLDEN ×3', '#b8860b');
    }
    burstParticles(state, center.x, center.y - 10, plot.golden ? '#ffc93c' : crop.fruit, 12, 60);
    addFloater(state, center.x, center.y - 20, `+1 ${crop.name}`, '#b02a22');
    SoundEffects.harvest();
    plot.golden = false;
    if (crop.regrows) {
      plot.growth = 0.55; // back to leafy, fruiting again in regrowDays
      plot.popTimer = 0.6;
      showMessage(state, `${crop.name} picked — it will fruit again.`);
    } else {
      plot.cropId = null;
      plot.growth = 0;
    }
    announceNewFeats(state);
  } else if (state.tool === 'hoe') {
    if (plot.weed || plot.pest) {
      if (!spendEnergy(state, ENERGY_COST.hoe)) return;
      plot.weed = false;
      plot.pest = false;
      state.compost += 1; // cleared weeds go straight into the compost heap
      state.compostMade += 1;
      burstParticles(state, center.x, center.y, '#7a9a3a', 10, 50);
      addFloater(state, center.x, center.y - 14, 'cleared · +1 compost', '#3d7d27');
      SoundEffects.hoe();
      announceNewFeats(state);
    } else if (state.compost > 0) {
      // Hoeing clean soil works compost in: fertility jumps and growth speeds up.
      if (!spendEnergy(state, ENERGY_COST.hoe)) return;
      state.compost -= 1;
      plot.fertility = 1;
      burstParticles(state, center.x, center.y, '#5d3a1a', 10, 50);
      addFloater(state, center.x, center.y - 14, 'compost worked in', '#5d3a1a');
      showMessage(state, 'Compost worked in — this plot grows faster now.');
      SoundEffects.hoe();
    } else {
      showMessage(state, 'Soil is clean here — hoe weeds to make compost.');
    }
  } else if (state.tool === 'mulch') {
    if (isPlotMulched(plot)) {
      showMessage(state, `Already mulched — ${plot.mulchDays} day${plot.mulchDays === 1 ? '' : 's'} of straw left.`);
      return;
    }
    if (state.compost <= 0) {
      showMessage(state, 'No compost for mulch — hoe weeds to make some.');
      SoundEffects.denied();
      return;
    }
    if (!spendEnergy(state, ENERGY_COST.mulch)) return;
    spreadMulchOnPlot(state, plot);
    burstParticles(state, center.x, center.y, '#e8c96a', 10, 50);
    addFloater(state, center.x, center.y - 14, 'mulched · holds water', '#8a5a12');
    showMessage(state, 'Straw mulch laid — this plot dries slowly for three days.');
    SoundEffects.hoe();
    announceNewFeats(state);
  }
}

function announceNewFeats(state) {
  const newFeats = checkGardenFeats(state);
  if (newFeats.length > 0) {
    addFloater(state, 640, 300, `Feat: ${newFeats[0].name}!`, '#b8860b');
    showMessage(state, `Feat earned: ${newFeats[0].name}! (${state.feats.length}/${GARDEN_FEATS.length} feats)`);
  }
}

function refillCan(state) {
  state.water = canCapacityOf(state);
  state.gardener.actionTimer = 0.45;
  burstParticles(state, LAYOUT.well.x, LAYOUT.well.y - 8, '#6ec3e8', 12, 50);
  addFloater(state, LAYOUT.well.x, LAYOUT.well.y - 34, 'can full', '#3d6a94');
  SoundEffects.refill();
}

function forageMushroom(state, spotIndex) {
  if (!spendEnergy(state, ENERGY_COST.forage)) return;
  state.mushrooms[spotIndex].ready = false;
  state.wildcaps += 1;
  state.wildcapsForaged += 1;
  state.gardener.actionTimer = 0.45;
  const spot = LAYOUT.mushroomSpots[spotIndex];
  burstParticles(state, spot.x, spot.y - 8, WILDCAP.fruit, 10, 50);
  addFloater(state, spot.x, spot.y - 22, '+1 Wildcap', '#a84a2e');
  SoundEffects.harvest();
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (state.coins < crop.seedPrice) {
    showMessage(state, `Not enough coins for ${crop.name} seeds.`);
    SoundEffects.denied();
    return;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  state.selectedCropId = cropId;
  state.tool = 'seeds';
  addFloater(state, 1080, 140, `+1 ${crop.name} seed`, '#3d7d27');
  SoundEffects.coin();
}

export function sellBasket(state) {
  const value = basketSellValue(state);
  if (value <= 0) { showMessage(state, 'The basket is empty — harvest something first.'); SoundEffects.denied(); return; }
  const season = seasonOfDay(state.day).id;
  for (const crop of CROP_CATALOG) {
    if (crop.season === season) state.seasonSales += state.basket[crop.id];
    // Selling into a rising almanac arrow is the trader's skill the feats reward.
    if (state.basket[crop.id] > 0 && trendArrowForCropOnDay(crop, state.day, state.seed) === '▲') {
      state.risingArrowSales = (state.risingArrowSales ?? 0) + 1;
    }
  }
  state.coins += value;
  state.totalEarned += value;
  clearBasket(state);
  addFloater(state, 1080, 500, `+${value} coins`, '#8a5a12');
  showMessage(state, `Sold the basket for ${value} coins.`);
  SoundEffects.coin();
  announceNewFeats(state);
}

export function fulfilVillageOrder(state, orderIndex) {
  const result = fulfilOrder(state, orderIndex);
  if (!result) {
    showMessage(state, 'That order needs more of its crop in the basket.');
    SoundEffects.denied();
    return;
  }
  const paid = orderRewardToday(state, result.order);
  if (paid !== result.reward) {
    state.coins += paid - result.reward;
    state.totalEarned += paid - result.reward;
  }
  addFloater(state, 1080, 420, `+${paid}c order!`, '#3d7d27');
  showMessage(state, `${result.order.regular} paid ${paid} coins for ${result.order.qty}× ${result.crop.name}.`);
  SoundEffects.coin();
  announceNewFeats(state);
}

export function buyBiggerCan(state) {
  const cost = CAN_UPGRADE_COSTS[state.canLevel];
  if (!cost) { showMessage(state, 'Your can is already the largest the smith makes.'); return; }
  if (state.coins < cost) {
    showMessage(state, `A bigger can costs ${cost} coins — sell a basket first.`);
    SoundEffects.denied();
    return;
  }
  state.coins -= cost;
  state.canLevel += 1;
  state.water = canCapacityOf(state);
  addFloater(state, 1080, 470, `can holds ${canCapacityOf(state)}!`, '#3d6a94');
  showMessage(state, `New can fitted — it now holds ${canCapacityOf(state)} waterings.`);
  SoundEffects.coin();
}

export function shipBasketToFestival(state) {
  const count = CROP_CATALOG.reduce((sum, crop) => sum + state.basket[crop.id], 0) + state.wildcaps;
  if (count <= 0) { showMessage(state, 'The basket is empty — harvest something first.'); SoundEffects.denied(); return; }
  const value = basketSellValue(state);
  state.shippedToFestival += count;
  state.coins += value;
  state.totalEarned += value;
  clearBasket(state);
  addFloater(state, 1080, 500, `shipped ${count}! +${value}c`, '#b02a22');
  showMessage(state, `Shipped ${count} crops to the festival (${state.shippedToFestival} total) and earned ${value} coins.`);
  SoundEffects.festival();
}

function clearBasket(state) {
  for (const crop of CROP_CATALOG) state.basket[crop.id] = 0;
  state.wildcaps = 0;
  state.basketGolden = 0;
}

export function sleep(state) {
  SoundEffects.dayEnd();
  advanceToNextDay(state);
  if (state.screen === 'festival') SoundEffects.festival();
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function walkTo(state, x, y, action) {
  const g = state.gardener;
  g.targetX = x;
  g.targetY = y;
  g.pendingAction = action ?? null;
}

function handleClick(state, point, onRestart) {
  if (state.screen === 'festival') {
    if (inside(point, restartButtonRect())) onRestart();
    return;
  }
  // Buttons first.
  for (let i = 0; i < TOOLS.length; i++) {
    if (inside(point, toolButtonRect(i))) { state.tool = TOOLS[i].id; return; }
  }
  for (let i = 0; i < CROP_CATALOG.length; i++) {
    if (inside(point, seedChipRect(i))) {
      state.selectedCropId = CROP_CATALOG[i].id;
      state.tool = 'seeds';
      return;
    }
    if (inside(point, buyButtonRect(i))) { buySeed(state, CROP_CATALOG[i].id); return; }
    if (inside(point, shopRowRect(i))) {
      state.selectedCropId = CROP_CATALOG[i].id;
      state.tool = 'seeds';
      return;
    }
  }
  for (let i = 0; i < state.orders.length; i++) {
    if (inside(point, fulfilButtonRect(i))) { fulfilVillageOrder(state, i); return; }
  }
  if (inside(point, sellButtonRect())) { sellBasket(state); return; }
  if (inside(point, shipButtonRect())) { shipBasketToFestival(state); return; }
  if (inside(point, canUpgradeButtonRect())) { buyBiggerCan(state); return; }
  if (inside(point, sleepButtonRect())) { sleep(state); return; }

  // The well: walk over and refill.
  if (Math.hypot(point.x - LAYOUT.well.x, point.y - LAYOUT.well.y) < 60) {
    walkTo(state, LAYOUT.well.x - 46, LAYOUT.well.y + 16, () => { state.tool = 'water'; refillCan(state); });
    return;
  }
  // Mushrooms: walk over and forage.
  const spotIndex = LAYOUT.mushroomSpots.findIndex((spot) => Math.hypot(point.x - spot.x, point.y - spot.y) < 34);
  if (spotIndex >= 0) {
    const spot = LAYOUT.mushroomSpots[spotIndex];
    walkTo(state, spot.x, spot.y - 24, () => { state.tool = 'hands'; forageMushroom(state, spotIndex); });
    return;
  }
  // A plot: walk beside it and use the current tool.
  let clickedPlot = null;
  state.beds.forEach((bedPlots, bedIndex) => {
    bedPlots.forEach((rowPlots, row) => {
      rowPlots.forEach((plot, col) => {
        if (inside(point, plotRect(bedIndex, col, row))) clickedPlot = { plot, bedIndex, col, row };
      });
    });
  });
  if (clickedPlot) {
    const center = plotCenter(clickedPlot.bedIndex, clickedPlot.col, clickedPlot.row);
    const target = { ...clickedPlot, center, distance: 0 };
    walkTo(state, center.x, center.y + 34, () => applyToolToPlot(state, target));
    return;
  }
  // Open ground: just walk there.
  if (point.y > 84 && point.y < 644 && point.x < 892) walkTo(state, point.x, point.y, null);
}
