// Copper Orrery — 18 worlds, 40 days, 12 pages. Fly the chart, scan before
// you land, and spend fuel and days like they matter, because both run out.
import { PLANETS, STORMS, planetById, routeCost, drawSky, drawStorm, drawPlanet, drawRoute } from './star-map.js';
import { makeShip, steerShip, autopilotStep, drawShip } from './flight.js';
import { fireScan, drawScanWave } from './scan.js';
import { beginLanding, collectSample, repairHull, drawLandingPanel } from './landing.js';
import { drawUpgradePanel, buyUpgrade } from './upgrades.js';
import { logFind, announce } from './discoveries.js';
import { drawTopBar, drawObjective, drawDiscoveryLog, drawMinimap, drawControlsHint, drawBanner, drawScanCard, drawRouteCard, drawEndScreen } from './hud.js';
import { wakeAudio, thrustTick, warningBuzz } from './audio.js';
import { saveVoyage, loadVoyage } from './save.js';

const canvas = document.getElementById('chart');
const ctx = canvas.getContext('2d');
let W = 1280;
let H = 800;

function resizeCanvas() {
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W;
  canvas.height = H;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function freshVoyage() {
  return {
    mode: 'flying',
    ship: makeShip(-640, -140),
    cam: { x: -640, y: -140 },
    fuel: 100, fuelMax: 100, hull: 100, daysLeft: 40,
    samples: 0, pages: 0,
    upgrades: { engine: 0, tank: 0, scanner: 0 },
    scanned: new Set(), landed: new Set(), pagesTaken: new Set(),
    samplesLeft: {}, log: [], targetId: null, waypoint: null,
    autopilot: false, scanWave: null, scanCard: null, banner: null,
    landedPlanet: null, stormsRevealed: false, routeCard: null,
    objectiveHint: 'Scan [E], then land [L] where a page sings',
    dayTimer: 0, endReason: '', scene: null, thrustSoundAt: 0,
  };
}

let state = freshVoyage();
logFind(state, 'Left EMBER DOCK with a torn chart and 40 days');
logFind(state, '12 pages are scattered across 18 worlds');
logFind(state, 'Farther sectors pay more — and bite harder');

const input = { left: false, right: false, up: false, down: false, boost: false };
const KEYMAP = {
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
  ShiftLeft: 'boost', ShiftRight: 'boost',
};

window.addEventListener('keydown', (event) => {
  wakeAudio();
  if (KEYMAP[event.code]) { input[KEYMAP[event.code]] = true; event.preventDefault(); }
  if (event.repeat) return;
  handleActionKey(event.code);
});
window.addEventListener('keyup', (event) => {
  if (KEYMAP[event.code]) input[KEYMAP[event.code]] = false;
});

function nearestPlanet(maxDist) {
  let best = null;
  let bestDist = maxDist;
  for (const p of PLANETS) {
    const d = Math.hypot(p.x - state.ship.x, p.y - state.ship.y);
    if (d < bestDist) { best = p; bestDist = d; }
  }
  return best;
}

function handleActionKey(code) {
  if (state.mode === 'won' || state.mode === 'lost') {
    if (code === 'Enter') restartVoyage();
    return;
  }
  if (state.mode === 'landing') {
    if (code === 'Digit1') collectSample(state);
    if (code === 'Digit2') repairHull(state);
    if (code === 'Escape' || code === 'Enter' || code === 'KeyL') {
      state.mode = 'flying';
      logFind(state, `Launched from ${state.landedPlanet.name} — ${state.daysLeft} days left`);
      state.landedPlanet = null;
    }
    checkEndConditions();
    return;
  }
  if (state.mode === 'upgrades') {
    if (code === 'Digit1') buyUpgrade(state, 0);
    if (code === 'Digit2') buyUpgrade(state, 1);
    if (code === 'Digit3') buyUpgrade(state, 2);
    if (code === 'KeyU' || code === 'Escape') state.mode = 'flying';
    return;
  }
  if (code === 'KeyE') {
    const found = fireScan(state);
    if (found === null) { warningBuzz(); announce(state, 'NO FUEL TO SCAN', 'a scan pulse costs 2 fuel'); }
  }
  if (code === 'KeyL' || code === 'Enter') {
    const planet = nearestPlanet(190);
    if (planet && !planet.depot) beginLanding(state, planet);
    else if (planet && planet.depot) refuelAtDepot(planet);
    else announce(state, 'NOTHING TO LAND ON', 'fly closer to a world, then press L');
  }
  if (code === 'KeyR') {
    const planet = nearestPlanet(220);
    if (planet && planet.depot) refuelAtDepot(planet);
    else announce(state, 'NO DEPOT IN RANGE', 'EMBER DOCK and PALE HARBOR sell fuel');
  }
  if (code === 'KeyU') state.mode = 'upgrades';
  if (code === 'KeyV') {
    if (saveVoyage(state)) { logFind(state, 'Voyage saved in the ship log'); announce(state, 'VOYAGE SAVED', 'press C on a fresh start to continue'); }
  }
  if (code === 'KeyC') continueSavedVoyage();
  checkEndConditions();
}

function refuelAtDepot(depot) {
  if (state.fuel >= state.fuelMax - 1) { announce(state, 'TANK ALREADY FULL', depot.name); return; }
  if (state.samples < 2) { warningBuzz(); announce(state, 'FUEL COSTS 2 SAMPLES', 'land somewhere and collect first'); return; }
  state.samples -= 2;
  state.fuel = state.fuelMax;
  logFind(state, `REFUEL at ${depot.name}: tank full for 2 samples`);
  announce(state, '⛽ TANK FULL', `${depot.name} wishes you clear skies`);
}

function continueSavedVoyage() {
  const saved = loadVoyage();
  if (!saved) { announce(state, 'NO SAVED VOYAGE', 'press S during a voyage to save it'); return; }
  state.fuel = saved.fuel; state.hull = saved.hull; state.daysLeft = saved.daysLeft;
  state.samples = saved.samples; state.pages = saved.pages;
  state.ship.x = saved.ship.x; state.ship.y = saved.ship.y;
  state.upgrades = saved.upgrades;
  state.scanned = new Set(saved.scanned);
  state.landed = new Set(saved.landed);
  state.pagesTaken = new Set(saved.pagesTaken);
  state.log = saved.log;
  announce(state, 'VOYAGE CONTINUED', `day ${41 - state.daysLeft} of 40`);
}

function restartVoyage() {
  state = freshVoyage();
  logFind(state, 'A fresh chart, a full tank, 40 days');
}

function checkEndConditions() {
  if (state.mode === 'won' || state.mode === 'lost') return;
  if (state.pages >= 12) {
    state.mode = 'won';
    state.endReason = 'All 12 pages recovered — the chart is whole again.';
  } else if (state.hull <= 0) {
    state.mode = 'lost';
    state.endReason = 'The hull gave out among the worlds.';
  } else if (state.daysLeft <= 0) {
    state.mode = 'lost';
    state.endReason = 'Day 40 ended with pages still missing.';
  } else if (state.fuel <= 0 && state.mode === 'flying') {
    state.mode = 'lost';
    state.endReason = 'Out of fuel, drifting between worlds.';
  }
}

canvas.addEventListener('click', (event) => {
  wakeAudio();
  if (state.mode !== 'flying') return;
  const worldX = event.clientX - W / 2 + state.cam.x;
  const worldY = event.clientY - H / 2 + state.cam.y;
  let clicked = null;
  for (const p of PLANETS) {
    if (Math.hypot(p.x - worldX, p.y - worldY) < p.r + 34) clicked = p;
  }
  if (clicked) {
    state.targetId = clicked.id;
    state.waypoint = null;
    state.autopilot = true;
    const cost = routeCost(state.ship, clicked);
    state.routeCard = [
      `${clicked.name} — ${cost.fuel} fuel · ${cost.days} day${cost.days > 1 ? 's' : ''}`,
      clicked.depot ? 'depot: refuel for 2 samples' : `${clicked.samples} ${clicked.resource} · hazard ${clicked.hazard}/6`,
      cost.fuel > state.fuel ? '⚠ not enough fuel — detour to a depot' : 'tank covers this leg',
    ];
    logFind(state, `COURSE plotted to ${clicked.name}: ${cost.fuel} fuel, ${cost.days} days`);
  } else {
    state.targetId = null;
    state.waypoint = { x: worldX, y: worldY };
    state.autopilot = true;
    state.routeCard = null;
  }
});

function updateVoyage(dt) {
  if (state.mode !== 'flying') return;
  const manual = input.left || input.right || input.up || input.down;
  if (manual) state.autopilot = false;
  let burning = false;
  if (state.autopilot) {
    const target = state.targetId ? planetById(state.targetId) : state.waypoint;
    if (target) burning = autopilotStep(state.ship, target, dt, state.upgrades.engine);
    if (!burning) {
      state.autopilot = false;
      state.ship.thrusting = false;
      const arrived = state.targetId ? planetById(state.targetId) : null;
      if (arrived) announce(state, `ARRIVED — ${arrived.name}`, arrived.depot ? 'press R to refuel' : 'press E to scan, L to land');
    }
  } else {
    burning = steerShip(state.ship, input, dt, state.upgrades.engine);
  }
  if (burning && state.fuel > 0) {
    state.fuel = Math.max(0, state.fuel - dt * (state.ship.boosting ? 4.2 : 1.5));
    if (performance.now() - state.thrustSoundAt > 260) {
      thrustTick();
      state.thrustSoundAt = performance.now();
    }
  }
  if (state.fuel <= 0) state.ship.thrusting = false;

  // Storms chew hull and fuel; a scan reveals them before they bite.
  for (const storm of STORMS) {
    const d = Math.hypot(storm.x - state.ship.x, storm.y - state.ship.y);
    if (d < storm.r) {
      state.hull = Math.max(0, state.hull - dt * 2.4);
      state.fuel = Math.max(0, state.fuel - dt * 1.1);
      state.stormsRevealed = true;
    }
  }

  // One day passes every 20 seconds of flight; landing also costs a day.
  state.dayTimer += dt;
  if (state.dayTimer >= 20) {
    state.dayTimer = 0;
    state.daysLeft -= 1;
    logFind(state, `Day ${41 - state.daysLeft} begins — ${state.pages}/12 pages aboard`);
  }

  const near = nearestPlanet(210);
  state.objectiveHint = near
    ? (near.depot ? `${near.name}: press R to refuel` : `${near.name} in range — E scan · L land`)
    : 'Scan [E], then land [L] where a page sings';

  state.cam.x += (state.ship.x - state.cam.x) * Math.min(1, dt * 3.2);
  state.cam.y += (state.ship.y - state.cam.y) * Math.min(1, dt * 3.2);
  checkEndConditions();
}

function drawWorld(t, dt) {
  drawSky(ctx, state.cam, W, H, t);
  for (const storm of STORMS) drawStorm(ctx, storm, state.cam, W, H, t, state.stormsRevealed);
  const target = state.targetId ? planetById(state.targetId) : state.waypoint;
  if (target && state.mode === 'flying') {
    const cost = routeCost(state.ship, target);
    const name = target.name ? `${target.name} · ` : '';
    drawRoute(ctx, state.ship, target, state.cam, W, H, t, `➤ ${name}${cost.fuel} FUEL · ${cost.days} DAY${cost.days > 1 ? 'S' : ''}`);
  }
  for (const planet of PLANETS) drawPlanet(ctx, planet, state.cam, W, H, state, t);
  drawScanWave(ctx, state, state.cam, W, H, dt);
  drawShip(ctx, state.ship, state.cam, W, H, t);
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;
  if (!state.scene) updateVoyage(dt);
  else updateSceneMotion(dt);
  drawWorld(t, dt);
  if (state.mode === 'landing') drawLandingPanel(ctx, state, W, H, t);
  if (state.mode === 'upgrades') drawUpgradePanel(ctx, state, W, H);
  drawTopBar(ctx, state, W);
  if (state.mode === 'flying') {
    drawObjective(ctx, state);
    drawMinimap(ctx, state, W);
    drawRouteCard(ctx, state);
    drawScanCard(ctx, state, W);
  }
  drawDiscoveryLog(ctx, state, W, H);
  drawControlsHint(ctx, H);
  drawBanner(ctx, state, W);
  if (state.mode === 'won' || state.mode === 'lost') drawEndScreen(ctx, state, W, H);
  requestAnimationFrame(frame);
}

// Deterministic showcase scenes (?scene=cover|scan|landing|route): the real
// game state, posed mid-voyage so a screenshot shows the game being played.
function poseScene(name) {
  state = freshVoyage();
  state.scene = name;
  state.fuel = 68; state.hull = 82; state.daysLeft = 23;
  state.samples = 14; state.pages = 5;
  state.pagesTaken = new Set(['kestrel', 'solace', 'anthem', 'vow', 'marrow']);
  state.scanned = new Set(['vesper', 'ondine', 'kestrel', 'brine', 'solace', 'marrow', 'anthem']);
  state.landed = new Set(['kestrel', 'solace', 'ondine']);
  state.stormsRevealed = true;
  state.log = [
    { day: 9, text: '★ PAGE 3/12 recovered on SOLACE' },
    { day: 12, text: 'SCAN MARROW: 9 CRYSTAL · PAGE SIGNAL ★' },
    { day: 14, text: 'ROVER +6 SPORES on KESTREL, hull −4' },
    { day: 15, text: 'REFUEL at EMBER DOCK: tank full' },
    { day: 17, text: '★ PAGE 5/12 recovered on MARROW' },
    { day: 18, text: 'COURSE plotted to VESPER: 15 fuel, 1 day' },
  ];
  if (name === 'cover') {
    placeShip(0, 0, -0.16);
    state.targetId = 'vesper';
    state.objectiveHint = 'VESPER sings with a page — land [L]';
  } else if (name === 'scan') {
    placeShip(0, -10, -0.1);
    state.targetId = 'vesper';
    state.scanWave = { x: state.ship.x, y: state.ship.y, r: 430, max: 900 };
    state.scanCard = { planet: planetById('vesper'), until: performance.now() + 600000 };
    state.objectiveHint = 'Scan found a page on VESPER — go land';
  } else if (name === 'landing') {
    const marrow = planetById('marrow');
    placeShip(marrow.x - 130, marrow.y + 90, -0.7);
    state.cam = { x: marrow.x - 130, y: marrow.y + 90 };
    state.mode = 'landing';
    state.landedPlanet = marrow;
    state.landed.add('marrow');
    state.samplesLeft.marrow = 6;
    state.pages = 6;
    state.log.push({ day: 18, text: 'LANDED on MARROW — CRYSTAL field ahead' });
    state.log.push({ day: 18, text: '★ PAGE 6/12 recovered on MARROW' });
    state.objectiveHint = 'Collect crystals, watch the rough ground';
  } else if (name === 'route') {
    placeShip(-272, 190, -0.2);
    state.targetId = 'solace';
    state.routeCard = [
      'SOLACE → MARROW: 38 fuel · 3 days',
      'storm detour adds 6 fuel, saves 12 hull',
      'tank 68 covers it — no depot needed',
    ];
    state.objectiveHint = 'Farther worlds pay more — plot carefully';
  }
}

function placeShip(x, y, angle) {
  state.ship = makeShip(x, y);
  state.ship.angle = angle;
  state.ship.thrusting = true;
  state.ship.vx = Math.cos(angle) * 180;
  state.ship.vy = Math.sin(angle) * 180;
  for (let i = 1; i <= 26; i++) {
    state.ship.trail.push({
      x: x - Math.cos(angle) * i * 13,
      y: y - Math.sin(angle) * i * 13 + Math.sin(i * 0.55) * 7,
      life: 1 - i / 34,
    });
  }
  state.cam = { x, y };
}

function updateSceneMotion(dt) {
  // Keep the flame and trail alive without drifting out of the posed frame.
  const ship = state.ship;
  ship.trail.push({ x: ship.x, y: ship.y, life: 1 });
  if (ship.trail.length > 60) ship.trail.shift();
  for (const p of ship.trail) p.life -= dt * 0.5;
  ship.trail = ship.trail.filter((p) => p.life > 0);
  if (state.scanWave) state.scanWave.r = 430 + Math.sin(performance.now() / 700) * 26;
}

const sceneParam = new URLSearchParams(location.search).get('scene');
if (sceneParam) poseScene(sceneParam);
requestAnimationFrame(frame);
