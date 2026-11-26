# Cinderhold

An **original** village-building, resource-management, and real-time tactical-raid game for the browser.
Built from scratch (original code, art, UI, theme, and content). It uses *Clash of Clans* only as a
**functional gameplay reference** — no Clash of Clans code, assets, audio, maps, or branding are used.

> Branch: `development` (branched from `main`; the initial commit on `main` is preserved).

## Run it

Requires Node.js 18+ (no runtime dependencies).

```bash
npm start          # serves the game at http://localhost:8080
```

Then open <http://localhost:8080>. You can also serve the folder with any static file server
(e.g. `python -m http.server`) — the game is plain ES modules + Canvas 2D.

## Test it

```bash
npm test           # runs the automated suite (node --test)
npm run assets     # regenerates original SVG assets into assets/generated/
```

## How to play

- **Collect** resources by tapping collectors, or use **Collect All**.
- **Build** new structures from the Build panel, then tap the field to place (green/red ghost = valid/invalid).
- Tap a building to **Upgrade / Move / Rotate / Store** it. Upgrades need a free **builder** and time.
- **Army**: train troops (costs Ore/Void, uses housing). Queue shows timers; capacity is set by your Warcamp.
- **Attack**: pick a rival hold (**simulated**, clearly labeled), then tap the battlefield to deploy your warband.
  Troops path, fight, and die; defenses fire back. Destroy the Keep (or reach 50% destruction) to win.
- **Profile / Settings**: stats, sound, simulate a raid on your village, reset save.
- Progress saves automatically (localStorage). **Esc** cancels placement / closes panels.

## Systems (all real, not mockups)

- **Village**: grid placement with footprint + rotation, overlap/bounds validation, move/store, walls, builders, timers.
- **Economy**: Ember/Ore/Void production, capacity via vaults, atomic transactions, loot protection split.
- **Progression**: Keep levels 1–8 unlock buildings/troops with prerequisites and clear "locked" reasons.
- **Army**: troop roster, housing/capacity, training queue with timers + refund, dismissal.
- **Combat**: real-time unit movement, target acquisition (incl. preferred targets), damage, death, defense
  targeting/projectiles/splash, traps tier, battle timer, destruction %, stars, loot, win/loss.
- **Opponents**: procedural, valid, deterministic villages scaled by tier; matchmaking by progression;
  `OpponentSource` seam for a future real backend. Simulated opponents are never labeled as real players.
- **UI/UX**: loading → village → army/attack/profile/settings → battle → results, responsive ember-themed HUD.
- **Persistence**: versioned, validated, atomic save/load with corrupt-save quarantine.

## Project layout

```
index.html, styles.css        # app shell + ember theme
src/core/                     # rng, eventbus, save, config
src/data/                     # buildings, troops, progression, balance
src/world/                    # grid, village, economy, army
src/combat/battle.js          # real-time battle simulation
src/opponents/                # generator + matchmaking
src/render/                   # canvas renderer + procedural art
src/game.js                   # orchestration (sim tick, battle lifecycle, rewards)
src/main.js                   # UI wiring + main loop
tools/server.js               # zero-dep dev server
tools/assets/generate-assets.js
test/                         # 56 automated tests
docs/                         # research, design, plan, audit
```

## Documentation

- Research: `docs/research/` (gameplay analysis, system spec, loops, economy, combat, UI, sources, limitations).
- Design: `docs/design/gdd.md`.
- Plan: `docs/plan/60-day-implementation-plan.md`, `docs/plan/PROGRESS.md`.
- Audit: `docs/final-audit-report.md`. Changelog: `CHANGELOG.md`.

## Originality & legality

Cinderhold shares only **genre-level** concepts (build a village, collect resources, train an army, raid).
All names, theme, art, code, UI, maps, balance, and content are original. No proprietary assets or code
were accessed or reused. See `docs/research/limitations_and_assumptions.md` for the honesty statement,
including why REA was evaluated but not applicable to the reference target.

## License

MIT (original work).