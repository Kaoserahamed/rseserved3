# Economy & Progression

Concrete model for Cinderhold. Numeric constants are **original design approximations** (CoC's exact
server-side constants are not public); they are centralized in `src/data/balance.js` for tuning.

## Resources
| Resource | Role | Produced by | Stored in |
|---|---|---|---|
| `ember` | Common build/upgrade currency | Ember Mine | Ember Vault |
| `ore` | Troop training + mid upgrades | Ore Quarry | Ore Vault |
| `void` | Dark troops / high upgrades | Void Well | Void Vault |

- Production: collector buffer grows at `rate(level)`/s up to `bufferCap(level)`; player collects.
- Capacity: `capacity(res) = BASE_CAP + Σ vault.cap(level)`.
- Transaction: `spend` is atomic and rejects insufficient funds (never negative).

## Cost & production curves (original)
- Upgrade cost for a building to level L: `cost(L) = round(base * growth^(L-1))`.
- Collector rate: `rate(L) = round(baseRate * (1 + 0.35*(L-1)))`.
- Storage cap: `cap(L) = round(baseCap * (1 + 0.6*(L-1)))`.
- Defaults: `growth = 1.55`, tuned per building in data tables.

## Loot & protection
- A fraction `PROTECT_RATIO` (e.g., 0.5) of each resource is **protected** (safe in vaults).
- `atRisk(res) = total(res) * (1 - PROTECT_RATIO)`.
- Raid loot = `min(atRisk * LOOT_TAKE, attackerLootCapacity, defenderAvailable)`; only at-risk is stolen.
- Win bonus trophies; loss reduces trophies slightly.

## Keep (Town Hall) progression
- `keepLevel` 1..8 (original). Each level defines:
  - `unlocks`: building types / troop types / max building levels.
  - `prereqs`: resource + previous keep level.
- Upgrading Keep requires: previous level, resource cost, and (soft) that you've built the new tier's
  prerequisite building. Locked content reports the missing requirement.

## Unlock graph (original, summary)
| Keep | Unlocks |
|---|---|
| 1 | Keep, Ember Mine, Ore Quarry, builder hut, wall, Raider |
| 2 | Ember/Ore Vault, Watchtower, Slinger |
| 3 | Barracks, Warcamp, Cannon |
| 4 | Void Well, Void Vault, Brute |
| 5 | Mortar, Runner |
| 6 | Hexer (void troop), extra builder |
| 7 | Upgraded defenses tier 2 |
| 8 | Endgame tier, all maxed |

## Pacing targets
- Early upgrades: seconds–minutes. Mid: tens of minutes. Keep-ups: multi-session.
- These are tuned so the raid loop always funds the next goal.

## Unknowns / assumptions
- Exact CoC constants unknown → original approximations, centralized for balancing.
- Loot-protection and matchmaking formulas approximated; documented as assumptions.