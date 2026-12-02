// render-plants.js — draws every crop at its five visible stages (seed, sprout, leafy,
// budding, fruiting) with a silhouette a player can name at a glance: twelve crops, each
// with its own fruit shape, plus golden glow, companion sparkles, weeds and pest specks.

import { CROP_BY_ID, growthStageOf, isRipe } from './crop-catalog.js';

function leaf(ctx, x, y, length, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.5, -length * 0.32, length, 0);
  ctx.quadraticCurveTo(length * 0.5, length * 0.32, 0, 0);
  ctx.fill();
  ctx.restore();
}

function berryCluster(ctx, x, y, crop, scale) {
  const offsets = [[0, 0], [-7, 4], [7, 4], [-4, -6], [5, -5], [0, 8]];
  for (const [dx, dy] of offsets) {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale, 4.4 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.arc(x + dx * scale - 1.4 * scale, y + dy * scale - 1.4 * scale, 1.4 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sunpetalBloom(ctx, x, y, crop, scale) {
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    leaf(ctx, x, y, 11 * scale, angle, crop.fruit);
  }
  ctx.fillStyle = '#8a5a12';
  ctx.beginPath();
  ctx.arc(x, y, 4.6 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function wheatStalk(ctx, x, y, crop, scale) {
  ctx.strokeStyle = crop.fruitDark;
  ctx.lineWidth = 2 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y + 10 * scale);
  ctx.quadraticCurveTo(x + 2 * scale, y, x, y - 12 * scale);
  ctx.stroke();
  ctx.fillStyle = crop.fruit;
  for (let i = 0; i < 5; i++) {
    const gy = y - 12 * scale + i * 4 * scale;
    ctx.beginPath();
    ctx.ellipse(x - 3.4 * scale, gy, 3 * scale, 5 * scale, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + 3.4 * scale, gy, 3 * scale, 5 * scale, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function melonFruit(ctx, x, y, crop, scale) {
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.ellipse(x, y, 11 * scale, 8.4 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = crop.fruitDark;
  ctx.lineWidth = 1.6 * scale;
  for (const dx of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * scale, y, 3.4 * scale, 8 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = crop.leafDark;
  ctx.beginPath();
  ctx.moveTo(x, y - 8 * scale);
  ctx.quadraticCurveTo(x + 3 * scale, y - 12 * scale, x + 6 * scale, y - 11 * scale);
  ctx.stroke();
}

function squashFruit(ctx, x, y, crop, scale) {
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.ellipse(x, y, 12 * scale, 7.6 * scale, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = crop.fruitDark;
  ctx.lineWidth = 1.5 * scale;
  for (const dx of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * scale, y - 6.6 * scale);
    ctx.quadraticCurveTo(x + dx * 1.2 * scale, y, x + dx * scale, y + 6.6 * scale);
    ctx.stroke();
  }
  ctx.fillStyle = crop.leafDark;
  ctx.fillRect(x - 1.6 * scale, y - 10.4 * scale, 3.2 * scale, 4 * scale);
}

function mintTips(ctx, x, y, crop, scale) {
  for (const dx of [-8, 0, 8]) {
    leaf(ctx, x + dx * scale, y + 4 * scale, 9 * scale, -Math.PI / 2 - 0.4, crop.leaf);
    leaf(ctx, x + dx * scale, y + 4 * scale, 9 * scale, -Math.PI / 2 + 0.4, crop.leafDark);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + dx * scale, y - 5 * scale, 3.2 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

function lettuceRosette(ctx, x, y, crop, scale) {
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    leaf(ctx, x, y + 3 * scale, 11 * scale, angle, i % 2 ? crop.leaf : crop.fruit);
  }
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(x, y, 4.6 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = crop.fruitDark;
  ctx.lineWidth = 1.2 * scale;
  ctx.beginPath();
  ctx.arc(x, y, 2.6 * scale, 0.4, 4.6);
  ctx.stroke();
}

function beanPods(ctx, x, y, crop, scale) {
  ctx.strokeStyle = crop.leafDark;
  ctx.lineWidth = 1.8 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 8 * scale, y + 10 * scale);
  ctx.quadraticCurveTo(x, y - 4 * scale, x + 8 * scale, y + 8 * scale);
  ctx.stroke();
  for (const [dx, tilt] of [[-7, 0.5], [0, 0.1], [7, -0.5]]) {
    ctx.save();
    ctx.translate(x + dx * scale, y - 2 * scale);
    ctx.rotate(tilt);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, 4 * scale, 2.8 * scale, 7 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruitDark;
    ctx.beginPath();
    ctx.arc(0, -2 * scale, 1.8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function carrotTops(ctx, x, y, crop, scale) {
  for (const dx of [-6, 0, 6]) {
    leaf(ctx, x + dx * scale, y - 2 * scale, 9 * scale, -Math.PI / 2 - 0.5, crop.leaf);
    leaf(ctx, x + dx * scale, y - 2 * scale, 9 * scale, -Math.PI / 2 + 0.5, crop.leafDark);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(x + dx * scale - 3.4 * scale, y + 1 * scale);
    ctx.lineTo(x + dx * scale + 3.4 * scale, y + 1 * scale);
    ctx.lineTo(x + dx * scale, y + 11 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = crop.fruitDark;
    ctx.lineWidth = 1.1 * scale;
    ctx.beginPath();
    ctx.moveTo(x + dx * scale - 2 * scale, y + 4 * scale);
    ctx.lineTo(x + dx * scale + 2 * scale, y + 4 * scale);
    ctx.stroke();
  }
}

function onionBulb(ctx, x, y, crop, scale) {
  for (const dx of [-4, 0, 4]) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(x + dx * scale, y - 3 * scale);
    ctx.quadraticCurveTo(x + dx * 1.6 * scale, y - 12 * scale, x + dx * 2.1 * scale, y - 15 * scale);
    ctx.stroke();
  }
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.ellipse(x, y + 3 * scale, 8.6 * scale, 7 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = crop.fruitDark;
  ctx.lineWidth = 1.3 * scale;
  for (const dx of [-4.4, 0, 4.4]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * scale, y + 3 * scale, 2.6 * scale, 6.6 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function plumCluster(ctx, x, y, crop, scale) {
  for (const [dx, dy] of [[-6, 2], [5, 0], [0, 7]]) {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(x + dx * scale, y + dy * scale, 5.6 * scale, 6.6 * scale, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath();
    ctx.arc(x + dx * scale - 1.8 * scale, y + dy * scale - 2 * scale, 1.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.fruitDark;
    ctx.lineWidth = 1.1 * scale;
    ctx.beginPath();
    ctx.moveTo(x + dx * scale, y + dy * scale - 6 * scale);
    ctx.quadraticCurveTo(x + dx * scale + 1 * scale, y + dy * scale, x + dx * scale, y + dy * scale + 5 * scale);
    ctx.stroke();
  }
}

function grapeBunch(ctx, x, y, crop, scale) {
  const rows = [[0], [-4.4, 4.4], [-6.6, 0, 6.6], [-4.4, 4.4], [0]];
  rows.forEach((row, rowIndex) => {
    for (const dx of row) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(x + dx * scale, y - 7 * scale + rowIndex * 5.2 * scale, 3.6 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.beginPath();
      ctx.arc(x + dx * scale - 1.2 * scale, y - 8.4 * scale + rowIndex * 5.2 * scale, 1.1 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  leaf(ctx, x, y - 10 * scale, 8 * scale, -0.7, crop.leaf);
}

const FRUIT_DRAWERS = {
  dewlettuce: lettuceRosette,
  frostmint: mintTips,
  starbean: beanPods,
  sunpetal: sunpetalBloom,
  cindercarrot: carrotTops,
  goldwheat: wheatStalk,
  emberberry: berryCluster,
  amberonion: onionBulb,
  violetsquash: squashFruit,
  brambleplum: plumCluster,
  moonmelon: melonFruit,
  velvetgrape: grapeBunch,
};

function drawBuds(ctx, x, y, crop, scale) {
  // Budding: tight fruit-coloured buds at the leaf tips — ripeness is coming, not here.
  for (const [dx, dy] of [[-9, -8], [0, -13], [9, -8], [-5, -3], [6, -2]]) {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(x + dx * scale, y + dy * scale, 3 * scale, 4.2 * scale, dx * 0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruitDark;
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale - 3.4 * scale, 1.4 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawCropInPlot(ctx, plot, cx, cy, time, hasFriend = false) {
  const crop = CROP_BY_ID[plot.cropId];
  if (!crop) return;
  const stage = growthStageOf(plot);
  const ripe = isRipe(plot);
  const pop = plot.popTimer > 0 ? 1 + Math.sin((0.6 - plot.popTimer) / 0.6 * Math.PI) * 0.18 : 1;
  const sway = Math.sin(time * 1.6 + cx * 0.05) * 1.2;
  ctx.save();
  ctx.translate(cx, cy + 8);
  ctx.scale(pop * 1.22, pop * 1.22);

  // Soft plant shadow so crops sit in the soil instead of floating on it.
  ctx.fillStyle = 'rgba(30,18,6,.28)';
  ctx.beginPath(); ctx.ellipse(1, 5, 13, 4.4, 0, 0, Math.PI * 2); ctx.fill();

  if (stage === 0) {
    // Seed: a neat mound with three pale seeds resting on the soil.
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath(); ctx.ellipse(0, 2, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8d9a8';
    for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.ellipse(dx, -1, 2.6, 1.8, 0.4, 0, Math.PI * 2); ctx.fill(); }
  } else if (stage === 1) {
    // Sprout: a short stem with two round seed-leaves in the crop's green.
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(sway * 0.4, -8); ctx.stroke();
    leaf(ctx, sway * 0.4, -8, 10, Math.PI + 0.5, crop.leaf);
    leaf(ctx, sway * 0.4, -8, 10, -0.5, crop.leaf);
  } else if (stage === 2) {
    // Leafy: a bushy rosette of five leaves, unmistakably a growing plant.
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(sway * 0.5, -10); ctx.stroke();
    const angles = [-2.6, -2.0, -1.57, -1.1, -0.5];
    angles.forEach((angle, i) => leaf(ctx, sway * 0.4, -4 - (i % 2) * 4, 17.5, angle, i % 2 ? crop.leafDark : crop.leaf));
  } else if (stage === 3) {
    // Budding: full leaves carrying tight buds — the stage before the payoff.
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(sway * 0.5, -11); ctx.stroke();
    const angles = [-2.7, -2.1, -1.57, -1.05, -0.45, -1.85];
    angles.forEach((angle, i) => leaf(ctx, sway * 0.4, -5 - (i % 3) * 3, 18.5, angle, i % 2 ? crop.leafDark : crop.leaf));
    drawBuds(ctx, sway * 0.5, -8, crop, 0.95);
  } else {
    // Fruiting: full leaves plus the crop's signature fruit; ripe fruit glows and sparkles.
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(sway * 0.5, -12); ctx.stroke();
    const angles = [-2.7, -2.1, -1.57, -1.05, -0.45, -1.85, -1.3];
    angles.forEach((angle, i) => leaf(ctx, sway * 0.4, -5 - (i % 3) * 3, 19, angle, i % 2 ? crop.leafDark : crop.leaf));
    if (plot.golden) {
      // A golden crop wears a warm halo and a gold wash — triple value, readable at thumbnail size.
      ctx.fillStyle = 'rgba(255,201,60,.5)';
      ctx.beginPath(); ctx.arc(sway * 0.5, -8, 19, 0, Math.PI * 2); ctx.fill();
    } else if (ripe) {
      ctx.fillStyle = 'rgba(255,224,120,.35)';
      ctx.beginPath(); ctx.arc(sway * 0.5, -8, 17, 0, Math.PI * 2); ctx.fill();
    }
    FRUIT_DRAWERS[crop.id](ctx, sway * 0.5, -9, crop, ripe ? 1.15 : 0.85);
    if (plot.golden) {
      ctx.fillStyle = 'rgba(255,201,60,.45)';
      ctx.beginPath(); ctx.arc(sway * 0.5, -9, 11, 0, Math.PI * 2); ctx.fill();
    }
    if (ripe) {
      ctx.fillStyle = plot.golden ? '#ffd700' : '#fff3b0';
      const tw = 0.5 + 0.5 * Math.sin(time * 4 + cx);
      ctx.globalAlpha = 0.5 + tw * 0.5;
      ctx.beginPath();
      ctx.moveTo(12, -22); ctx.lineTo(14, -16); ctx.lineTo(20, -14); ctx.lineTo(14, -12); ctx.lineTo(12, -6); ctx.lineTo(10, -12); ctx.lineTo(4, -14); ctx.lineTo(10, -16);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  if (hasFriend && stage >= 2) {
    // Companion sparkle: this crop has a different neighbour and grows faster for it.
    ctx.fillStyle = '#ffd9ec';
    const pulse = 0.6 + 0.4 * Math.sin(time * 3 + cx * 0.2);
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(-14, -16, 2.2, 0, Math.PI * 2);
    ctx.arc(15, -20, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawWeedTuft(ctx, cx, cy) {
  ctx.strokeStyle = '#7a9a3a';
  ctx.lineWidth = 2;
  for (const dx of [-7, -2, 3, 8]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy + 6);
    ctx.quadraticCurveTo(cx + dx * 1.4, cy - 4, cx + dx * 1.8, cy - 10);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9d66b';
  ctx.beginPath(); ctx.arc(cx + 2, cy - 8, 2.4, 0, Math.PI * 2); ctx.fill();
}

export function drawPestSpecks(ctx, cx, cy, time) {
  ctx.fillStyle = '#5a3a6e';
  for (let i = 0; i < 3; i++) {
    const px = cx - 10 + i * 9 + Math.sin(time * 3 + i * 2) * 2;
    const py = cy - 6 + (i % 2) * 7;
    ctx.beginPath(); ctx.ellipse(px, py, 3.4, 2.4, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a3a6e';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px - 3, py + 2); ctx.lineTo(px - 5, py + 5); ctx.moveTo(px + 3, py + 2); ctx.lineTo(px + 5, py + 5); ctx.stroke();
  }
}
