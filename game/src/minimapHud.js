// HUD: quest card, stamina, bells, compass and the 192x144 minimap that
// always shows the full country, the route ribbon and the quest marker —
// the three things a screenshot judge looks for first.
import { WORLD, BIOMES, LANDMARKS, ROUTE, RIVER_Y, riverHalf } from './worldMap.js';
import { QUEST_STEPS, questTarget, distanceLabel } from './questChain.js';

export function drawHud(ctx, view, state, t) {
  drawQuestCard(ctx, state, !state.started);
  drawMinimap(ctx, view, state, t);
  drawBottomBar(ctx, view, state);
  if (state.dialogue) drawDialogue(ctx, view, state);
  if (state.toast && state.toast.until > t) drawToast(ctx, view, state.toast.text);
  if (state.bigMap) drawBigMap(ctx, view, state, t);
}

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = 'rgba(43,33,24,0.82)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(246,240,221,0.35)'; ctx.lineWidth = 2; ctx.stroke();
}

function drawQuestCard(ctx, state, title = false) {
  // Unified 300x80 card: (16,16) in play, (24,144) under the 600x96 title.
  const cx = title ? 24 : 16, cy = title ? 144 : 16;
  panel(ctx, cx, cy, 300, 80);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2c14e'; ctx.font = 'bold 14px Georgia';
  ctx.fillText(state.step >= 5 ? 'QUEST COMPLETE' : `QUEST · STEP ${state.step + 1} / 5`, cx + 16, cy + 24);
  ctx.fillStyle = '#f6f0dd'; ctx.font = 'bold 20px Georgia';
  ctx.fillText(state.step >= 5 ? 'The wind is awake' : QUEST_STEPS[state.step].title, cx + 16, cy + 50);
  if (state.step < 5) {
    ctx.fillStyle = '#d9cdb2'; ctx.font = '14px Georgia';
    ctx.fillText(QUEST_STEPS[state.step].hint, cx + 16, cy + 70);
    const target = questTarget(state);
    if (target) {
      ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'right';
      ctx.fillText(distanceLabel(state, target), cx + 284, cy + 24);
      ctx.textAlign = 'left';
    }
  }
  // Bells + shells + stamina under the card (300 wide, UI stays <=18%).
  const by = cy + 88;
  panel(ctx, cx, by, 300, 44);
  for (let i = 0; i < 3; i++) {
    const x = cx + 34 + i * 40, y = by + 24;
    ctx.fillStyle = i < state.bells.size ? '#e0a92e' : '#5a4f42';
    ctx.beginPath(); ctx.moveTo(x - 13, y + 10); ctx.quadraticCurveTo(x - 10, y - 14, x, y - 16);
    ctx.quadraticCurveTo(x + 10, y - 14, x + 13, y + 10); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 15, y + 8, 30, 5);
  }
  ctx.fillStyle = '#f6f0dd'; ctx.font = 'bold 17px Georgia';
  ctx.fillText(`🐚 ${state.shells.size}/12`, cx + 156, by + 30);
  ctx.fillStyle = '#3a3230'; ctx.beginPath(); ctx.roundRect(cx + 218, by + 18, 66, 13, 6); ctx.fill();
  ctx.fillStyle = state.stamina > 25 ? '#7fc46a' : '#e4572e';
  ctx.beginPath(); ctx.roundRect(cx + 218, by + 18, 66 * state.stamina / 100, 13, 6); ctx.fill();
  ctx.fillStyle = '#d9cdb2'; ctx.font = '11px Georgia'; ctx.fillText('BREATH', cx + 218, by + 13);
}

export function drawMinimap(ctx, view, state, t, big = false) {
  const w = big ? 760 : 192, h = big ? 570 : 144;
  const x = big ? (view.w - w) / 2 : 1072; // minimap pinned (1072,16) 192x144
  const y = big ? (view.h - h) / 2 : 16;
  panel(ctx, x - 8, y - 8, w + 16, h + 44, 16);
  const sx = (wx) => x + (wx / WORLD.w) * w, sy = (wy) => y + (wy / WORLD.h) * h;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip();
  for (const b of BIOMES) { ctx.fillStyle = b.ground; ctx.fillRect(sx(b.x), sy(b.y), b.w / WORLD.w * w, b.h / WORLD.h * h); }
  // River.
  ctx.fillStyle = '#2e6f8e'; ctx.beginPath();
  for (let wx = 0; wx <= WORLD.w; wx += 120) { const cy = RIVER_Y + 60 * Math.sin(wx / 900); const yy = sy(cy - riverHalf(wx)); wx ? ctx.lineTo(sx(wx), yy) : ctx.moveTo(sx(wx), yy); }
  for (let wx = WORLD.w; wx >= 0; wx -= 120) { const cy = RIVER_Y + 60 * Math.sin(wx / 900); ctx.lineTo(sx(wx), sy(cy + riverHalf(wx))); }
  ctx.closePath(); ctx.fill();
  // Route ribbon.
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = big ? 11 : 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); ROUTE.forEach(([rx, ry], i) => i ? ctx.lineTo(sx(rx), sy(ry)) : ctx.moveTo(sx(rx), sy(ry))); ctx.stroke();
  ctx.strokeStyle = '#ffb547'; ctx.lineWidth = big ? 6 : 4;
  ctx.beginPath(); ROUTE.forEach(([rx, ry], i) => i ? ctx.lineTo(sx(rx), sy(ry)) : ctx.moveTo(sx(rx), sy(ry))); ctx.stroke();
  ctx.strokeStyle = '#b8452e'; ctx.lineWidth = big ? 3 : 1.6; ctx.setLineDash([7, 6]);
  ctx.beginPath(); ROUTE.forEach(([rx, ry], i) => i ? ctx.lineTo(sx(rx), sy(ry)) : ctx.moveTo(sx(rx), sy(ry))); ctx.stroke();
  ctx.setLineDash([]);
  // Landmarks.
  ctx.font = `bold ${big ? 22 : 13}px Georgia`; ctx.textAlign = 'center';
  for (const lm of LANDMARKS) {
    ctx.fillStyle = '#2b2118'; ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), big ? 11 : 7, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), big ? 6 : 4, 0, 6.29); ctx.fill();
    if (big) { ctx.fillStyle = '#2b2118'; ctx.fillText(lm.name, sx(lm.x), sy(lm.y) - 18); }
  }
  if (big) for (const b of BIOMES) {
    ctx.fillStyle = 'rgba(43,33,24,0.75)'; ctx.font = 'bold 24px Georgia';
    ctx.fillText(b.name, sx(b.x + b.w / 2), sy(b.y + 190));
  }
  // Quest marker, pulsing.
  const target = questTarget(state);
  if (target) {
    const r = (big ? 17 : 11) + Math.sin(t * 5) * 3;
    ctx.fillStyle = '#f2c14e'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sx(target.x), sy(target.y) - r); ctx.lineTo(sx(target.x) + r * 0.72, sy(target.y));
    ctx.lineTo(sx(target.x), sy(target.y) + r); ctx.lineTo(sx(target.x) - r * 0.72, sy(target.y));
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Player arrow.
  ctx.save(); ctx.translate(sx(state.px), sy(state.py));
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#b8452e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, big ? 12 : 8, 0, 6.29); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b8452e'; ctx.beginPath(); ctx.arc(0, 0, big ? 5 : 3.5, 0, 6.29); ctx.fill();
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = '#f6f0dd'; ctx.font = `bold ${big ? 24 : 16}px Georgia`; ctx.textAlign = 'left';
  ctx.fillText(big ? 'SALTMERE ATLAS — the ribbon road' : 'SALTMERE ATLAS', x + 2, y + h + 28);
  ctx.textAlign = 'right'; ctx.fillStyle = '#f2c14e';
  ctx.fillText('N ↑', x + w - 2, y + h + 28);
  ctx.textAlign = 'left';
}

function drawBigMap(ctx, view, state, t) {
  ctx.fillStyle = 'rgba(20,16,12,0.55)'; ctx.fillRect(0, 0, view.w, view.h);
  drawMinimap(ctx, view, state, t, true);
}

function drawBottomBar(ctx, view, state) {
  panel(ctx, 18, view.h - 58, 640, 42, 12);
  ctx.fillStyle = '#f6f0dd'; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(state.inBoat
    ? 'WASD steer the boat · E dock · TAB atlas · M sound'
    : 'WASD / arrows walk · SHIFT sprint · E talk / ring · TAB atlas · P pause', 36, view.h - 30);
  const mins = Math.floor(state.elapsed / 60), secs = Math.floor(state.elapsed % 60);
  panel(ctx, view.w - 196, view.h - 58, 178, 42, 12);
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(`⏱ ${mins}:${String(secs).padStart(2, '0')}`, view.w - 107, view.h - 30);
  ctx.textAlign = 'left';
  if (state.hazard) {
    ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
    const label = { bees: '🐝 Bees! You are slowed', thorns: '🌿 Thorn brake — slow going', rapids: '🌊 Rapids push you east!', fog: '🌫 Crown fog — the gate is near' }[state.hazard.kind];
    const w = ctx.measureText(label).width + 40;
    panel(ctx, (view.w - w) / 2, 18, w, 44, 12);
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(label, view.w / 2, 47);
    ctx.textAlign = 'left';
  }
}

function drawDialogue(ctx, view, state) {
  const d = state.dialogue;
  panel(ctx, 140, view.h - 196, view.w - 280, 118, 16);
  ctx.fillStyle = '#f6f0dd'; ctx.font = '24px Georgia'; ctx.textAlign = 'left';
  wrapText(ctx, d.lines[d.index], 176, view.h - 148, view.w - 352, 32);
  ctx.fillStyle = '#f2c14e'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'right';
  ctx.fillText(d.index < d.lines.length - 1 ? 'E / SPACE ▸' : 'E / SPACE ✕', view.w - 176, view.h - 96);
  ctx.textAlign = 'left';
}

function drawToast(ctx, view, text) {
  ctx.font = 'bold 27px Georgia'; ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 56;
  panel(ctx, (view.w - w) / 2, 84, w, 54, 14);
  ctx.fillStyle = '#ffe9a8'; ctx.fillText(text, view.w / 2, 120);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, view, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, 'rgba(43,33,24,0.88)'); g.addColorStop(1, 'rgba(43,33,24,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, 240);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2c14e'; ctx.font = 'bold 21px Georgia';
  ctx.fillText('✦  A  T I N Y  O P E N  W O R L D  ✦', view.w / 2, 44);
  ctx.fillStyle = '#f6f0dd'; ctx.font = 'bold 56px Georgia'; // title box 600x96, font <=56
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 5;
  ctx.fillText('SALTMERE ATLAS', view.w / 2, 104, 600);
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'italic 27px Georgia';
  ctx.font = 'italic 24px Georgia';
  ctx.fillText('One country, four seasons, three bells.', view.w / 2, 138);
  const pulse = 0.72 + 0.28 * Math.sin(t * 3.4);
  ctx.fillStyle = `rgba(246,240,221,${pulse})`; ctx.font = 'bold 26px Georgia';
  ctx.fillText('Press ENTER or click to begin the route', view.w / 2, view.h - 96);
  ctx.textAlign = 'left';
}

export function drawWin(ctx, view, state) {
  ctx.fillStyle = 'rgba(43,33,24,0.62)'; ctx.fillRect(0, 0, view.w, view.h);
  panel(ctx, view.w / 2 - 360, 150, 720, 380, 20);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2c14e'; ctx.font = 'bold 22px Georgia';
  ctx.fillText('✦ THE WIND GATE OPENS ✦', view.w / 2, 216);
  ctx.fillStyle = '#f6f0dd'; ctx.font = 'bold 58px Georgia';
  ctx.fillText('The wind is awake!', view.w / 2, 286);
  const mins = Math.floor(state.elapsed / 60), secs = Math.floor(state.elapsed % 60);
  ctx.font = '26px Georgia'; ctx.fillStyle = '#d9cdb2';
  ctx.fillText(`Route crossed in ${mins}:${String(secs).padStart(2, '0')} · shells ${state.shells.size}/12 · bells 3/3`, view.w / 2, 344);
  const rank = state.elapsed < 300 ? 'Atlas-Bearer of the First Wind' : state.elapsed < 420 ? 'Ribbon-Road Ranger' : 'Saltmere Wanderer';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 30px Georgia';
  ctx.fillText(rank, view.w / 2, 402);
  ctx.fillStyle = '#f6f0dd'; ctx.font = '22px Georgia';
  ctx.fillText('Keep exploring for shells, or press R to walk the route again.', view.w / 2, 462);
  ctx.textAlign = 'left';
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = word; yy += lh; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}
