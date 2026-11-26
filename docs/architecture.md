# Architecture

Cinderhold is a layered ES-module browser game with **zero runtime dependencies**. Simulation is
renderer-agnostic and headless-testable; the DOM/canvas layer is a thin shell on top.

## Layers
```
main.js (UI wiring + rAF loop)
   │
game.js (orchestration: tick, battle lifecycle, rewards, persistence)
   ├── world/ (village, economy, army, grid)   ── pure-ish simulation
   ├── combat/battle.js                          ── real-time battle sim
   ├── opponents/ (generator, matchmaking)       ── simulated opponents
   ├── data/ (buildings, troops, progression, balance)
   ├── core/ (rng, eventbus, save, config)
   └── render/ (renderer, assets)                ── canvas 2D
```

## Key design decisions
- **Determinism**: all randomness goes through a seeded `RNG` (mulberry32). Battles and opponent
  generation are reproducible → strong tests.
- **Fixed timestep**: `game.update` sub-steps the battle at 1/30 s for stability; production uses real dt.
- **Data-driven content**: buildings/troops/progression are tables; balance curves centralized in
  `data/balance.js` and `core/config.js` for easy tuning.
- **Grid integer model**: positions/footprints are integer tiles; rotation swaps w/h for non-square
  footprints; occupancy is a `Set` of `"x,y"` for O(1) overlap checks.
- **Atomic economy**: `spend` validates all resources before mutating; never negative.
- **Save safety**: versioned schema, atomic-ish write (tmp→swap), corrupt JSON quarantined, load returns
  defaults on failure.
- **Opponent seam**: `OpponentSource.getOpponents()` is the only matchmaking entry point; swapping in a
  real backend requires implementing this class — nothing else changes. Simulated opponents are flagged
  `simulated: true` and labeled in UI.
- **Renderer independence**: `Battle` and world modules never touch the DOM; `Renderer` only reads state.

## Data flow (raid)
`Attack → opponentSource.getOpponents → Game.startBattle (commits army, builds Battle) →
deploy units → game.update ticks Battle → Battle.finished → Game._completeBattle (loot/trophies, save) →
UI shows Results`.

## Extending
- New building: add a def in `data/buildings.js` (+ unlock in `progression.js`).
- New troop: add a def in `data/troops.js` (+ unlock).
- Real multiplayer: implement `OpponentSource` against a backend; UI already labels opponents generically.
- Better pathing: replace `_moveUnit` wall-slide with A* on the grid (battle is deterministic, so safe).