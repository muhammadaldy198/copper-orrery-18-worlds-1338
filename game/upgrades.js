// Upgrades bought with samples: a faster engine, a bigger tank, a longer
// scan. Each one changes which routes are worth plotting.
import { roundRect } from './star-map.js';
import { logFind, announce } from './discoveries.js';
import { upgradeChime, warningBuzz } from './audio.js';

export const UPGRADE_DEFS = [
  { key: 'engine', name: 'ENGINE', base: 4, blurb: 'faster thrust, shorter crossings' },
  { key: 'tank', name: 'FUEL TANK', base: 5, blurb: '+30 fuel capacity, filled on install' },
  { key: 'scanner', name: 'SCANNER', base: 4, blurb: 'scan reaches one world farther' },
];

export function upgradeCost(state, def) {
  return def.base + state.upgrades[def.key] * 3;
}

export function buyUpgrade(state, index) {
  const def = UPGRADE_DEFS[index];
  if (!def) return;
  const cost = upgradeCost(state, def);
  if (state.samples < cost) {
    warningBuzz();
    announce(state, `NEED ${cost} SAMPLES`, `${def.name} upgrade is out of reach`);
    return;
  }
  state.samples -= cost;
  state.upgrades[def.key] += 1;
  if (def.key === 'tank') {
    state.fuelMax += 30;
    state.fuel = state.fuelMax;
  }
  upgradeChime();
  logFind(state, `UPGRADE ${def.name} to level ${state.upgrades[def.key]} for ${cost} samples`);
  announce(state, `${def.name} LEVEL ${state.upgrades[def.key]}`, def.blurb);
}

export function drawUpgradePanel(ctx, state, w, h) {
  const pw = 620;
  const ph = 330;
  const px = (w - pw) / 2;
  const py = (h - ph) / 2;
  ctx.fillStyle = 'rgba(3,6,16,0.55)';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(8,14,34,0.96)';
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(170,200,255,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText('SHIP UPGRADES', px + 32, py + 56);
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`◆ ${state.samples} samples to spend`, px + 32, py + 88);
  UPGRADE_DEFS.forEach((def, i) => {
    const ry = py + 118 + i * 66;
    const cost = upgradeCost(state, def);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, px + 32, ry, pw - 64, 56, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillText(`[${i + 1}] ${def.name}  Lv ${state.upgrades[def.key]}`, px + 52, ry + 26);
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillStyle = '#b9c8ea';
    ctx.fillText(def.blurb, px + 52, ry + 48);
    ctx.textAlign = 'right';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillStyle = state.samples >= cost ? '#7dffb0' : '#ff9d8a';
    ctx.fillText(`${cost} ◆`, px + pw - 52, ry + 36);
    ctx.textAlign = 'left';
  });
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillStyle = '#9fe8ff';
  ctx.fillText('[U] or [ESC] close', px + 32, py + ph - 22);
}
