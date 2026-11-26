# System Specification — Cinderhold (derived requirements)

This spec turns the observed CoC behaviors into concrete, implementable requirements for the independent
game **Cinderhold**. It is the contract the code in `src/` fulfills.

## 1. World & Coordinates
- Village and battlefield are a **tile grid**. Tile size in world units = `TILE` (config).
- Grid is `GRID_W × GRID_H` tiles. World origin top-left; +x right, +y down.
- A building has integer `gx, gy` (anchor = top-left tile), `w, h` footprint, `rotation ∈ {0,90,180,270}`.
  Rotation swaps effective `w/h` for non-square footprints.

## 2. Building Model
Fields: `id, type, gx, gy, rotation, level, stored(bool), constructionEndsAt, rubble`.
- `type` → definition in `data/buildings.js` (footprint, category, maxLevel, costs, production, defense stats).
- Categories: `keep`, `resource`(collector), `storage`(vault), `army`(barracks/warcamp), `defense`, `wall`, `builder`.
- Rules:
  - Overlap is invalid (occupancy map).
  - Out-of-bounds is invalid.
  - Walls occupy 1×1 and connect to N/E/S/W neighbors.
  - Only `builder` count limits concurrent construction/upgrade.

## 3. Placement API (pure, testable)
- `canPlace(village, type, gx, gy, rotation, ignoreId?)` → `{ok, reason}`.
- `place(...)`, `move(...)`, `rotate(...)`, `store(...)`, `retrieve(...)`.
- Reasons: `out_of_bounds | overlap | no_builder | locked | insufficient_resources | max_level`.

## 4. Economy
- Resources: `ember`, `ore`, `void`.
- Each collector produces `rate(level)` per second into a local buffer capped at `bufferCap(level)`.
- Player collects buffer → wallet, clamped to `capacity(resource)` = base + sum(vault caps).
- `spend(resource, amount)` atomic; rejects if insufficient; never negative.
- Loot: `protected(resource)` vs `atRisk(resource)`; raid steals only at-risk, capped by loot capacity.

## 5. Progression
- `keepLevel` 1..N. Each level defines unlocks (buildings/troops/levels) and prerequisites.
- `canUpgrade(village, building)` checks: max level, keep level, prerequisites, resources, free builder.
- Locked content returns a human-readable reason.

## 6. Army
- Troop def: `housing, cost(res,amt), trainTime, hp, dmg, hitSpeed, speed, range, targets, preferred`.
- Army capacity = `armyCap(warcampLevel)`.
- Training queue: ordered list of `{troop, remaining}`; one completes at a time (or per barracks).
- Cancel refunds full cost; capacity enforced on enqueue.

## 7. Combat (real-time)
- Battlefield loads defender buildings (from generated or saved village).
- Attacker deploys troops at edge; each tick:
  - Unit acquires target (nearest valid, or preferred type) within aggro; else moves toward nearest building.
  - Move with steering + simple obstacle avoidance (walls block; units slide).
  - If in range → attack on cooldown → damage (with splash for some) → target HP down → destroy at 0.
  - Defenses acquire targets in range by priority, fire projectiles on cooldown → damage.
  - Traps trigger on proximity.
- End conditions: timer expiry OR keep destroyed OR all attacker troops dead & none left to deploy.
- Result: destruction% (destroyed footprint / total), stars, loot earned, win/lose.

## 8. Opponents
- Generator builds a valid village (no overlaps, in bounds) with keep + defenses + collectors scaled by tier.
- Matchmaking selects a generated opponent near the player's keep level.
- Clearly labeled **Simulated Opponent** (not a real player). Interface `OpponentSource` allows real backend later.

## 9. UI / Flow
- Screens: `loading, village, profile, army, attackSelect, battle, results, settings`.
- Screen manager with stack; every interactive element has a handler.
- Responsive canvas + HTML overlay HUD.

## 10. Persistence
- Save schema versioned; atomic write (tmp + rename); validated on load with migration/defaults.
- Persisted: wallet, buildings, builders, army, queue, keep level, trophies, settings, lastCollect timestamps.

## 11. Non-Functional
- Deterministic RNG (seeded) for reproducible tests/generation.
- Simulation independent of rendering (headless-testable).
- No external runtime dependencies; ES modules; runs from a static server.