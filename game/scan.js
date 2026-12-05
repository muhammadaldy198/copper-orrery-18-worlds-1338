// Scanning: one pulse answers three questions — what is here, is there a
// page, and how badly will the ground hurt. The wave is drawn so the answer
// visibly lands.
import { PLANETS } from './star-map.js';
import { describeScan, logFind } from './discoveries.js';
import { scanPing } from './audio.js';

export function scanRadius(state) {
  return 620 + state.upgrades.scanner * 260;
}

export function fireScan(state) {
  if (state.fuel < 2) return null;
  state.fuel -= 2;
  state.scanWave = { x: state.ship.x, y: state.ship.y, r: 0, max: scanRadius(state) };
  scanPing();
  const found = [];
  for (const p of PLANETS) {
    const d = Math.hypot(p.x - state.ship.x, p.y - state.ship.y);
    if (d <= scanRadius(state) && !state.scanned.has(p.id)) {
      state.scanned.add(p.id);
      found.push(p);
    }
  }
  state.stormsRevealed = true;
  if (found.length) {
    for (const p of found.slice(0, 3)) logFind(state, `SCAN ${describeScan(state, p)}`);
    state.scanCard = { planet: found[0], until: performance.now() + 6000 };
  } else {
    logFind(state, 'SCAN: nothing new in range — fly farther out');
    state.scanCard = null;
  }
  return found;
}

export function drawScanWave(ctx, state, cam, w, h, dt) {
  const wave = state.scanWave;
  if (!wave) return;
  wave.r += dt * 900;
  const sx = wave.x - cam.x + w / 2;
  const sy = wave.y - cam.y + h / 2;
  for (let i = 0; i < 3; i++) {
    const r = wave.r - i * 46;
    if (r <= 0) continue;
    const a = Math.max(0, 0.95 - (wave.r / wave.max) * 0.75) * (1 - i * 0.25);
    ctx.strokeStyle = `rgba(94,242,255,${a.toFixed(2)})`;
    ctx.lineWidth = 7 - i * 2;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, 6.283);
    ctx.stroke();
  }
  if (wave.r > wave.max + 160) state.scanWave = null;
}
