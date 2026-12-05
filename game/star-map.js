// The chart itself: 18 named worlds in three sectors, storm zones, and the
// drawing of stars, nebulae, planets and plotted routes. Farther sectors pay
// more samples and hide more pages, but their hazards bite harder.

export const PLANETS = [
  { id: 'dock',    name: 'EMBER DOCK',   x: -760,  y: -240,  r: 44, sector: 1, color: '#ffb347', color2: '#c25e1e', resource: 'FUEL',    glyph: '✚', samples: 0,  page: false, hazard: 0, depot: true,  ring: true },
  { id: 'vesper',  name: 'VESPER',       x: 430,   y: -70,   r: 52, sector: 1, color: '#ff7a59', color2: '#8f2d3f', resource: 'ORE',     glyph: '◆', samples: 5,  page: true,  hazard: 1, depot: false, bands: true },
  { id: 'ondine',  name: 'ONDINE',       x: -490,  y: -50,   r: 48, sector: 1, color: '#39c2d7', color2: '#14507a', resource: 'ICE',     glyph: '●', samples: 4,  page: false, hazard: 1, depot: false },
  { id: 'kestrel', name: 'KESTREL',      x: -120,  y: 215,   r: 46, sector: 1, color: '#9be15d', color2: '#2e6b34', resource: 'SPORES',  glyph: '▲', samples: 5,  page: true,  hazard: 2, depot: false },
  { id: 'brine',   name: 'BRINE',        x: -470,  y: 150,   r: 42, sector: 1, color: '#4f7cff', color2: '#1d2f7a', resource: 'SALT',    glyph: '●', samples: 4,  page: false, hazard: 1, depot: false, bands: true },
  { id: 'solace',  name: 'SOLACE',       x: 540,   y: 70,    r: 50, sector: 1, color: '#ffd166', color2: '#b06a1b', resource: 'GRAIN',   glyph: '★', samples: 6,  page: true,  hazard: 1, depot: false, ring: true },
  { id: 'marrow',  name: 'MARROW',       x: 1050,  y: -520,  r: 56, sector: 2, color: '#e05299', color2: '#6d1f52', resource: 'CRYSTAL', glyph: '◆', samples: 9,  page: true,  hazard: 3, depot: false },
  { id: 'cinder',  name: 'CINDER',       x: 920,   y: 680,   r: 48, sector: 2, color: '#ff5d3a', color2: '#571f16', resource: 'EMBER',   glyph: '▲', samples: 8,  page: false, hazard: 4, depot: false },
  { id: 'harbor',  name: 'PALE HARBOR',  x: -1080, y: -620,  r: 46, sector: 2, color: '#cfe8ff', color2: '#5b7fa6', resource: 'FUEL',    glyph: '✚', samples: 0,  page: false, hazard: 1, depot: true,  ring: true },
  { id: 'vow',     name: 'VOW',          x: -980,  y: 720,   r: 54, sector: 2, color: '#8b6ff0', color2: '#38256e', resource: 'RELIC',   glyph: '★', samples: 9,  page: true,  hazard: 3, depot: false, bands: true },
  { id: 'anthem',  name: 'ANTHEM',       x: 260,   y: -980,  r: 50, sector: 2, color: '#2ee6a8', color2: '#0f5f4c', resource: 'CHORAL',  glyph: '◆', samples: 8,  page: true,  hazard: 2, depot: false },
  { id: 'gloam',   name: 'GLOAM',        x: -240,  y: 1060,  r: 52, sector: 2, color: '#7a5cff', color2: '#241447', resource: 'SHADOW',  glyph: '●', samples: 10, page: true,  hazard: 4, depot: false },
  { id: 'saint',   name: 'SAINT EMBER',  x: 1680,  y: -1150, r: 62, sector: 3, color: '#ffb703', color2: '#8a3b12', resource: 'HALO',    glyph: '★', samples: 14, page: true,  hazard: 5, depot: false, ring: true },
  { id: 'widow',   name: 'WIDOW',        x: 1850,  y: 540,   r: 56, sector: 3, color: '#e8e3ff', color2: '#4a4470', resource: 'PEARL',   glyph: '●', samples: 13, page: true,  hazard: 5, depot: false },
  { id: 'carto',   name: 'CARTOGRAPHER', x: -1750, y: -1250, r: 58, sector: 3, color: '#00c2a8', color2: '#064e46', resource: 'ATLAS',   glyph: '◆', samples: 14, page: true,  hazard: 4, depot: false, bands: true },
  { id: 'bell',    name: 'NINTH BELL',   x: -1680, y: 1150,  r: 54, sector: 3, color: '#f4a261', color2: '#6e3418', resource: 'BRONZE',  glyph: '▲', samples: 12, page: true,  hazard: 5, depot: false },
  { id: 'ashfall', name: 'ASHFALL',      x: 540,   y: 1720,  r: 58, sector: 3, color: '#ef476f', color2: '#5c1030', resource: 'ASH',     glyph: '▲', samples: 13, page: false, hazard: 6, depot: false },
  { id: 'lantern', name: 'LAST LANTERN', x: -620,  y: -1820, r: 60, sector: 3, color: '#ffe45e', color2: '#9a6a00', resource: 'FLAME',   glyph: '★', samples: 15, page: true,  hazard: 6, depot: false, ring: true },
];

export const STORMS = [
  { x: 760, y: -360, r: 260, name: 'EMBER STORM' },
  { x: -820, y: 220, r: 240, name: 'GLASS STORM' },
  { x: 180, y: 880, r: 280, name: 'LOW STORM' },
  { x: 1450, y: 80, r: 320, name: 'WIDOW STORM' },
  { x: -1400, y: -300, r: 300, name: 'PALE STORM' },
];

export function planetById(id) { return PLANETS.find((p) => p.id === id); }

export function routeCost(from, to) {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  return { dist, fuel: Math.max(1, Math.round(dist / 30)), days: Math.max(1, Math.ceil(dist / 700)) };
}

// Deterministic starfield: same sky every voyage, three parallax depths.
const STARS = [];
let seed = 1338;
function rand() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
for (let i = 0; i < 520; i++) {
  STARS.push({ x: rand() * 5600 - 2800, y: rand() * 4600 - 2300, r: 0.8 + rand() * 1.9, depth: [0.25, 0.5, 0.85][i % 3], tw: rand() * 6.28 });
}

export function drawSky(ctx, cam, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#071026');
  g.addColorStop(0.55, '#050914');
  g.addColorStop(1, '#0a0d24');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const nebulae = [
    { x: 500, y: -500, r: 720, c: 'rgba(20,140,160,0.20)' },
    { x: -1100, y: 500, r: 820, c: 'rgba(150,60,180,0.16)' },
    { x: 1500, y: 900, r: 760, c: 'rgba(230,120,40,0.13)' },
    { x: -400, y: -1500, r: 700, c: 'rgba(40,90,220,0.16)' },
  ];
  for (const n of nebulae) {
    const sx = n.x - cam.x * 0.35 + w / 2;
    const sy = n.y - cam.y * 0.35 + h / 2;
    const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, n.r);
    rg.addColorStop(0, n.c);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(sx - n.r, sy - n.r, n.r * 2, n.r * 2);
  }
  for (const s of STARS) {
    const sx = s.x - cam.x * s.depth + w / 2;
    const sy = s.y - cam.y * s.depth + h / 2;
    if (sx < -4 || sx > w + 4 || sy < -4 || sy > h + 4) continue;
    const a = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.7 + s.tw));
    ctx.fillStyle = `rgba(235,242,255,${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, 6.283);
    ctx.fill();
  }
}

export function drawStorm(ctx, storm, cam, w, h, t, revealed) {
  const sx = storm.x - cam.x + w / 2;
  const sy = storm.y - cam.y + h / 2;
  if (sx < -storm.r || sx > w + storm.r || sy < -storm.r || sy > h + storm.r) return;
  const rg = ctx.createRadialGradient(sx, sy, storm.r * 0.1, sx, sy, storm.r);
  rg.addColorStop(0, 'rgba(255,90,60,0.20)');
  rg.addColorStop(0.75, 'rgba(255,60,90,0.10)');
  rg.addColorStop(1, 'rgba(255,60,90,0)');
  ctx.fillStyle = rg;
  ctx.beginPath(); ctx.arc(sx, sy, storm.r, 0, 6.283); ctx.fill();
  ctx.strokeStyle = 'rgba(255,120,90,0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 9]);
  ctx.lineDashOffset = -t * 22;
  ctx.beginPath(); ctx.arc(sx, sy, storm.r * 0.92, 0, 6.283); ctx.stroke();
  ctx.setLineDash([]);
  if (revealed && sx > 0 && sx < w && sy > 90 && sy < h) {
    const labelX = Math.max(100, Math.min(w - 100, sx));
    const topY = sy - storm.r * 0.92 - 16;
    const labelY = topY > 235 ? topY : sy + storm.r * 0.92 + 16;
    if (labelY < h - 70) labelPill(ctx, labelX, labelY, `⚠ ${storm.name}`, '#ffb59d', 15);
  }
}

export function labelPill(ctx, cx, cy, text, color, size) {
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  const tw = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(4,8,20,0.82)';
  roundRect(ctx, cx - tw / 2 - 10, cy - size * 0.78, tw + 20, size * 1.56, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,190,255,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
  return tw + 20;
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

export function drawPlanet(ctx, p, cam, w, h, state, t) {
  const sx = p.x - cam.x + w / 2;
  const sy = p.y - cam.y + h / 2;
  if (sx < -70 || sx > w + 70 || sy < 30 || sy > h + 70) return;
  const scanned = state.scanned.has(p.id);
  const landed = state.landed.has(p.id);
  const isTarget = state.targetId === p.id;

  // Atmosphere glow.
  const glow = ctx.createRadialGradient(sx, sy, p.r * 0.6, sx, sy, p.r * 1.75);
  glow.addColorStop(0, hexA(p.color, 0.34));
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(sx, sy, p.r * 1.75, 0, 6.283); ctx.fill();

  if (p.ring) {
    ctx.strokeStyle = hexA(p.color, 0.75);
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(sx, sy, p.r * 1.55, p.r * 0.42, -0.32, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();
  }

  // Lit sphere with terminator shading.
  const body = ctx.createRadialGradient(sx - p.r * 0.45, sy - p.r * 0.45, p.r * 0.15, sx, sy, p.r * 1.12);
  body.addColorStop(0, lighten(p.color));
  body.addColorStop(0.55, p.color);
  body.addColorStop(1, p.color2);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(sx, sy, p.r, 0, 6.283); ctx.fill();

  ctx.save();
  ctx.beginPath(); ctx.arc(sx, sy, p.r, 0, 6.283); ctx.clip();
  if (p.bands) {
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    for (let i = -2; i <= 2; i++) ctx.fillRect(sx - p.r, sy + i * p.r * 0.34 - 5, p.r * 2, 10);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    const craters = [[-0.35, -0.2, 0.2], [0.3, 0.28, 0.26], [0.08, -0.48, 0.15], [-0.5, 0.42, 0.16]];
    for (const [cx, cy, cr] of craters) {
      ctx.beginPath(); ctx.arc(sx + cx * p.r, sy + cy * p.r, cr * p.r, 0, 6.283); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.ellipse(sx - p.r * 0.3, sy - p.r * 0.55, p.r * 0.5, p.r * 0.2, -0.5, 0, 6.283); ctx.fill();
  }
  const shade = ctx.createLinearGradient(sx - p.r, sy, sx + p.r, sy);
  shade.addColorStop(0.55, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(2,4,16,0.55)');
  ctx.fillStyle = shade;
  ctx.fillRect(sx - p.r, sy - p.r, p.r * 2, p.r * 2);
  ctx.restore();

  if (p.ring) {
    ctx.strokeStyle = hexA(p.color, 0.9);
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(sx, sy, p.r * 1.55, p.r * 0.42, -0.32, Math.PI * 0.02, Math.PI * 0.92);
    ctx.stroke();
  }

  if (isTarget) {
    ctx.strokeStyle = '#5ef2ff';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -t * 30;
    ctx.beginPath(); ctx.arc(sx, sy, p.r + 16, 0, 6.283); ctx.stroke();
    ctx.setLineDash([]);
  }

  // Resource badge on the planet's shoulder.
  const bx = sx + p.r * 0.78;
  const by = sy - p.r * 0.78;
  ctx.fillStyle = '#0a1226';
  ctx.beginPath(); ctx.arc(bx, by, 17, 0, 6.283); ctx.fill();
  ctx.strokeStyle = p.depot ? '#7dffb0' : '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = p.depot ? '#7dffb0' : '#ffd166';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(p.glyph, bx, by + 1);

  // Name + cost label under the planet, big enough to read as a thumbnail.
  const cost = routeCost(state.ship, p);
  const pageMark = scanned && p.page && !state.pagesTaken.has(p.id) ? ' ★' : '';
  const doneMark = landed ? ' ✓' : '';
  const sub = p.depot
    ? 'DEPOT · REFUEL [R]'
    : `${p.glyph} ${p.resource} ${p.samples} · ${cost.fuel} FUEL`;
  const labelX = Math.max(92, Math.min(w - 92, sx));
  labelPill(ctx, labelX, sy + p.r + 24, p.name + pageMark + doneMark, '#ffffff', 19);
  labelPill(ctx, labelX, sy + p.r + 54, sub, scanned ? '#9fe8ff' : '#c8d4f2', 14);
}

export function drawRoute(ctx, from, to, cam, w, h, t, label) {
  const ax = from.x - cam.x + w / 2;
  const ay = from.y - cam.y + h / 2;
  const bx = to.x - cam.x + w / 2;
  const by = to.y - cam.y + h / 2;
  ctx.strokeStyle = 'rgba(94,242,255,0.9)';
  ctx.lineWidth = 4;
  ctx.setLineDash([16, 12]);
  ctx.lineDashOffset = -t * 46;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#5ef2ff';
  ctx.beginPath(); ctx.arc(bx, by, 7, 0, 6.283); ctx.fill();
  if (label) labelPill(ctx, (ax + bx) / 2, (ay + by) / 2 - 22, label, '#bffbff', 16);
}

function hexA(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function lighten(hex) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.min(255, Math.round(c + (255 - c) * 0.55));
  return `rgb(${mix((n >> 16) & 255)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}
