# Gameplay Analysis — Functional Study of Clash of Clans

> Source basis: public gameplay observation and public game-design documentation only. No binary,
> decompiled code, or proprietary asset was accessed. See `limitations_and_assumptions.md`.

This document records **observable functional behavior** of Clash of Clans as a design reference, and
the concrete requirements it implies for an independent implementation (Cinderhold).

## A. Village & Building System
Observed behavior:
- The village is a **grid of square tiles** (CoC uses a 50×50 tile field). Buildings occupy
  **integer footprints** (e.g., 1×1, 2×2, 3×3, 4×4). Placement snaps to the grid.
- Buildings cannot **overlap**; they must stay within the buildable bounds; a margin keeps the edges clear.
- **Walls** are 1×1 segments that connect to adjacent walls; corners auto-join visually.
- Most buildings can be **rotated** in 90° steps (cosmetic + footprint-aware); some are fixed.
- In **edit mode** you can drag, move, and store (pick up) buildings; a live **red/green ghost** shows
  valid vs invalid placement. Invalid = overlap, out of bounds, or (for some) blocking a required path.
- Each building has **levels**; upgrading changes stats/appearance and consumes resources + a **builder**
  for a **construction timer**. Only N builders (CoC: 5 max) work in parallel.
- Destroyed buildings in a *defense* are shown as rubble; the **owner** repairs them (free, timed) after a raid.

Requirements for Cinderhold: grid occupancy map; footprint + rotation; bounds/overlap validation;
drag/move/store; wall adjacency; per-building level + timer + builder slots; rubble/repair state.

## B. Economy & Resources
Observed behavior:
- Three soft currencies: **Gold**, **Elixir**, **Dark Elixir** (plus a premium gem currency).
- **Collectors/mines** produce a resource over time up to a **storage capacity**; players tap to collect.
- **Storages/vaults** raise capacity. Total capacity = sum of vault capacities (+ a base).
- Spending is atomic: costs are deducted, level/queue advances. You cannot go negative.
- **Loot protection**: a portion of each resource is protected (in storages) and cannot be stolen;
  the rest is at risk when raided. Protection scales with progression.
- Upgrade costs and production scale with level via defined curves.

Requirements: multi-resource model; production timers; capacity from vaults; atomic transactions with
validation; loot split (protected vs at-risk); level-scaled cost/production curves.

## C. Progression
Observed behavior:
- **Town Hall level** is the master progression gate; it determines which buildings/levels/troops unlock.
- Upgrades have **prerequisites** (e.g., a building must reach level X, or Town Hall must be level Y).
- Troops and buildings **unlock at specific Town Hall levels**; locked items show requirements.
- Pacing is tuned so each Town Hall level is a multi-session goal.

Requirements: explicit unlock graph keyed to Keep level; prerequisite checks; clear "why locked" feedback.

## D. Army & Troop System
Observed behavior:
- Troops have categories (melee/ranged/tank/flyer/spell), each with **cost, training time, housing
  (army) space, HP, damage, hit-speed, movement speed, range, target preference**.
- **Army capacity** is set by army-camp/warcamp levels; composition is limited by total housing.
- Training is **queued** with per-unit timers; queue can be reordered/cancelled (refund).
- Some troops **prefer targets** (e.g., walls, defenses); deployment is at the map edge by the attacker.

Requirements: data-driven troop stats; housing/capacity; training queue with timers/refund; preferred
targeting; edge deployment.

## E. Combat & Raid System
Observed behavior:
- Attacker picks an **enemy village** (generated or another player), then **deploys** troops from the edge.
- Troops **path toward targets**, **attack** (melee/ranged), take damage, and **die**; defenses **acquire
  and fire** at them. This is a **real-time simulation**, not a scripted animation.
- Battle has a **time limit** (CoC ~3 min). Win = destroy the **Town Hall** (or reach destruction
  thresholds in some modes). **Destruction %** and **stars** determine outcome.
- **Loot** is a fraction of the defender's available (unprotected) resources, capped by the attacker's
  loot capacity; result screen shows loot earned, destruction, stars, and trophy change.

Requirements: real-time unit sim with movement/targeting/attack/death; defense AI; timer; destruction &
star calc; loot calc with caps; results.

## F. Defense Systems
Observed behavior:
- Defenses have **range, hit-speed, damage, target priority** (e.g., some target ground only, some air).
- **Walls** channel/block ground troops; splash defenses punish clumps.
- **Traps** (bombs, springs) are hidden until triggered.
- Defenses are placed by the defender and matter only in defense (attacker sees them live).

Requirements: targeting with priority + range + cooldown; projectile/splash; walls block/steer; traps.

## G. Multiplayer & Opponent Systems
Observed behavior:
- Real multiplayer matches players by **trophy/league** and progression; matchmaking is server-side.
- "Next" opponents are other players' villages; availability, shields, and loot are server-managed.
- For an independent build without a backend, a **simulated opponent system** with persistent,
  clearly-labeled generated villages is the honest substitute; the interface must allow swapping in real
  multiplayer later.

Requirements: opponent generator (layouts/defense mixes/difficulty); progression-based selection;
persistent state; interface seam for future real multiplayer; **never label simulated as real players**.

## H. UI / UX & Game Flow
Observed screens/flow: loading → main village (HUD: resources, builders, army) → profile → building info
→ upgrade → army management → troop training → attack (opponent select) → battle → results → settings.
Requirements: full screen graph with working transitions; responsive HUD; original visual identity.

## Unknowns (not observable / not accessed)
- Exact numeric balance constants (HP/damage/cost curves) — server-side and not public in full.
- Exact matchmaking and loot-protection formulas.
- Internal client code and asset pipeline.
These are treated as **design approximations** in Cinderhold, documented in `economy_and_progression.md`.