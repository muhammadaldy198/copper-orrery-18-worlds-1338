// Landing: the rover goes down, samples come up, and rough ground costs hull.
// The surface panel is drawn big so the place reads as a place, not a menu.
import { roundRect } from './star-map.js';
import { claimPage, logFind, announce } from './discoveries.js';
import { landingThud, warningBuzz } from './audio.js';

export function beginLanding(state, planet) {
  state.mode = 'landing';
  state.landedPlanet = planet;
  state.daysLeft -= 1;
  state.ship.vx = 0;
  state.ship.vy = 0;
  landingThud();
  if (!state.landed.has(planet.id)) {
    state.landed.add(planet.id);
    logFind(state, `LANDED on ${planet.name} — rover down, ${planet.resource} field ahead`);
  }
  claimPage(state, planet);
}

export function collectSample(state) {
  const planet = state.landedPlanet;
  if (!planet) return;
  const left = state.samplesLeft[planet.id] ?? planet.samples;
  if (left <= 0) {
    announce(state, 'FIELD PICKED CLEAN', `${planet.name} has no samples left`);
    return;
  }
  const take = Math.min(left, 3);
  state.samplesLeft[planet.id] = left - take;
  state.samples += take;
  const damage = planet.hazard >= 3 ? planet.hazard * 2 : planet.hazard;
  if (damage > 0) {
    state.hull = Math.max(0, state.hull - damage);
    warningBuzz();
    logFind(state, `ROVER +${take} ${planet.resource} on ${planet.name}, hull −${damage} in rough ground`);
  } else {
    logFind(state, `ROVER +${take} ${planet.resource} samples on ${planet.name}`);
  }
  announce(state, `+${take} ${planet.resource} SAMPLES`, `${left - take} left in the field · hull ${state.hull}`);
}

export function repairHull(state) {
  if (state.samples < 3) {
    announce(state, 'NEED 3 SAMPLES', 'the rover cannot weld with good intentions');
    return;
  }
  state.samples -= 3;
  state.hull = Math.min(100, state.hull + 18);
  logFind(state, `REPAIR: hull patched to ${state.hull} for 3 samples`);
  announce(state, `HULL ${state.hull}`, 'patched with rover-welded plate');
}

export function drawLandingPanel(ctx, state, w, h, t) {
  const planet = state.landedPlanet;
  if (!planet) return;
  const pw = Math.min(760, w - 80);
  const ph = 470;
  const px = (w - pw) / 2;
  const py = 118;
  ctx.fillStyle = 'rgba(3,6,16,0.55)';
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, py, 0, py + ph);
  sky.addColorStop(0, planet.color2);
  sky.addColorStop(0.55, planet.color);
  sky.addColorStop(1, '#1a1024');
  ctx.fillStyle = sky;
  ctx.fillRect(px, py, pw, ph);
  // Low sun and a sister moon.
  ctx.fillStyle = 'rgba(255,244,214,0.95)';
  ctx.beginPath(); ctx.arc(px + pw - 130, py + 92, 40, 0, 6.283); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.arc(px + 110, py + 70, 22, 0, 6.283); ctx.fill();
  // Mountain ridges, far then near.
  ridge(ctx, px, py + 300, pw, 90, 'rgba(20,16,44,0.55)', 7);
  ridge(ctx, px, py + 360, pw, 110, 'rgba(12,10,30,0.85)', 11);
  // Ground.
  ctx.fillStyle = '#17102a';
  ctx.fillRect(px, py + ph - 92, pw, 92);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (let i = 0; i < 26; i++) {
    const gx = px + ((i * 173) % pw);
    ctx.fillRect(gx, py + ph - 80 + ((i * 37) % 60), 26, 3);
  }
  drawRover(ctx, px + pw * 0.42, py + ph - 92, t);
  drawCrystals(ctx, px + pw * 0.68, py + ph - 92, planet);
  drawCrystals(ctx, px + pw * 0.20, py + ph - 92, planet);
  ctx.restore();
  ctx.strokeStyle = 'rgba(170,200,255,0.6)';
  ctx.lineWidth = 2;
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText(`LANDED — ${planet.name}`, px + 30, py + 58);
  const left = state.samplesLeft[planet.id] ?? planet.samples;
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b8';
  const hazardWord = ['calm ground', 'low hazard', 'rough ground', 'dangerous', 'severe hazard', 'brutal ground', 'lethal ground'][planet.hazard];
  ctx.fillText(`${planet.resource} field · ${left} samples left · ${hazardWord} · sector ${planet.sector}`, px + 30, py + 92);

  const buttons = [
    '[1] COLLECT SAMPLES',
    '[2] REPAIR HULL −3◆',
    '[ESC] LAUNCH',
  ];
  buttons.forEach((label, i) => {
    const bx = px + 30 + i * 238;
    const by = py + ph - 56;
    ctx.fillStyle = i === 0 ? '#ffd166' : 'rgba(8,14,32,0.88)';
    roundRect(ctx, bx, by, 224, 42, 10);
    ctx.fill();
    ctx.fillStyle = i === 0 ? '#241703' : '#eaf1ff';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, bx + 112, by + 28);
  });
}

function ridge(ctx, x, baseY, w, height, color, peaks) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  for (let i = 0; i <= peaks; i++) {
    const px = x + (w / peaks) * i;
    const py = baseY - ((i * 53) % height) - 24;
    ctx.lineTo(px, py);
  }
  ctx.lineTo(x + w, baseY);
  ctx.closePath();
  ctx.fill();
}

function drawRover(ctx, x, groundY, t) {
  const bob = Math.sin(t * 2.2) * 2;
  ctx.save();
  ctx.translate(x, groundY + bob);
  // Mast camera and dish.
  ctx.strokeStyle = '#dbe7ff';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(-6, -96); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-22, -112, 34, 20);
  ctx.fillStyle = '#123a5e';
  ctx.fillRect(2, -106, 8, 8);
  ctx.strokeStyle = '#9fe8ff';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(38, -88, 20, -2.4, -0.4); ctx.stroke();
  // Body.
  const body = ctx.createLinearGradient(0, -64, 0, -18);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(1, '#9db8e8');
  ctx.fillStyle = body;
  roundRect(ctx, -62, -62, 124, 44, 10);
  ctx.fill();
  ctx.strokeStyle = '#20365e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ff8c42';
  ctx.fillRect(-62, -40, 124, 10);
  ctx.fillStyle = '#123a5e';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROVER-1', 0, -44);
  // Sample arm reaching for the crystals.
  ctx.strokeStyle = '#dbe7ff';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(52, -30);
  ctx.lineTo(96, -14 + Math.sin(t * 1.7) * 5);
  ctx.lineTo(124, -4);
  ctx.stroke();
  // Six wheels.
  for (const wx of [-46, 0, 46]) {
    ctx.fillStyle = '#10182e';
    ctx.beginPath(); ctx.arc(wx, -12, 17, 0, 6.283); ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(wx, -12, 5, 0, 6.283); ctx.fill();
  }
  ctx.restore();
}

function drawCrystals(ctx, x, groundY, planet) {
  const shards = [[0, 64, 16], [-26, 42, 12], [28, 48, 13], [8, 30, 10]];
  for (const [dx, height, half] of shards) {
    const grad = ctx.createLinearGradient(x + dx, groundY - height, x + dx, groundY);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.4, planet.color);
    grad.addColorStop(1, planet.color2);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x + dx - half, groundY);
    ctx.lineTo(x + dx, groundY - height);
    ctx.lineTo(x + dx + half, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
