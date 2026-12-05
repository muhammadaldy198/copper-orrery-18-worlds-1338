// Flight model and the ship herself: thrust, drift, boost, autopilot steering,
// and a big readable silhouette with a live flame and a fading drift trail.

export function makeShip(x, y) {
  return { x, y, vx: 0, vy: 0, angle: -0.6, thrusting: false, boosting: false, trail: [] };
}

export function steerShip(ship, input, dt, engineLevel) {
  const accel = 300 + engineLevel * 70;
  let ax = 0;
  let ay = 0;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  ship.thrusting = ax !== 0 || ay !== 0;
  ship.boosting = ship.thrusting && input.boost;
  if (ship.thrusting) {
    const len = Math.hypot(ax, ay);
    const power = accel * (ship.boosting ? 1.9 : 1);
    ship.vx += (ax / len) * power * dt;
    ship.vy += (ay / len) * power * dt;
    ship.angle = Math.atan2(ay, ax);
  }
  // Gentle drag: the ship drifts a long way, but never forever.
  const drag = Math.exp(-0.32 * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(-2700, Math.min(2700, ship.x));
  ship.y = Math.max(-2500, Math.min(2500, ship.y));
  ship.trail.push({ x: ship.x, y: ship.y, life: 1 });
  if (ship.trail.length > 90) ship.trail.shift();
  for (const p of ship.trail) p.life -= dt * 0.55;
  ship.trail = ship.trail.filter((p) => p.life > 0);
  return ship.thrusting;
}

export function autopilotStep(ship, target, dt, engineLevel) {
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 70) return false;
  const desired = Math.min(330 + engineLevel * 40, dist * 0.9);
  const dvx = (dx / dist) * desired - ship.vx;
  const dvy = (dy / dist) * desired - ship.vy;
  const accel = 260 + engineLevel * 60;
  const dv = Math.hypot(dvx, dvy) || 1;
  const step = Math.min(accel * dt, dv);
  ship.vx += (dvx / dv) * step;
  ship.vy += (dvy / dv) * step;
  ship.angle = Math.atan2(ship.vy, ship.vx);
  ship.thrusting = true;
  ship.boosting = false;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.trail.push({ x: ship.x, y: ship.y, life: 1 });
  if (ship.trail.length > 90) ship.trail.shift();
  for (const p of ship.trail) p.life -= dt * 0.55;
  ship.trail = ship.trail.filter((p) => p.life > 0);
  return true;
}

export function drawShip(ctx, ship, cam, w, h, t) {
  const sx = ship.x - cam.x + w / 2;
  const sy = ship.y - cam.y + h / 2;

  // Drift trail: where the ship has been, fading behind her.
  for (let i = 0; i < ship.trail.length; i++) {
    const p = ship.trail[i];
    const px = p.x - cam.x + w / 2;
    const py = p.y - cam.y + h / 2;
    ctx.fillStyle = `rgba(94,242,255,${(p.life * 0.30).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, 2 + p.life * 5, 0, 6.283);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ship.angle);

  if (ship.thrusting) {
    const flicker = 0.9 + 0.22 * Math.sin(t * 34);
    const flameLen = (ship.boosting ? 96 : 72) * flicker;
    const flame = ctx.createLinearGradient(-26, 0, -26 - flameLen, 0);
    flame.addColorStop(0, '#ffffff');
    flame.addColorStop(0.3, '#ffd166');
    flame.addColorStop(0.7, '#ff7a3a');
    flame.addColorStop(1, 'rgba(255,60,30,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-24, -17);
    ctx.lineTo(-26 - flameLen, 0);
    ctx.lineTo(-24, 17);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,150,60,0.35)';
    ctx.beginPath();
    ctx.ellipse(-34 - flameLen * 0.4, 0, flameLen * 0.55, 15, 0, 0, 6.283);
    ctx.fill();
  }

  // Hull: a fat white dart with orange fins, readable at thumbnail size.
  ctx.fillStyle = '#ff8c42';
  ctx.beginPath();
  ctx.moveTo(-14, -8); ctx.lineTo(-34, -30); ctx.lineTo(-30, -6); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, 8); ctx.lineTo(-34, 30); ctx.lineTo(-30, 6); ctx.closePath(); ctx.fill();
  const hull = ctx.createLinearGradient(0, -20, 0, 20);
  hull.addColorStop(0, '#ffffff');
  hull.addColorStop(0.55, '#dbe7ff');
  hull.addColorStop(1, '#8fb0e8');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(44, 0);
  ctx.quadraticCurveTo(18, -20, -16, -16);
  ctx.lineTo(-28, -8);
  ctx.lineTo(-28, 8);
  ctx.lineTo(-16, 16);
  ctx.quadraticCurveTo(18, 20, 44, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#20365e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ff8c42';
  ctx.fillRect(-28, -8, 10, 16);
  // Canopy.
  ctx.fillStyle = '#123a5e';
  ctx.beginPath();
  ctx.ellipse(14, 0, 15, 9, 0, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = '#9fe8ff';
  ctx.beginPath();
  ctx.ellipse(18, -3, 7, 4, -0.4, 0, 6.283);
  ctx.fill();
  ctx.restore();

  // Name tag so the eye finds the ship instantly.
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(4,8,20,0.75)';
  const label = '◆ YOUR SHIP';
  const tw = ctx.measureText(label).width;
  ctx.fillRect(sx - tw / 2 - 8, sy + 40, tw + 16, 24);
  ctx.fillStyle = '#bffbff';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, sx, sy + 53);
}
