// Rendering: the whole country drawn in canvas paths — biome ground with
// blended borders, the ribbon road, river, landmarks at true scale, and
// y-sorted characters so you can walk behind a pine or a bell tower.
import { WORLD, BIOMES, LANDMARKS, ROUTE, HOUSES, HAZARDS, DOCKS, RIVER_Y, riverHalf, inRiver } from './worldMap.js';

export function drawWorld(ctx, cam, view, scatter, state, t) {
  const x0 = cam.x - view.w / 2, y0 = cam.y - view.h / 2;
  ctx.save();
  ctx.translate(-x0, -y0);

  // Biome ground: four quadrants, borders softened with overlapping ellipses.
  for (const b of BIOMES) { ctx.fillStyle = b.ground; ctx.fillRect(b.x, b.y, b.w, b.h); }
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 90; i++) {
    const bx = (i * 613) % WORLD.w, by = (i * 389) % WORLD.h;
    if (bx < x0 - 300 || bx > x0 + view.w + 300 || by < y0 - 300 || by > y0 + view.h + 300) continue;
    ctx.fillStyle = i % 2 ? '#00000022' : '#ffffff22';
    ctx.beginPath(); ctx.ellipse(bx, by, 180 + (i % 5) * 60, 90 + (i % 3) * 50, i, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawTerraces(ctx, x0, y0, view);
  drawSnowDrifts(ctx, x0, y0, view);
  drawRouteRibbon(ctx, state);
  drawRiver(ctx, x0, view, t);
  drawDocks(ctx);
  drawTuftsFlowers(ctx, scatter, x0, y0, view);
  drawHazards(ctx, t);
  drawHouses(ctx);

  // Y-sorted tall things + people.
  const tall = [];
  for (const tr of scatter.trees) tall.push({ y: tr.y, draw: () => drawTree(ctx, tr, false) });
  for (const tr of scatter.snowPines) tall.push({ y: tr.y, draw: () => drawTree(ctx, tr, true) });
  for (const r of scatter.rocks) tall.push({ y: r.y, draw: () => drawRock(ctx, r) });
  for (const lm of LANDMARKS) tall.push({ y: lm.y, draw: () => drawLandmark(ctx, lm, state, t) });
  for (const npc of state.npcs) tall.push({ y: npc.y, draw: () => drawPerson(ctx, npc.x, npc.y, npc.color, npc.hat, npc.name, t, false) });
  tall.push({ y: state.py, draw: () => drawPlayer(ctx, state, t) });
  tall.sort((a, b) => a.y - b.y);
  for (const item of tall) if (item.y > y0 - 420 && item.y < y0 + view.h + 120) item.draw();

  drawCollectibles(ctx, state, t);
  drawReeds(ctx, scatter, x0, view);
  ctx.restore();
}

function drawTerraces(ctx, x0, y0, view) {
  ctx.save();
  ctx.beginPath(); ctx.rect(2400, 1780, 2400, 1820); ctx.clip();
  for (let i = 0; i < 9; i++) {
    const y = 2050 + i * 170;
    if (y < y0 - 200 || y > y0 + view.h + 200) continue;
    ctx.fillStyle = i % 2 ? '#b8934a' : '#d4b465';
    ctx.beginPath();
    ctx.moveTo(2400, y);
    for (let x = 2400; x <= 4800; x += 200) ctx.lineTo(x, y + Math.sin(x / 480 + i) * 34);
    ctx.lineTo(4800, y + 120); ctx.lineTo(2400, y + 120); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6d3b88'; ctx.lineWidth = 3;
    for (let r = 0; r < 4; r++) {
      ctx.beginPath();
      for (let x = 2440; x <= 4780; x += 60) { const yy = y + 18 + r * 26 + Math.sin(x / 480 + i) * 34; x === 2440 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawSnowDrifts(ctx, x0, y0, view) {
  ctx.fillStyle = '#ffffff88';
  for (let i = 0; i < 46; i++) {
    const bx = 2450 + ((i * 397) % 2250), by = 90 + ((i * 271) % 1580);
    if (bx < x0 - 260 || bx > x0 + view.w + 260 || by < y0 - 160 || by > y0 + view.h + 160) continue;
    ctx.beginPath(); ctx.ellipse(bx, by, 150 + (i % 4) * 55, 42 + (i % 3) * 18, 0.2, 0, 6.29); ctx.fill();
  }
}

// The ribbon road: a pale road with a dashed amber centre line; the part of
// the route already walked turns gold so progress reads in any screenshot.
export function drawRouteRibbon(ctx, state) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#e9dcb8'; ctx.lineWidth = 54;
  pathRoute(ctx); ctx.stroke();
  ctx.strokeStyle = '#d9c491'; ctx.lineWidth = 40;
  pathRoute(ctx); ctx.stroke();
  ctx.strokeStyle = '#b8452e'; ctx.lineWidth = 5; ctx.setLineDash([26, 22]);
  pathRoute(ctx); ctx.stroke();
  ctx.setLineDash([]);
  // Waypoint stones with numbers.
  ROUTE.forEach(([x, y], i) => {
    if (i % 3) return;
    ctx.fillStyle = '#8d8574'; ctx.beginPath(); ctx.ellipse(x + 40, y + 26, 17, 12, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#f6f0dd'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(String(i / 3 + 1), x + 40, y + 31);
  });
}
function pathRoute(ctx) {
  ctx.beginPath();
  ROUTE.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
}

function drawRiver(ctx, x0, view, t) {
  const xa = Math.max(0, x0 - 120), xb = Math.min(WORLD.w, x0 + view.w + 120);
  ctx.beginPath();
  for (let x = xa; x <= xb; x += 60) { const cy = RIVER_Y + 60 * Math.sin(x / 900); const y = cy - riverHalf(x); x === xa ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  for (let x = xb; x >= xa; x -= 60) { const cy = RIVER_Y + 60 * Math.sin(x / 900); ctx.lineTo(x, cy + riverHalf(x)); }
  ctx.closePath();
  const g = ctx.createLinearGradient(0, RIVER_Y - 220, 0, RIVER_Y + 220);
  g.addColorStop(0, '#3f8ea6'); g.addColorStop(0.5, '#2e6f8e'); g.addColorStop(1, '#3f8ea6');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#e9dcb8'; ctx.lineWidth = 14; ctx.stroke();
  // Moving current lines.
  ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const x = xa + ((i * 173 + t * 46) % Math.max(1, xb - xa));
    const cy = RIVER_Y + 60 * Math.sin(x / 900);
    const y = cy + ((i * 97) % 240) - 120;
    if (!inRiver(x, y)) continue;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 54, y + 4); ctx.stroke();
  }
}

function drawDocks(ctx) {
  for (const d of [DOCKS.south, DOCKS.north]) {
    ctx.fillStyle = '#8a6d3b';
    for (let i = 0; i < 6; i++) ctx.fillRect(d.x - 46, d.y - 90 + i * 32, 92, 24);
    ctx.fillStyle = '#6e562c';
    ctx.fillRect(d.x - 54, d.y - 96, 12, 200); ctx.fillRect(d.x + 42, d.y - 96, 12, 200);
    ctx.fillStyle = '#b8452e'; ctx.beginPath(); ctx.arc(d.x + 92, d.y - 60, 17, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#f6f0dd'; ctx.beginPath(); ctx.arc(d.x + 92, d.y - 60, 9, 0, 6.29); ctx.fill();
  }
}

function drawTuftsFlowers(ctx, scatter, x0, y0, view) {
  ctx.strokeStyle = '#4a7a44'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const tu of scatter.tufts) {
    if (tu.x < x0 - 40 || tu.x > x0 + view.w + 40 || tu.y < y0 - 40 || tu.y > y0 + view.h + 40) continue;
    ctx.beginPath();
    ctx.moveTo(tu.x, tu.y); ctx.lineTo(tu.x - 7 * tu.s, tu.y - 16 * tu.s);
    ctx.moveTo(tu.x, tu.y); ctx.lineTo(tu.x + 2, tu.y - 20 * tu.s);
    ctx.moveTo(tu.x, tu.y); ctx.lineTo(tu.x + 8 * tu.s, tu.y - 14 * tu.s);
    ctx.stroke();
  }
  for (const f of scatter.flowers) {
    if (f.x < x0 - 40 || f.x > x0 + view.w + 40 || f.y < y0 - 40 || f.y > y0 + view.h + 40) continue;
    ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, 5, 0, 6.29); ctx.fill();
  }
}

function drawReeds(ctx, scatter, x0, view) {
  ctx.strokeStyle = '#5d8a52'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const r of scatter.reeds) {
    if (r.x < x0 - 60 || r.x > x0 + view.w + 60) continue;
    ctx.beginPath();
    ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 6, r.y - 44);
    ctx.moveTo(r.x + 8, r.y); ctx.lineTo(r.x + 12, r.y - 52);
    ctx.stroke();
    ctx.fillStyle = '#8a6d3b'; ctx.fillRect(r.x + 8, r.y - 62, 7, 18);
  }
}

function drawHazards(ctx, t) {
  for (const hz of HAZARDS) {
    if (hz.kind === 'bees') {
      ctx.fillStyle = '#f2c14e33'; ctx.beginPath(); ctx.arc(hz.x, hz.y, hz.r, 0, 6.29); ctx.fill();
      drawTree(ctx, { x: hz.x, y: hz.y, s: 1.25, pine: false }, false);
      ctx.fillStyle = '#c98f1f'; ctx.beginPath(); ctx.ellipse(hz.x + 34, hz.y - 84, 20, 26, 0, 0, 6.29); ctx.fill();
      for (let i = 0; i < 14; i++) {
        const a = t * 2.4 + i * 0.9, rr = 46 + 30 * Math.sin(t * 3 + i);
        ctx.fillStyle = '#2b2118'; ctx.beginPath();
        ctx.arc(hz.x + Math.cos(a) * rr, hz.y - 70 + Math.sin(a * 1.3) * 34, 5, 0, 6.29); ctx.fill();
        ctx.fillStyle = '#f2c14e'; ctx.fillRect(hz.x + Math.cos(a) * rr - 2, hz.y - 75 + Math.sin(a * 1.3) * 34, 4, 10);
      }
    } else if (hz.kind === 'thorns') {
      ctx.strokeStyle = '#4a3a5e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let i = 0; i < 26; i++) {
        const x = hz.x + ((i * 67) % 260) - 130, y = hz.y + ((i * 41) % 160) - 80;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 26, y - 52, x + 58, y - 20); ctx.stroke();
        ctx.fillStyle = '#d96c9e'; ctx.beginPath(); ctx.arc(x + 30, y - 40, 6, 0, 6.29); ctx.fill();
      }
    } else if (hz.kind === 'rapids') {
      ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const x = hz.x - 170 + ((i * 83 + t * 130) % 340), y = hz.y - 110 + (i % 5) * 52;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 66, y - 8); ctx.stroke();
      }
      ctx.fillStyle = '#7d8a92';
      for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(hz.x - 150 + i * 52, hz.y + ((i * 53) % 170) - 85, 30, 18, i, 0, 6.29); ctx.fill(); }
    } else if (hz.kind === 'fog') {
      for (let i = 0; i < 16; i++) {
        const x = hz.x + Math.sin(t * 0.24 + i * 1.7) * 150 + ((i * 89) % 300) - 150;
        const y = hz.y + ((i * 61) % 300) - 150;
        ctx.fillStyle = '#ffffff5c'; ctx.beginPath(); ctx.ellipse(x, y, 150, 46, 0, 0, 6.29); ctx.fill();
      }
    }
    // Telegraph label.
    ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
    ctx.fillStyle = '#2b2118aa'; const w = ctx.measureText(hz.name).width + 22;
    ctx.beginPath(); ctx.roundRect(hz.x - w / 2, hz.y - hz.r - 40, w, 30, 9); ctx.fill();
    ctx.fillStyle = '#f6f0dd'; ctx.fillText(hz.name, hz.x, hz.y - hz.r - 19);
  }
}

function drawHouses(ctx) {
  for (const [x, y, wall, roof] of HOUSES) {
    ctx.fillStyle = '#0000002b'; ctx.beginPath(); ctx.ellipse(x + 8, y + 8, 92, 30, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = wall; ctx.fillRect(x - 74, y - 92, 148, 96);
    ctx.fillStyle = roof;
    ctx.beginPath(); ctx.moveTo(x - 92, y - 88); ctx.lineTo(x, y - 158); ctx.lineTo(x + 92, y - 88); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6e4a2c'; ctx.fillRect(x - 17, y - 58, 34, 62);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(x - 56, y - 72, 28, 28); ctx.fillRect(x + 30, y - 72, 28, 28);
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 3;
    ctx.strokeRect(x - 56, y - 72, 28, 28); ctx.strokeRect(x + 30, y - 72, 28, 28);
    ctx.fillStyle = '#9a8a74'; ctx.fillRect(x + 40, y - 150, 22, 44);
  }
  // Village well + market stalls near Mara.
  ctx.fillStyle = '#8d8574'; ctx.beginPath(); ctx.ellipse(760, 2920, 44, 26, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#2e6f8e'; ctx.beginPath(); ctx.ellipse(760, 2916, 32, 17, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(724, 2920); ctx.lineTo(724, 2848); ctx.moveTo(796, 2920); ctx.lineTo(796, 2848); ctx.stroke();
  ctx.fillStyle = '#b8452e'; ctx.beginPath(); ctx.moveTo(706, 2852); ctx.lineTo(760, 2812); ctx.lineTo(814, 2852); ctx.closePath(); ctx.fill();
}

function drawTree(ctx, tr, snowy) {
  const s = tr.s;
  ctx.fillStyle = '#00000026'; ctx.beginPath(); ctx.ellipse(tr.x + 10 * s, tr.y + 6, 44 * s, 15 * s, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#6e4a2c'; ctx.fillRect(tr.x - 7 * s, tr.y - 44 * s, 14 * s, 46 * s);
  if (tr.pine || snowy) {
    const greens = snowy ? ['#3a6b57', '#477a63', '#578a71'] : ['#274d33', '#2f5c3d', '#3a6b48'];
    for (let i = 0; i < 3; i++) {
      const w = (86 - i * 20) * s, yb = tr.y - (34 + i * 46) * s;
      ctx.fillStyle = greens[i];
      ctx.beginPath(); ctx.moveTo(tr.x - w / 2, yb); ctx.lineTo(tr.x, yb - 74 * s); ctx.lineTo(tr.x + w / 2, yb); ctx.closePath(); ctx.fill();
      if (snowy) { ctx.fillStyle = '#ffffffd9'; ctx.beginPath(); ctx.moveTo(tr.x - w / 4, yb - 36 * s); ctx.lineTo(tr.x, yb - 74 * s); ctx.lineTo(tr.x + w / 4, yb - 36 * s); ctx.closePath(); ctx.fill(); }
    }
  } else {
    const cols = ['#4a7a44', '#5d8f52', '#6fa35f'];
    [[0, -104, 52], [-38, -78, 38], [38, -78, 38], [0, -66, 44]].forEach(([dx, dy, r], i) => {
      ctx.fillStyle = cols[i % 3]; ctx.beginPath(); ctx.arc(tr.x + dx * s, tr.y + dy * s, r * s, 0, 6.29); ctx.fill();
    });
    ctx.fillStyle = '#e4572e';
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(tr.x + ((i * 37) % 70 - 35) * s, tr.y - (60 + (i * 23) % 60) * s, 5 * s, 0, 6.29); ctx.fill(); }
  }
}

function drawRock(ctx, r) {
  ctx.fillStyle = '#00000022'; ctx.beginPath(); ctx.ellipse(r.x + 6, r.y + 5, 34 * r.s, 12 * r.s, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#8d949c';
  ctx.beginPath();
  ctx.moveTo(r.x - 32 * r.s, r.y); ctx.lineTo(r.x - 14 * r.s, r.y - 34 * r.s);
  ctx.lineTo(r.x + 16 * r.s, r.y - 42 * r.s); ctx.lineTo(r.x + 34 * r.s, r.y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#aab3bc';
  ctx.beginPath(); ctx.moveTo(r.x - 14 * r.s, r.y - 34 * r.s); ctx.lineTo(r.x + 16 * r.s, r.y - 42 * r.s); ctx.lineTo(r.x + 8 * r.s, r.y); ctx.lineTo(r.x - 10 * r.s, r.y); ctx.closePath(); ctx.fill();
}

export function drawLandmark(ctx, lm, state, t) {
  const { x, y } = lm;
  ctx.fillStyle = '#0000002e'; ctx.beginPath(); ctx.ellipse(x + 26, y + 14, 150, 38, 0, 0, 6.29); ctx.fill();
  if (lm.id === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#b8452e' : '#f6f0dd';
      const wBot = 118 - i * 11, wTop = 118 - (i + 1) * 11, yb = y - i * 56;
      ctx.beginPath(); ctx.moveTo(x - wBot / 2, yb); ctx.lineTo(x - wTop / 2, yb - 56); ctx.lineTo(x + wTop / 2, yb - 56); ctx.lineTo(x + wBot / 2, yb); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#2b2118'; ctx.fillRect(x - 42, y - 306, 84, 30);
    const glow = 0.65 + 0.35 * Math.sin(t * 1.6);
    ctx.fillStyle = `rgba(255,233,168,${glow})`; ctx.beginPath(); ctx.arc(x, y - 326, 30, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x, y - 326, 17, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#b8452e'; ctx.beginPath(); ctx.moveTo(x - 48, y - 348); ctx.lineTo(x, y - 396); ctx.lineTo(x + 48, y - 348); ctx.closePath(); ctx.fill();
    // Light beam sweeping the pinewood.
    const a = Math.sin(t * 0.5) * 0.7;
    ctx.fillStyle = 'rgba(255,233,168,0.16)';
    ctx.beginPath(); ctx.moveTo(x, y - 326);
    ctx.lineTo(x + Math.cos(a) * 560, y - 326 + Math.sin(a) * 200 - 70);
    ctx.lineTo(x + Math.cos(a) * 560, y - 326 + Math.sin(a) * 200 + 70); ctx.closePath(); ctx.fill();
  } else if (lm.id === 'belltower') {
    ctx.fillStyle = '#c9b18a'; ctx.fillRect(x - 66, y - 268, 132, 268);
    ctx.fillStyle = '#b89a6c';
    for (let i = 0; i < 6; i++) ctx.fillRect(x - 66, y - 268 + i * 46, 132, 8);
    ctx.fillStyle = '#2b2118'; ctx.beginPath(); ctx.roundRect(x - 40, y - 262, 80, 104, 36); ctx.fill();
    const swing = Math.sin(t * 1.9) * (state.step >= 1 ? 0.32 : 0.1);
    ctx.save(); ctx.translate(x, y - 252); ctx.rotate(swing);
    ctx.fillStyle = '#e0a92e'; ctx.beginPath();
    ctx.moveTo(-34, 74); ctx.quadraticCurveTo(-30, 10, 0, 0); ctx.quadraticCurveTo(30, 10, 34, 74); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b97f14'; ctx.fillRect(-38, 70, 76, 12);
    ctx.beginPath(); ctx.arc(0, 92, 11, 0, 6.29); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#9a5a2e'; ctx.beginPath(); ctx.moveTo(x - 88, y - 268); ctx.lineTo(x, y - 356); ctx.lineTo(x + 88, y - 268); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b8452e'; ctx.beginPath(); ctx.moveTo(x, y - 356); ctx.lineTo(x + 52, y - 340); ctx.lineTo(x, y - 324); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6e4a2c'; ctx.beginPath(); ctx.roundRect(x - 24, y - 74, 48, 74, 20); ctx.fill();
  } else { // wind gate
    const open = state.gateOpen ? 1 : 0;
    ctx.fillStyle = '#7d8a92';
    ctx.fillRect(x - 150, y - 300, 64, 300); ctx.fillRect(x + 86, y - 300, 64, 300);
    ctx.fillStyle = '#95a5ae';
    ctx.fillRect(x - 150, y - 300, 64, 26); ctx.fillRect(x + 86, y - 300, 64, 26);
    ctx.fillStyle = '#6b7a83'; ctx.fillRect(x - 168, y - 348, 336, 52);
    ctx.fillStyle = '#e0a92e'; ctx.font = 'bold 30px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('✦ ✦ ✦', x, y - 312);
    // Doors swing with gateOpenAmount.
    const amt = state.gateAmount || 0;
    ctx.fillStyle = '#5b4a8a';
    ctx.save(); ctx.translate(x - 86, y); ctx.transform(1 - amt * 0.82, 0, -amt * 0.24, 1, 0, 0);
    ctx.fillRect(0, -296, 86, 296); ctx.restore();
    ctx.save(); ctx.translate(x + 86, y); ctx.transform(-(1 - amt * 0.82), 0, amt * 0.24, 1, 0, 0);
    ctx.fillRect(0, -296, 86, 296); ctx.restore();
    ctx.strokeStyle = '#e0a92e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x - 30 + amt * -46, y - 150, 17, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 30 + amt * 46, y - 150, 17, 0, 6.29); ctx.stroke();
    if (open || amt > 0.05) {
      ctx.fillStyle = `rgba(255,233,168,${0.24 * amt})`;
      ctx.beginPath(); ctx.moveTo(x - 86, y); ctx.lineTo(x, y - 296); ctx.lineTo(x + 86, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const wx = x - 90 + ((i * 47 + t * 190) % 240), wy = y - 40 - (i % 5) * 52;
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 44, wy - 16, wx + 92, wy); ctx.stroke();
      }
    }
  }
  // Name banner: bell-tower label 18px, dark outline, 24px above the roof
  // (clear of the bell); other landmarks keep the banner below.
  ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'center';
  const w = ctx.measureText(lm.name).width + 28;
  const ly = lm.id === 'belltower' ? y - 356 - 24 - 30 : y + 22;
  ctx.fillStyle = '#2b2118cc'; ctx.beginPath(); ctx.roundRect(x - w / 2, ly, w, 30, 9); ctx.fill();
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3; ctx.strokeText(lm.name, x, ly + 21);
  ctx.fillStyle = '#f6f0dd'; ctx.fillText(lm.name, x, ly + 21);
}

export function drawPerson(ctx, x, y, color, hat, name, t, isPlayer, facing = 1, walkPhase = 0, moving = false) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(t * 2 + x) * 1.6;
  const legSwing = moving ? Math.sin(walkPhase) * 15 : 0;
  ctx.fillStyle = '#00000030'; ctx.beginPath(); ctx.ellipse(x, y + 6, 30, 10, 0, 0, 6.29); ctx.fill();
  // Legs + boots.
  ctx.strokeStyle = '#3a3230'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 9, y - 34 - bob); ctx.lineTo(x - 9 + legSwing, y - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 9, y - 34 - bob); ctx.lineTo(x + 9 - legSwing, y - 2); ctx.stroke();
  // Coat body.
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x - 24, y - 88 - bob, 48, 60, 16); ctx.fill();
  ctx.fillStyle = '#00000022'; ctx.fillRect(x - 24, y - 44 - bob, 48, 9);
  // Scarf / collar.
  ctx.fillStyle = isPlayer ? '#f2c14e' : '#f6f0dd';
  ctx.beginPath(); ctx.roundRect(x - 19, y - 96 - bob, 38, 15, 7); ctx.fill();
  if (isPlayer) { // flowing scarf tail
    ctx.beginPath(); ctx.moveTo(x - 14 * facing, y - 88 - bob);
    ctx.quadraticCurveTo(x - 52 * facing, y - 78 - bob + Math.sin(t * 6) * 6, x - 66 * facing, y - 58 - bob);
    ctx.lineTo(x - 34 * facing, y - 66 - bob); ctx.closePath(); ctx.fill();
  }
  // Arms.
  ctx.strokeStyle = color; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(x - 22, y - 78 - bob); ctx.lineTo(x - 32, y - 42 - bob + legSwing * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 22, y - 78 - bob); ctx.lineTo(x + 32, y - 42 - bob - legSwing * 0.5); ctx.stroke();
  // Head + hat.
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(x, y - 112 - bob, 21, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath(); ctx.arc(x - 7 + facing * 3, y - 112 - bob, 2.8, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 7 + facing * 3, y - 112 - bob, 2.8, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#a8643c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x + facing * 3, y - 104 - bob, 6, 0.25, 2.9); ctx.stroke();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(x, y - 128 - bob, 30, 9, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x - 19, y - 152 - bob, 38, 27, 9); ctx.fill();
  if (name) {
    ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
    const w = ctx.measureText(name).width + 22;
    ctx.fillStyle = '#2b2118b8'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 196 - bob, w, 30, 9); ctx.fill();
    ctx.fillStyle = '#f6f0dd'; ctx.fillText(name, x, y - 175 - bob);
  }
}

function drawPlayer(ctx, state, t) {
  if (state.inBoat) { drawBoat(ctx, state, t); return; }
  drawPerson(ctx, state.px, state.py, '#b8452e', '#2e5f6b', null, t, true, state.facing, state.walkPhase, state.moving);
  // Satchel with bells.
  ctx.fillStyle = '#8a6d3b'; ctx.beginPath(); ctx.roundRect(state.px + 16, state.py - 58, 26, 30, 7); ctx.fill();
  for (let i = 0; i < state.bells.size; i++) {
    ctx.fillStyle = '#e0a92e'; ctx.beginPath(); ctx.arc(state.px + 22 + i * 9, state.py - 62, 6, 0, 6.29); ctx.fill();
  }
  // Player marker chevron so the hero is never lost in a screenshot.
  const bounce = Math.sin(t * 4) * 5;
  ctx.fillStyle = '#f2c14e'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(state.px - 13, state.py - 178 + bounce); ctx.lineTo(state.px + 13, state.py - 178 + bounce);
  ctx.lineTo(state.px, state.py - 158 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();
}

export function drawBoat(ctx, state, t) {
  const { px: x, py: y } = state;
  ctx.fillStyle = '#ffffff44'; ctx.beginPath(); ctx.ellipse(x, y + 26, 96, 24, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath(); ctx.moveTo(x - 96, y - 6); ctx.quadraticCurveTo(x, y + 52, x + 96, y - 6);
  ctx.lineTo(x + 72, y - 30); ctx.lineTo(x - 72, y - 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a87444'; ctx.fillRect(x - 76, y - 36, 152, 14);
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 30, y - 22); ctx.lineTo(x + i * 26, y + 22); ctx.stroke(); }
  // Mast + sail with a bell emblem.
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x + 6, y - 30); ctx.lineTo(x + 6, y - 196); ctx.stroke();
  ctx.fillStyle = '#f6f0dd';
  ctx.beginPath(); ctx.moveTo(x + 12, y - 192); ctx.quadraticCurveTo(x + 96, y - 128, x + 12, y - 52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b8452e'; ctx.font = 'bold 44px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('♪', x + 42, y - 108);
  ctx.fillStyle = '#b8452e';
  ctx.beginPath(); ctx.moveTo(x + 6, y - 196); ctx.lineTo(x + 58, y - 182); ctx.lineTo(x + 6, y - 168); ctx.closePath(); ctx.fill();
  drawPerson(ctx, x - 34, y - 16, '#b8452e', '#2e5f6b', null, t, true, state.facing, 0, false);
  // Oar strokes.
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  const dip = Math.sin(t * 3.2) * 16;
  ctx.beginPath(); ctx.moveTo(x - 58, y - 52); ctx.lineTo(x - 108, y + 6 + dip); ctx.stroke();
}

function drawCollectibles(ctx, state, t) {
  for (const bell of state.bellItems) {
    if (state.bells.has(bell.id)) continue;
    const bob = Math.sin(t * 2.6 + bell.x) * 7;
    ctx.fillStyle = 'rgba(242,193,78,0.28)'; ctx.beginPath(); ctx.arc(bell.x, bell.y - 56 + bob, 52, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#8d8574'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(bell.x - 40, bell.y); ctx.lineTo(bell.x - 40, bell.y - 104); ctx.moveTo(bell.x + 40, bell.y); ctx.lineTo(bell.x + 40, bell.y - 104); ctx.moveTo(bell.x - 52, bell.y - 104); ctx.lineTo(bell.x + 52, bell.y - 104); ctx.stroke();
    ctx.fillStyle = '#e0a92e'; ctx.beginPath();
    ctx.moveTo(bell.x - 30, bell.y - 42 + bob); ctx.quadraticCurveTo(bell.x - 26, bell.y - 96 + bob, bell.x, bell.y - 100 + bob);
    ctx.quadraticCurveTo(bell.x + 26, bell.y - 96 + bob, bell.x + 30, bell.y - 42 + bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b97f14'; ctx.fillRect(bell.x - 34, bell.y - 46 + bob, 68, 11);
    ctx.beginPath(); ctx.arc(bell.x, bell.y - 26 + bob, 9, 0, 6.29); ctx.fill();
    ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
    const w = ctx.measureText(bell.name).width + 24;
    ctx.fillStyle = '#2b2118cc'; ctx.beginPath(); ctx.roundRect(bell.x - w / 2, bell.y + 16, w, 32, 9); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(bell.name, bell.x, bell.y + 38);
  }
  for (const sh of state.shellItems) {
    if (state.shells.has(sh.id)) continue;
    const bob = Math.sin(t * 3 + sh.x) * 4;
    ctx.fillStyle = '#f6e8ee'; ctx.beginPath(); ctx.arc(sh.x, sh.y - 14 + bob, 17, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d96c9e'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(sh.x, sh.y - 14 + bob); ctx.lineTo(sh.x + i * 8, sh.y - 30 + bob); ctx.stroke(); }
  }
}
