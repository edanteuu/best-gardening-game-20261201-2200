// main.js — boots Sprout & Ember: builds the garden state, wires controls to the canvas,
// runs the animation loop (gardener, bee, particles, floaters) and draws scene + HUD.

import { createGardenState, eachPlot } from './garden-state.js';
import { createControls } from './gardener-controls.js';
import { drawGardenScene } from './render-garden.js';
import { drawHud } from './render-hud.js';
import { applyShotState } from './shot-states.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed') ?? '1');
const shotParam = params.get('shot');

let state = createGardenState(Number.isFinite(seedParam) && seedParam > 0 ? seedParam : 1);
if (shotParam) applyShotState(state, shotParam);

function restartSeason() {
  state = createGardenState(state.seed + 1);
  controls = createControls(state, canvas, restartSeason);
  window.__sproutEmber = state;
  statusLine.textContent = 'A new Sprout Season begins. Day 1.';
}

let controls = createControls(state, canvas, restartSeason);
window.__sproutEmber = state;

function fitCanvasToWindow() {
  const scale = Math.min(window.innerWidth / canvas.width, window.innerHeight / canvas.height);
  canvas.style.width = `${Math.floor(canvas.width * scale)}px`;
  canvas.style.height = `${Math.floor(canvas.height * scale)}px`;
}
window.addEventListener('resize', fitCanvasToWindow);
fitCanvasToWindow();

function updateBee(dt) {
  if (state.shotMode) return; // posed screenshots keep the bee over its chosen bed
  state.bee.retargetTimer -= dt;
  if (state.bee.retargetTimer <= 0) {
    state.bee.bedIndex = Math.floor(Math.random() * 4);
    state.bee.retargetTimer = 9 + Math.random() * 7;
  }
}

function updateEffects(dt) {
  state.time += dt;
  if (state.messageTimer > 0 && state.messageTimer < 900) state.messageTimer -= dt;
  for (const particle of state.particles) {
    particle.age += dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 140 * dt;
  }
  state.particles = state.particles.filter((particle) => particle.age < particle.life);
  if (!state.shotMode) {
    for (const floater of state.floaters) floater.age += dt;
    state.floaters = state.floaters.filter((floater) => floater.age < 1.4);
  }
  eachPlot(state, (plot) => {
    if (plot.popTimer > 0) plot.popTimer = Math.max(0, plot.popTimer - dt);
  });
  // In the cover tableau the gardener keeps watering, so splash droplets keep spawning.
  if (state.shotMode === 'cover' && Math.random() < 0.5) {
    state.particles.push({
      x: state.gardener.x + 146 + Math.random() * 22,
      y: state.gardener.y + 66,
      vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 30,
      life: 0.4, age: 0, color: '#5b8db8', size: 2.2,
    });
  }
}

let lastTimestamp = performance.now();
function animationLoop(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  controls.update(dt);
  updateBee(dt);
  updateEffects(dt);
  drawGardenScene(ctx, state);
  drawHud(ctx, state);
  requestAnimationFrame(animationLoop);
}
requestAnimationFrame(animationLoop);
statusLine.textContent = 'Sprout and Ember loaded. Day 1 of Sprout Season, the first of four seasons.';
