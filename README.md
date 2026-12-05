# Copper Orrery — 18 Worlds, 40 Days, 12 Pages

[![make.fun bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/muhammadaldy198/copper-orrery-18-worlds-1338/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/muhammadaldy198/copper-orrery-18-worlds-1338/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

A torn star chart, a small ship, and 40 days. Twelve chart pages are scattered
across 18 named worlds in three sectors. The farther out you fly, the richer
the sample fields and the rougher the ground — and both your fuel and your
days run out, so every plotted course is a decision.

## How to play

Open `game/index.html` in a desktop browser. No network, no build step.

- **WASD / arrows** — thrust, with real drift. **Shift** boosts.
- **Click a world** — plot a course; the dashed route shows its fuel and day
  cost, and the ship flies it on autopilot.
- **E** — scan pulse. Reveals samples, page signals, hazards, and storm zones.
- **L** — land the rover. Collect samples, recover the page if one sings there.
- **R** — refuel at a depot (Ember Dock, Pale Harbor) for 2 samples.
- **U** — upgrades: engine, fuel tank, scanner, bought with samples.
- **V / C** — save and continue a voyage.

Recover all 12 pages before day 40 ends. Run out of fuel, hull, or days and
the voyage is lost. Every find lands in the discovery log with its day.

## What's inside

Plain canvas 2D and ES modules, one job per file: `star-map.js` (the 18
worlds, storms, routes), `flight.js` (thrust, drift, autopilot, the ship),
`scan.js`, `landing.js` (rover surface), `discoveries.js` (log and pages),
`upgrades.js`, `hud.js`, `audio.js` (synthesized sound, no audio files),
`save.js`, and `main.js` tying the voyage together.

SPDX-License-Identifier: MIT
