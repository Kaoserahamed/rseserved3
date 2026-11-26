# Combat System

Cinderhold's combat is a **real-time simulation** (not scripted animation). This doc specifies the
model derived from observed CoC combat behavior.

## Battlefield
- Grid `GRID_W × GRID_H`; defender buildings placed from a village (saved or generated).
- Attacker has a **warband** (trained troops) and deploys from the **map edge** (tap/click to deploy).
- Battle timer (e.g., 180s). HUD shows destruction %, timer, loot available.

## Units (troops)
Each runtime unit: `type, x, y, hp, maxHp, cd(attack cooldown), target, state`.
Stats from `data/troops.js`: `hp, dmg, hitSpeed, speed, range, targets(ground/air/both), preferred`.
States: `moving`, `attacking`, `dead`.

### Per-tick update (fixed timestep, e.g., 30 Hz)
1. If dead → skip.
2. Validate/refresh target: if target dead/null → acquire:
   - If a `preferred` target type exists in range/aggro → choose nearest preferred.
   - Else nearest valid building (respecting `targets` ground/air; all buildings are ground here).
3. If no target → move toward nearest building.
4. Compute distance to target edge (footprint-aware).
5. If `dist <= range` → state `attacking`; if `cd<=0` → deal damage, reset `cd = hitSpeed`.
6. Else move toward target with steering; **walls block** (slide along), units separate (simple repulsion).

### Damage
- `applyDamage(target, dmg, splashRadius?)`: reduce HP; splash damages nearby; at HP≤0 → destroy
  (mark rubble, add destruction, maybe drop loot).
- Defenses can be destroyed; destroyed defenses stop firing.

## Defenses
Each defense: `range, hitSpeed, dmg, targets, priority`.
- Acquire target in range by priority (e.g., "first" = closest to keep, "strong", "air").
- Fire projectile on cooldown; projectile travels then applies damage (with optional splash).
- Walls: 1×1, block ground movement; high HP; no attack.

## Traps (optional, tier 2+)
- Hidden until a ground unit is within trigger radius → explode (splash) once.

## End conditions & results
- **Keep destroyed** → immediate victory (3 stars in reference; here: win + bonus).
- **Timer expiry** → compare destruction% to a threshold (e.g., ≥50% = win) else loss.
- **All troops dead & none deployable** → battle ends (loss unless keep already destroyed).
- Result: `destruction% = destroyedFootprint / totalFootprint`, `stars`, `lootEarned`, `win`.
- Loot uses the economy loot rules (`economy_and_progression.md`).

## Determinism & testability
- Fixed timestep + seeded RNG → reproducible battles in tests.
- Combat core is renderer-agnostic; tests simulate headless and assert movement/damage/death/outcome.

## Fake-combat guardrails (mission requirement)
- Units **actually move** (position changes over ticks), **actually acquire and attack** (HP drops),
  **actually die** (removed), defenses **actually fire** (projectiles + damage). No pre-baked outcomes.

## Unknowns / assumptions
- Exact CoC targeting/priority tables approximated.
- Pathfinding is steering + wall-slide (not full A*), sufficient for grid arenas; documented limitation.