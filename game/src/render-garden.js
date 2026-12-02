// render-garden.js — the garden scene itself: a season-tinted sky with sun and soft
// backdrop trees, drifting petals or leaves, a picket fence, four terracotta beds on
// four soils with moisture-darkened, compost-fed earth, glowing rootlink channels
// joining the beds, READY badges on ripe crops, trellises and straw mulch, the well,
// foraging mushrooms, butterflies, the bee, and the gardener whose hands always show
// the tool she is carrying.

import { LAYOUT, plotRect, plotCenter } from './garden-state.js';
import { drawCropInPlot, drawMulchRing, drawPestSpecks, drawTrellisFrame, drawWeedTuft } from './render-plants.js';
import { isRipe } from './crop-catalog.js';
import { hasCompanionFriend, seasonOfDay, soilOfBed } from './season-calendar.js';
import { rootlinkFlows, totalRootlinkFlowPercent } from './rootlink-network.js';
import { isPlotMulched } from './mulch-and-trellis.js';

export function drawGardenScene(ctx, state) {
  drawSkyAndGrass(ctx, state);
  drawFenceAndSkyLife(ctx, state);
  drawBeds(ctx, state);
  drawRootlinkChannels(ctx, state); // over the frames, so the ring reads across the gaps
  drawWell(ctx, state);
  drawRootlinkBanner(ctx, state); // last, so the well never covers the headline
  drawMushrooms(ctx, state);
  drawButterflies(ctx, state);
  drawBee(ctx, state);
  drawGardener(ctx, state);
  drawParticles(ctx, state);
}

function drawSkyAndGrass(ctx, state) {
  const season = seasonOfDay(state.day);
  const sky = ctx.createLinearGradient(0, 80, 0, 640);
  if (state.weather === 'rain') { sky.addColorStop(0, '#cfd8dc'); sky.addColorStop(1, '#9fb8a4'); }
  else if (state.weather === 'cloudy') { sky.addColorStop(0, '#f3ead2'); sky.addColorStop(1, '#b7cf9a'); }
  else { sky.addColorStop(0, season.skyTop); sky.addColorStop(1, season.skyBottom); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 80, 1280, 564);

  // The season's sun, low and warm in Ember, pale in Frost.
  if (state.weather !== 'rain') {
    const sunX = 820;
    const sunY = 118;
    ctx.fillStyle = season.id === 3 ? 'rgba(255,244,200,.55)' : 'rgba(255,214,90,.5)';
    ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = season.id === 2 ? '#f59e4c' : '#ffd94d';
    ctx.beginPath(); ctx.arc(sunX, sunY, 19, 0, Math.PI * 2); ctx.fill();
  }

  // Soft backdrop trees behind the fence line, tinted by the season — the allotment
  // sits in a valley, not on a blank page.
  const treeTints = ['rgba(122,199,79,.35)', 'rgba(87,166,57,.4)', 'rgba(217,119,43,.42)', 'rgba(150,180,200,.35)'];
  const treeSpots = [
    { x: 120, r: 44 }, { x: 330, r: 34 }, { x: 560, r: 48 }, { x: 760, r: 36 }, { x: 860, r: 28 },
  ];
  for (const spot of treeSpots) {
    ctx.fillStyle = 'rgba(122,74,33,.5)';
    ctx.fillRect(spot.x - 3, 96, 6, 18);
    ctx.fillStyle = treeTints[season.id];
    ctx.beginPath(); ctx.arc(spot.x, 84, spot.r * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(spot.x - spot.r * 0.4, 92, spot.r * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(spot.x + spot.r * 0.4, 92, spot.r * 0.45, 0, Math.PI * 2); ctx.fill();
  }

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

function drawFenceAndSkyLife(ctx, state) {
  // A cream picket fence along the back of the allotment, behind the top beds' line.
  ctx.fillStyle = 'rgba(255,248,231,.85)';
  for (let x = 8; x < 880; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 92); ctx.lineTo(x + 5, 84); ctx.lineTo(x + 10, 92);
    ctx.lineTo(x + 10, 104); ctx.lineTo(x, 104);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillRect(4, 95, 876, 3);

  // Seasonal sky life: petals in Sprout, pollen motes in Sun, leaves in Ember, snow in Frost.
  const season = seasonOfDay(state.day).id;
  const t = state.time;
  for (let i = 0; i < 22; i++) {
    const x = ((i * 211 + t * (14 + (i % 5) * 4)) % 900);
    const y = 96 + ((i * 89 + t * (10 + (i % 4) * 5)) % 520);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 1.4 + i);
    if (season === 0) {
      ctx.fillStyle = 'rgba(255,183,213,.75)';
      ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    } else if (season === 1) {
      ctx.fillStyle = 'rgba(255,224,120,.8)';
      ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
    } else if (season === 2) {
      ctx.fillStyle = i % 2 ? 'rgba(217,119,43,.8)' : 'rgba(184,74,42,.8)';
      ctx.beginPath(); ctx.ellipse(0, 0, 5.4, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

function drawButterflies(ctx, state) {
  const t = state.time;
  const spots = [
    { x: 200 + Math.sin(t * 0.5) * 120, y: 180 + Math.cos(t * 0.8) * 40, color: '#9b59c9' },
    { x: 660 + Math.cos(t * 0.4) * 110, y: 470 + Math.sin(t * 0.7) * 36, color: '#e86a5e' },
  ];
  for (const spot of spots) {
    const flap = Math.abs(Math.sin(t * 9)) * 0.7 + 0.3;
    ctx.fillStyle = spot.color;
    ctx.save();
    ctx.translate(spot.x, spot.y);
    ctx.beginPath(); ctx.ellipse(-5 * flap, -2, 6 * flap, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5 * flap, -2, 6 * flap, 4, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a12';
    ctx.fillRect(-1, -4, 2, 8);
    ctx.restore();
  }
}

// Rootlink channels: glowing root paths under the grass joining each pair of linked
// beds, with light motes travelling along live links so the flow reads at a glance.
function rootlinkChannelPath(fromBed, toBed) {
  const a = LAYOUT.beds[fromBed];
  const b = LAYOUT.beds[toBed];
  const ax = a.x + a.w / 2;
  const ay = a.y + a.h / 2;
  const bx = b.x + b.w / 2;
  const by = b.y + b.h / 2;
  return { ax, ay, bx, by, mx: (ax + bx) / 2, my: (ay + by) / 2 };
}

function drawRootlinkChannels(ctx, state) {
  for (const link of rootlinkFlows(state)) {
    const path = rootlinkChannelPath(link.fromBed, link.toBed);
    const live = link.flow >= 0.25;
    ctx.save();
    ctx.strokeStyle = live ? 'rgba(122,199,79,.55)' : 'rgba(140,120,80,.3)';
    ctx.lineWidth = live ? 7 : 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(path.ax, path.ay);
    ctx.quadraticCurveTo(path.mx, path.my - 26, path.bx, path.by);
    ctx.stroke();
    ctx.strokeStyle = live ? 'rgba(255,224,120,.8)' : 'rgba(200,180,130,.35)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(path.ax, path.ay);
    ctx.quadraticCurveTo(path.mx, path.my - 26, path.bx, path.by);
    ctx.stroke();
    if (live) {
      // Travelling motes: three sparks riding the channel, faster when flow is strong.
      for (let i = 0; i < 3; i++) {
        const t = ((state.time * (0.14 + link.flow * 0.22) + i / 3) % 1);
        const x = (1 - t) * (1 - t) * path.ax + 2 * (1 - t) * t * path.mx + t * t * path.bx;
        const y = (1 - t) * (1 - t) * path.ay + 2 * (1 - t) * t * (path.my - 26) + t * t * path.by;
        ctx.fillStyle = 'rgba(255,243,176,.95)';
        ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
      }
      // Flow label at the channel's midpoint.
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      const label = `${link.label} ${Math.round(link.flow * 100)}%`;
      const labelW = ctx.measureText(label).width + 14;
      ctx.fillStyle = 'rgba(255,248,231,.92)';
      roundRect(ctx, path.mx - labelW / 2, path.my - 42, labelW, 19, 6); ctx.fill();
      ctx.strokeStyle = '#7ac74f';
      ctx.lineWidth = 1.4;
      roundRect(ctx, path.mx - labelW / 2, path.my - 42, labelW, 19, 6); ctx.stroke();
      ctx.fillStyle = '#3d7d27';
      ctx.fillText(label, path.mx, path.my - 28);
    }
    ctx.restore();
  }
}

// The headline banner above the beds: the whole ring's flow in one readable number.
function drawRootlinkBanner(ctx, state) {
  const flow = totalRootlinkFlowPercent(state);
  const label = `ROOTLINKS ${flow}% FLOW`;
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 30;
  const x = 232 - w / 2;
  const y = 330;
  ctx.fillStyle = flow >= 40 ? '#3d7d27' : '#7a5a2e';
  roundRect(ctx, x, y, w, 26, 8); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.textAlign = 'center';
  ctx.fillText(label, 232, y + 18);
  ctx.textAlign = 'left';
}

function drawBeds(ctx, state) {
  state.beds.forEach((bedPlots, bedIndex) => {
    const bed = LAYOUT.beds[bedIndex];
    const soil = soilOfBed(bedIndex);
    // Long soft shadow so the beds sit on the grass.
    ctx.fillStyle = 'rgba(60,40,10,.18)';
    roundRect(ctx, bed.x + 2, bed.y + 8, bed.w + 8, bed.h + 6, 14); ctx.fill();
    // Terracotta frame with a wooden lip.
    ctx.fillStyle = '#8a4b21';
    roundRect(ctx, bed.x - 4, bed.y - 4, bed.w + 8, bed.h + 8, 12); ctx.fill();
    ctx.fillStyle = '#b5651d';
    roundRect(ctx, bed.x, bed.y, bed.w, bed.h, 10); ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    roundRect(ctx, bed.x + 6, bed.y + 6, bed.w - 12, bed.h - 12, 8); ctx.fill();

    // Bed name plate: soil name, the bee's whereabouts and how many crops stand ripe,
    // readable at thumbnail size.
    const readyCount = bedPlots.flat().filter((plot) => isRipe(plot)).length;
    ctx.fillStyle = '#fff8e7';
    roundRect(ctx, bed.x + 12, bed.y + 8, 252, 22, 5); ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    const beeMark = state.bee.bedIndex === bedIndex || state.event?.id === 'bee-festival' ? ' · bee here' : '';
    const readyMark = readyCount > 0 ? ` · ${readyCount} READY` : '';
    ctx.fillText(`Bed ${bedIndex + 1} · ${soil.name} soil${beeMark}${readyMark}`, bed.x + 20, bed.y + 23);

    bedPlots.forEach((rowPlots, row) => {
      rowPlots.forEach((plot, col) => {
        const r = plotRect(bedIndex, col, row);
        // Soil darkens with moisture and takes its bed's tint, so yesterday's watering
        // and each soil's character are both visible today.
        const dry = [122, 82, 46];
        const wet = [62, 40, 20];
        const m = plot.moisture;
        const red = Math.max(0, Math.min(255, mix(dry[0], wet[0], m) + soil.tint[0]));
        const green = Math.max(0, Math.min(255, mix(dry[1], wet[1], m) + soil.tint[1]));
        const blue = Math.max(0, Math.min(255, mix(dry[2], wet[2], m) + soil.tint[2]));
        ctx.fillStyle = `rgb(${red},${green},${blue})`;
        roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
        // Compost-fed soil carries a rich dark sheen and crumb speckles.
        if (plot.fertility > 0.55) {
          ctx.fillStyle = 'rgba(40,26,10,.35)';
          roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, 8, 4); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,240,200,.25)';
        for (let s = 0; s < 5; s++) {
          const sx = r.x + 8 + ((bedIndex * 31 + col * 17 + row * 13 + s * 19) % Math.max(10, r.w - 16));
          const sy = r.y + 8 + ((bedIndex * 7 + col * 11 + row * 23 + s * 9) % Math.max(10, r.h - 16));
          ctx.beginPath(); ctx.arc(sx, sy, 1.3, 0, Math.PI * 2); ctx.fill();
        }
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
        if (isPlotMulched(plot)) drawMulchRing(ctx, c.x, c.y, plot.mulchDays);
        if (plot.trellis) drawTrellisFrame(ctx, c.x, c.y);
        if (plot.cropId) {
          drawCropInPlot(ctx, plot, c.x, c.y, state.time, hasCompanionFriend(state, bedIndex, col, row));
        }
        if (plot.weed) drawWeedTuft(ctx, c.x - 26, c.y + 12);
        if (plot.pest) drawPestSpecks(ctx, c.x, c.y, state.time);
        if (isRipe(plot)) {
          // A READY pill over ripe fruit — harvest time readable across the whole bed.
          const bob = Math.sin(state.time * 3 + c.x) * 1.6;
          ctx.font = 'bold 11px Georgia, serif';
          const label = plot.golden ? '★ READY' : 'READY!';
          const labelW = ctx.measureText(label).width + 12;
          ctx.fillStyle = plot.golden ? '#b8860b' : '#e8493f';
          roundRect(ctx, c.x - labelW / 2, c.y - 40 + bob, labelW, 17, 6); ctx.fill();
          ctx.fillStyle = '#fff8e7';
          ctx.textAlign = 'center';
          ctx.fillText(label, c.x, c.y - 27.5 + bob);
          ctx.textAlign = 'left';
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
  ctx.save();
  ctx.translate(g.x, g.y);
  ctx.scale(1.38, 1.38); // larger still, so the watering can reads at thumbnail size
  ctx.translate(-g.x, -g.y);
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
  ctx.restore();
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
      // Arcing droplets from the rose head, landing in a widening splash.
      ctx.fillStyle = 'rgba(90,170,240,.95)';
      for (let i = 0; i < 12; i++) {
        const t = ((state.time * 2.2 + i / 12) % 1);
        const dx = 30 + t * 38;
        const dy = -3 + t * t * 28 - t * 8;
        ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(90,170,240,.6)';
      ctx.lineWidth = 1.6;
      const ring = 8 + (state.time * 14) % 10;
      ctx.beginPath(); ctx.ellipse(x + 62, y + 27, ring, ring * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(90,170,240,.35)';
      ctx.beginPath(); ctx.ellipse(x + 62, y + 27, 17, 4.6, 0, 0, Math.PI * 2); ctx.fill();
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
  } else if (state.tool === 'mulch') {
    // A small straw bale for mulching: golden block with twine bands.
    ctx.fillStyle = '#e8c96a';
    roundRect(ctx, x - 3, y - 5, 19, 14, 3); ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 5); ctx.lineTo(x + 2, y + 9);
    ctx.moveTo(x + 11, y - 5); ctx.lineTo(x + 11, y + 9);
    ctx.stroke();
    ctx.strokeStyle = '#d9a92e';
    ctx.lineWidth = 1.2;
    for (const dy of [-1, 3, 7]) {
      ctx.beginPath(); ctx.moveTo(x - 1, y + dy); ctx.lineTo(x + 14, y + dy - 2); ctx.stroke();
    }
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
