// The discovery log: every find is written down with its day, and a found
// page changes what the captain does next.
import { discoveryChord } from './audio.js';

export function logFind(state, text) {
  const day = 41 - state.daysLeft;
  state.log.push({ day, text });
  if (state.log.length > 30) state.log.shift();
}

export function voyageSummary(state) {
  const day = 41 - state.daysLeft;
  return `Day ${day}: ${state.pages}/12 pages, ${state.samples} samples, fuel ${Math.ceil(state.fuel)}`;
}

export function announce(state, title, sub) {
  state.banner = { title, sub, until: performance.now() + 4200 };
}

export function claimPage(state, planet) {
  if (!planet.page || state.pagesTaken.has(planet.id)) return false;
  state.pagesTaken.add(planet.id);
  state.pages += 1;
  logFind(state, `★ PAGE ${state.pages}/12 recovered on ${planet.name}`);
  announce(state, `★ PAGE ${state.pages} OF 12`, `${planet.name} gave up its chart page`);
  discoveryChord();
  return true;
}

export function describeScan(state, planet) {
  const page = planet.page && !state.pagesTaken.has(planet.id)
    ? 'PAGE SIGNAL ★'
    : 'no page signal';
  const hazard = ['calm', 'low hazard', 'rough ground', 'dangerous', 'severe', 'brutal', 'lethal'][planet.hazard] || 'unknown';
  return `${planet.name}: ${planet.samples} ${planet.resource} samples · ${page} · ${hazard}`;
}
