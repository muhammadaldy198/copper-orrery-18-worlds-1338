// Heads-up display: giant resource numbers, the objective, the discovery
// log, and a sector minimap. Everything is sized to survive being shrunk
// to a thumbnail.
import { PLANETS, roundRect } from './star-map.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(6,11,28,0.88)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,185,255,0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function statBlock(ctx, x, y, label, value, color, barFrac) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#93a7d4';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText(label, x, y);
  ctx.fillStyle = color;
  ctx.font = '800 36px system-ui, sans-serif';
  ctx.fillText(value, x, y + 38);
  if (barFrac !== undefined) {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, x, y + 46, 118, 9, 4);
    ctx.fill();
    ctx.fillStyle = color;
    roundRect(ctx, x, y + 46, Math.max(6, 118 * Math.min(1, barFrac)), 9, 4);
    ctx.fill();
  }
}

export function drawTopBar(ctx, state, w) {
  ctx.fillStyle = 'rgba(5,9,24,0.94)';
  ctx.fillRect(0, 0, w, 88);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(0, 88, w, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText('COPPER ORRERY', 22, 40);
  ctx.fillStyle = '#9fe8ff';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('18 WORLDS · 40 DAYS · 12 PAGES', 22, 68);

  const fuelColor = state.fuel < 22 ? '#ff7a59' : '#ffd166';
  const hullColor = state.hull < 35 ? '#ff7a59' : '#7dffb0';
  const dayColor = state.daysLeft < 8 ? '#ff7a59' : '#ffffff';
  statBlock(ctx, 372, 26, '⛽ FUEL', `${Math.ceil(state.fuel)}`, fuelColor, state.fuel / state.fuelMax);
  statBlock(ctx, 528, 26, '♥ HULL', `${Math.ceil(state.hull)}`, hullColor, state.hull / 100);
  statBlock(ctx, 684, 26, '◷ DAYS LEFT', `${state.daysLeft}`, dayColor);
  statBlock(ctx, 852, 26, '◆ SAMPLES', `${state.samples}`, '#ffd166');
  statBlock(ctx, 1012, 26, '★ PAGES', `${state.pages}/12`, '#ffe45e');
  // Page pips: twelve slots, filled as pages come home.
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i < state.pages ? '#ffe45e' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(1012 + i * 17, 72, 12, 8);
  }
}

export function drawObjective(ctx, state) {
  panel(ctx, 18, 106, 330, 104);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText('★ OBJECTIVE', 36, 134);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(`Recover ${12 - state.pages} more chart pages`, 36, 162);
  ctx.fillStyle = '#b9c8ea';
  ctx.font = '600 15.5px system-ui, sans-serif';
  const hint = state.objectiveHint || 'Scan [E], then land [L] where a page sings';
  ctx.fillText(hint, 36, 188);
}

export function drawDiscoveryLog(ctx, state, w, h) {
  const pw = 452;
  const ph = 196;
  const px = w - pw - 18;
  const py = h - ph - 18;
  panel(ctx, px, py, pw, ph);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText('✎ DISCOVERY LOG', px + 18, py + 32);
  ctx.fillStyle = '#93a7d4';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`DAY ${41 - state.daysLeft} OF 40`, px + pw - 18, py + 32);
  ctx.textAlign = 'left';
  const entries = state.log.slice(-6);
  entries.forEach((entry, i) => {
    const ey = py + 62 + i * 23;
    ctx.fillStyle = '#5ef2ff';
    ctx.font = '800 14.5px system-ui, sans-serif';
    ctx.fillText(`D${entry.day}`, px + 18, ey);
    ctx.fillStyle = entry.text.includes('★') ? '#ffe45e' : '#eaf1ff';
    ctx.font = '600 14.5px system-ui, sans-serif';
    ctx.fillText(clip(ctx, entry.text, pw - 84), px + 58, ey);
  });
}

function clip(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 4 && ctx.measureText(out + '…').width > maxWidth) out = out.slice(0, -1);
  return out + '…';
}

export function drawMinimap(ctx, state, w) {
  const pw = 196;
  const ph = 150;
  const px = w - pw - 18;
  const py = 106;
  panel(ctx, px, py, pw, ph);
  ctx.fillStyle = '#93a7d4';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SECTORS I · II · III', px + 14, py + 24);
  const mapX = (x) => px + 14 + ((x + 2700) / 5400) * (pw - 28);
  const mapY = (y) => py + 36 + ((y + 2500) / 5000) * (ph - 50);
  ctx.strokeStyle = 'rgba(150,185,255,0.30)';
  ctx.lineWidth = 1;
  for (const rr of [0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(px + pw / 2, py + ph / 2 + 8, (pw / 2 - 12) * rr * 1.6, (ph / 2 - 16) * rr * 1.6, 0, 0, 6.283);
    ctx.stroke();
  }
  for (const p of PLANETS) {
    ctx.fillStyle = p.depot ? '#7dffb0' : state.pagesTaken.has(p.id) ? '#ffe45e' : p.color;
    ctx.beginPath();
    ctx.arc(mapX(p.x), mapY(p.y), p.depot ? 4.5 : 4, 0, 6.283);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(mapX(state.ship.x), mapY(state.ship.y), 5.5, 0, 6.283);
  ctx.fill();
  ctx.strokeStyle = '#5ef2ff';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawControlsHint(ctx, h) {
  panel(ctx, 18, h - 54, 512, 38);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#eaf1ff';
  ctx.font = '700 15.5px system-ui, sans-serif';
  ctx.fillText('WASD thrust · SHIFT boost · CLICK course · [E] scan · [L] land', 34, h - 30);
}

export function drawBanner(ctx, state, w) {
  if (!state.banner || performance.now() > state.banner.until) return;
  const bw = 560;
  const bx = (w - bw) / 2;
  panel(ctx, bx, 106, bw, 78);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe45e';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(state.banner.title, w / 2, 142);
  ctx.fillStyle = '#eaf1ff';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText(state.banner.sub, w / 2, 168);
}

export function drawScanCard(ctx, state, w) {
  if (!state.scanCard || performance.now() > state.scanCard.until) return;
  const p = state.scanCard.planet;
  const px = (w - 440) / 2;
  panel(ctx, px, 106, 440, 112);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#5ef2ff';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText('◎ SCAN RESULT — the pulse answers', px + 20, 136);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 27px system-ui, sans-serif';
  ctx.fillText(p.name, px + 20, 170);
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b8';
  const page = p.page && !state.pagesTaken.has(p.id) ? 'PAGE SIGNAL ★' : 'no page signal';
  ctx.fillText(`${p.samples} ${p.resource} · ${page} · hazard ${p.hazard}/6`, px + 20, 200);
}

export function drawRouteCard(ctx, state) {
  if (!state.routeCard) return;
  panel(ctx, 18, 226, 380, 128);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#5ef2ff';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText('➤ PLOTTED COURSE', 36, 254);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px system-ui, sans-serif';
  state.routeCard.forEach((line, i) => ctx.fillText(line, 36, 284 + i * 26));
}

export function drawEndScreen(ctx, state, w, h) {
  ctx.fillStyle = 'rgba(3,6,16,0.72)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = state.mode === 'won' ? '#ffe45e' : '#ff9d8a';
  ctx.font = '800 58px system-ui, sans-serif';
  ctx.fillText(state.mode === 'won' ? '★ CHART COMPLETE ★' : 'VOYAGE LOST', w / 2, h / 2 - 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(state.endReason, w / 2, h / 2 + 18);
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillStyle = '#b9c8ea';
  ctx.fillText(`${state.pages}/12 pages · ${state.samples} samples · day ${41 - state.daysLeft} — press ENTER to sail again`, w / 2, h / 2 + 58);
}
