// Local save slot: the whole voyage fits in one localStorage record.
const KEY = 'ember-chart-voyage-v1';

export function saveVoyage(state) {
  try {
    const record = {
      fuel: state.fuel, hull: state.hull, daysLeft: state.daysLeft,
      samples: state.samples, pages: state.pages,
      ship: { x: state.ship.x, y: state.ship.y },
      upgrades: state.upgrades,
      scanned: [...state.scanned], landed: [...state.landed],
      pagesTaken: [...state.pagesTaken], log: state.log.slice(-8),
    };
    localStorage.setItem(KEY, JSON.stringify(record));
    return true;
  } catch { return false; }
}

export function loadVoyage() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function clearVoyage() {
  try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
}
