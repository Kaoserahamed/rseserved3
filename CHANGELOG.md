# Changelog

All notable changes to Cinderhold. Format loosely follows Keep a Changelog.

## [0.1.0] — Initial implementation (development branch)

### Added
- Repository scaffold: `package.json` (zero runtime deps), zero-dependency static dev server (`tools/server.js`),
  `.gitignore`, project layout.
- **Research (Phase 1–3)** under `docs/research/`: REA applicability assessment, gameplay analysis,
  system specification, gameplay loops, economy & progression, combat system, UI/UX flow, sources,
  limitations & assumptions (honesty statement).
- **Design (Phase 4)**: original GDD (`docs/design/gdd.md`) — *Cinderhold*, ember/ash frontier theme.
- **Core**: seeded deterministic RNG, event bus, versioned/validated/atomic save system, config.
- **Data**: building defs (14 types) + level curves, troop defs (5), keep progression (8 levels), balance.
- **World**: grid math + placement validation, village model (place/move/rotate/store/upgrade/timers/keep),
  economy (production/capacity/transactions/loot split), army (capacity/queue/refund/dismiss).
- **Combat**: real-time battle sim — movement, targeting (incl. preferred), damage/splash, death,
  defense acquisition + projectiles, walls, timer, destruction %, stars, loot, win/loss.
- **Opponents**: deterministic procedural generator (valid, tier-scaled) + matchmaking + `OpponentSource` seam.
- **Render/UI**: canvas renderer with procedural 2.5D art, ember-themed HUD, panels (build/army/attack/
  profile/settings/building info/results), placement ghost, deploy bar, toasts, responsive layout.
- **Assets (Phase 6)**: `tools/assets/generate-assets.js` generating original SVG logo/icons/loading bar.
- **Tests (Phase 7)**: 56 automated tests across rng, grid, economy, village, army, combat, progression,
  save, opponents, plus a full end-to-end game-loop integration test. All passing.
- **Docs**: README (run/test/play), this changelog, 60-day plan, progress tracker, final audit report.

### Notes
- Reference target (Clash of Clans) studied via lawful public observation only; REA not applicable (documented).
- No proprietary code/assets used. Original identity throughout.

### Verification
- `npm test` → 56 pass / 0 fail.
- `node --check` on all 19 source files → clean.
- Dev server serves `/`, CSS, all modules, and generated SVG (HTTP 200).
- Headless DOM smoke import of `src/main.js` → OK (no reference errors).