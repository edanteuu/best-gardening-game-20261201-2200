// render-garden.js — the garden scene itself: cream sky, grass, four terracotta beds
// with moisture-darkened soil, the well, foraging mushrooms, the bee, and the gardener
// whose hands always show the tool she is carrying.

import { LAYOUT, plotRect, plotCenter } from './garden-state.js';
import { drawCropInPlot, drawPestSpecks, drawWeedTuft } from './render-plants.js';
import { isRipe } from './crop-catalog.js';

export function drawGardenScene(ctx, state) {
  drawSkyAndGrass(ctx, state);
  drawBeds(ctx, state);
  drawWell(ctx, state);
  drawMushrooms(ctx, state);
  drawBee(ctx, state);
  drawGardener(ctx, state);
  drawParticles(ctx, state);
}

function drawSkyAndGrass(ctx, state) {
  const sky = ctx.createLinearGradient(0, 80, 0, 640);
  if (state.weather === 'rain') { sky.addColorStop(0, '#cfd8dc'); sky.addColorStop(1, '#9fb8a4'); }
  else if (state.weather === 'cloudy') { sky.addColorStop(0, '#f3ead2'); sky.addColorStop(1, '#b7cf9a'); }
  else { sky.addColorStop(0, '#fdf3d8'); sky.addColorStop(1, '#cdeeb0'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 80, 1280, 564);

  // Grass with gentle mowing stripes.
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(60,120,40,.05)';
    ctx.fillRect(i * 80, 80, 80, 564);
  }
  // Stepping-stone path between the beds.
  ctx.fillStyle = '#d9c9a8';
  for (let y = 120; y < 620; y += 52) {
    ctx.beginPath(); ctx.ellipse(440, y, 16, 10, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(240, 360, 16, 10, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(660, 360, 16, 10, 0.2, 0, Math.PI * 2); ctx.fill();
  }
  if (state.weather === 'rain') drawRain(ctx, state);
}

function drawRain(ctx, state) {
  ctx.strokeStyle = 'rgba(90,140,200,.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 60; i++) {
    const x = ((i * 173 + state.time * 260) % 1280);
    const y = 90 + ((i * 97 + state.time * 420) % 540);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 12); ctx.stroke();
  }
}

function drawBeds(ctx, state) {
  state.beds.forEach((bedPlots, bedIndex) => {
    const bed = LAYOUT.beds[bedIndex];
    // Terracotta frame with a wooden lip.
    ctx.fillStyle = '#8a4b21';
    roundRect(ctx, bed.x - 4, bed.y - 4, bed.w + 8, bed.h + 8, 12); ctx.fill();
    ctx.fillStyle = '#b5651d';
    roundRect(ctx, bed.x, bed.y, bed.w, bed.h, 10); ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    roundRect(ctx, bed.x + 6, bed.y + 6, bed.w - 12, bed.h - 12, 8); ctx.fill();

    // Bed name plate.
    ctx.fillStyle = '#fff8e7';
    roundRect(ctx, bed.x + 12, bed.y + 8, 150, 20, 5); ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    const beeMark = state.bee.bedIndex === bedIndex ? '  ·  bee here' : '';
    ctx.fillText(`Bed ${bedIndex + 1}${beeMark}`, bed.x + 20, bed.y + 22);

    bedPlots.forEach((rowPlots, row) => {
      rowPlots.forEach((plot, col) => {
        const r = plotRect(bedIndex, col, row);
        // Soil darkens with moisture so yesterday's watering is visible today.
        const dry = [122, 82, 46];
        const wet = [62, 40, 20];
        const m = plot.moisture;
        ctx.fillStyle = `rgb(${mix(dry[0], wet[0], m)},${mix(dry[1], wet[1], m)},${mix(dry[2], wet[2], m)})`;
        roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.25)';
        ctx.lineWidth = 1;
        roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.stroke();
        // Furrow lines.
        ctx.strokeStyle = 'rgba(0,0,0,.14)';
        for (let f = 1; f <= 2; f++) {
          ctx.beginPath();
          ctx.moveTo(r.x + 6, r.y + (r.h / 3) * f);
          ctx.lineTo(r.x + r.w - 6, r.y + (r.h / 3) * f);
          ctx.stroke();
        }
        const c = plotCenter(bedIndex, col, row);
        if (plot.cropId) drawCropInPlot(ctx, plot, c.x, c.y, state.time);
        if (plot.weed) drawWeedTuft(ctx, c.x - 22, c.y + 10);
        if (plot.pest) drawPestSpecks(ctx, c.x, c.y, state.time);
        if (isRipe(plot)) {
          ctx.fillStyle = '#e8493f';
          ctx.font = 'bold 15px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', c.x + 26, c.y - 18 + Math.sin(state.time * 3 + c.x) * 2);
        }
      });
    });
  });
}

function drawWell(ctx, state) {
  const { x, y } = LAYOUT.well;
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath(); ctx.ellipse(x, y + 24, 36, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b8b8ae';
  roundRect(ctx, x - 27, y - 4, 54, 27, 6); ctx.fill();
  ctx.fillStyle = '#9a9a92';
  ctx.fillRect(x - 27, y + 8, 54, 3);
  ctx.fillStyle = '#6ec3e8';
  ctx.beginPath(); ctx.ellipse(x, y - 2, 21, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(x - 26, y - 2); ctx.lineTo(x - 26, y - 30); ctx.moveTo(x + 26, y - 2); ctx.lineTo(x + 26, y - 30); ctx.stroke();
  ctx.fillStyle = '#a9743f';
  ctx.beginPath();
  ctx.moveTo(x - 35, y - 28); ctx.lineTo(x, y - 44); ctx.lineTo(x + 35, y - 28); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL', x - 4, y + 38);
  ctx.fillStyle = 'rgba(110,195,232,.7)';
  const drip = (state.time * 30) % 16;
  ctx.beginPath(); ctx.arc(x, y - 26 + drip, 2, 0, Math.PI * 2); ctx.fill();
}

function drawMushrooms(ctx, state) {
  LAYOUT.mushroomSpots.forEach((spot, i) => {
    if (!state.mushrooms[i].ready) {
      ctx.fillStyle = 'rgba(90,70,50,.5)';
      ctx.beginPath(); ctx.ellipse(spot.x, spot.y + 6, 10, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      return;
    }
    for (const [dx, s] of [[-10, 0.8], [0, 1.15], [11, 0.7]]) {
      ctx.fillStyle = '#f3e6cf';
      ctx.fillRect(spot.x + dx - 2.4 * s, spot.y - 2 * s, 4.8 * s, 8 * s);
      ctx.fillStyle = '#d96f4e';
      ctx.beginPath(); ctx.arc(spot.x + dx, spot.y - 2 * s, 7.4 * s, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff3e0';
      ctx.beginPath(); ctx.arc(spot.x + dx - 2 * s, spot.y - 6 * s, 1.4 * s, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(spot.x + dx + 2.6 * s, spot.y - 4.4 * s, 1.1 * s, 0, Math.PI * 2); ctx.fill();
    }
  });
}

function drawBee(ctx, state) {
  const bed = LAYOUT.beds[state.bee.bedIndex];
  const t = state.time;
  const bx = bed.x + bed.w / 2 + Math.sin(t * 0.9) * (bed.w / 2 - 40);
  const by = bed.y + 60 + Math.cos(t * 1.7) * 26;
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  const flap = Math.sin(t * 40) * 3;
  ctx.beginPath(); ctx.ellipse(bx - 4, by - 7 - flap * 0.4, 6, 3, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(bx + 4, by - 7 + flap * 0.4, 6, 3, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.ellipse(bx, by, 8, 5.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(bx - 3, by - 5, 2.4, 10);
  ctx.fillRect(bx + 2, by - 5, 2.4, 10);
}

function drawGardener(ctx, state) {
  const g = state.gardener;
  const walking = g.targetX !== null;
  const bob = walking ? Math.abs(Math.sin(g.walkPhase)) * 3 : Math.sin(state.time * 2) * 0.8;
  const x = g.x;
  const y = g.y - bob;

  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.beginPath(); ctx.ellipse(x, g.y + 26, 17, 5.4, 0, 0, Math.PI * 2); ctx.fill();

  // Boots and legs.
  ctx.fillStyle = '#5d3a1a';
  const step = walking ? Math.sin(g.walkPhase) * 6 : 0;
  ctx.fillRect(x - 9 + step * 0.4, y + 16, 7, 9);
  ctx.fillRect(x + 2 - step * 0.4, y + 16, 7, 9);
  // Teal overalls.
  ctx.fillStyle = '#1f7a8c';
  roundRect(ctx, x - 11, y - 2, 22, 20, 5); ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.fillRect(x - 11, y - 2, 22, 4);
  // Coral shirt arms; the front arm reaches toward the tool.
  ctx.strokeStyle = '#e86a5e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const reach = g.actionTimer > 0 ? 6 : 0;
  ctx.beginPath(); ctx.moveTo(x - 9, y + 2); ctx.lineTo(x - 15, y + 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 9, y + 2); ctx.lineTo(x + 16 + reach, y + 10); ctx.stroke();
  // Head with a straw hat.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(x, y - 12, 9.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.beginPath(); ctx.arc(x + 3.4 * g.facing, y - 12, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(x, y - 19, 15, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  roundRect(ctx, x - 8, y - 27, 16, 9, 4); ctx.fill();
  ctx.fillStyle = '#e8493f';
  ctx.fillRect(x - 8, y - 20, 16, 2.6);

  drawToolInHand(ctx, state, x + 18 + reach, y + 12);
}

function drawToolInHand(ctx, state, x, y) {
  if (state.tool === 'water') {
    // The watering can: blue-grey body, long spout, handle — big enough to read at thumbnail size.
    ctx.fillStyle = '#5b8db8';
    roundRect(ctx, x - 4, y - 6, 20, 15, 4); ctx.fill();
    ctx.fillStyle = '#7fb2d9';
    ctx.fillRect(x - 4, y - 6, 20, 4);
    ctx.strokeStyle = '#3d6a94';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(x + 2, y - 6); ctx.quadraticCurveTo(x + 6, y - 14, x + 13, y - 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 16, y + 2); ctx.lineTo(x + 28, y - 3); ctx.stroke();
    ctx.fillStyle = '#3d6a94';
    ctx.beginPath(); ctx.ellipse(x + 29, y - 3, 3.4, 5, 0.5, 0, Math.PI * 2); ctx.fill();
    if (state.gardener.actionTimer > 0 || state.shotMode === 'cover') {
      // Arcing droplets from the rose head.
      ctx.fillStyle = 'rgba(90,170,240,.9)';
      for (let i = 0; i < 9; i++) {
        const t = ((state.time * 2.2 + i / 9) % 1);
        const dx = 30 + t * 34;
        const dy = -3 + t * t * 26 - t * 8;
        ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(90,170,240,.35)';
      ctx.beginPath(); ctx.ellipse(x + 58, y + 26, 16, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (state.tool === 'seeds') {
    // Seed pouch with a green sprout badge.
    ctx.fillStyle = '#a9743f';
    roundRect(ctx, x - 2, y - 4, 17, 14, 4); ctx.fill();
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x - 2, y - 4, 17, 4);
    ctx.fillStyle = '#57a639';
    ctx.beginPath(); ctx.ellipse(x + 4, y + 4, 3.4, 2, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 9, y + 4, 3.4, 2, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (state.tool === 'hoe') {
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(x - 2, y + 10); ctx.lineTo(x + 12, y - 12); ctx.stroke();
    ctx.fillStyle = '#9a9a92';
    ctx.beginPath();
    ctx.moveTo(x + 12, y - 12); ctx.lineTo(x + 22, y - 8); ctx.lineTo(x + 18, y - 2); ctx.lineTo(x + 10, y - 6);
    ctx.closePath(); ctx.fill();
  } else {
    // Hands: a small woven basket for harvesting.
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.moveTo(x - 4, y); ctx.lineTo(x + 14, y); ctx.lineTo(x + 11, y + 11); ctx.lineTo(x - 1, y + 11);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5a12';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x - 3, y + 4); ctx.lineTo(x + 13, y + 4); ctx.moveTo(x - 2, y + 8); ctx.lineTo(x + 12, y + 8); ctx.stroke();
    ctx.strokeStyle = '#a9743f';
    ctx.beginPath(); ctx.arc(x + 5, y, 8, Math.PI, 0); ctx.stroke();
  }
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function mix(a, b, t) {
  return Math.round(a + (b - a) * t);
}
