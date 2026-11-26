# Gameplay Loops

Cinderhold's loops, derived from observed CoC structure. Each loop lists the player-facing steps, the
systems involved, and the feedback that closes the loop.

## 1. Core Village Loop (seconds–minutes)
1. Open game → collectors have produced resources.
2. Tap collectors → resources fly to wallet (capped by capacity).
3. Spend resources on a building upgrade or new building.
4. A builder takes a construction timer; progress ring fills.
5. On completion: building level up → capacity/production/defense improves.
**Feedback:** resource counters tick up, "+N" floaters, build-complete toast, stat change.
**Systems:** economy, village, progression.

## 2. Army Loop (minutes)
1. Open Army → pick troops → enqueue training.
2. Queue shows per-unit timers; capacity bar fills.
3. On completion troops appear in the warcamp.
4. Adjust composition (remove/add) within capacity.
**Feedback:** queue progress, capacity bar, ready count.
**Systems:** army, economy (ore cost).

## 3. Raid Loop (the heart; ~3 minutes)
1. Tap Attack → opponent carousel (generated villages, labeled simulated).
2. Preview enemy layout + loot available.
3. Enter battle → deploy troops from the edge.
4. Troops path/fight; defenses fire; destruction% and timer count.
5. Battle ends (keep destroyed / timeout / army spent).
6. Results: stars, destruction%, loot earned, trophies.
7. Return to village (now richer; buildings may need repair if you were raided).
**Feedback:** destruction meter, star pops, loot tally, victory/defeat banner.
**Systems:** combat, opponents, economy (loot), progression (trophies).

## 4. Progression Loop (days)
1. Accumulate resources → upgrade Keep when prerequisites met.
2. Keep level up → new buildings/troops/levels unlock.
3. Stronger army → raid higher-tier opponents → more loot → faster upgrades.
**Feedback:** unlock toasts, "new" badges, milestone rewards.
**Systems:** progression, economy, army, opponents.

## 5. Defense Loop (asynchronous, simulated)
1. Your village layout determines how well it resists raids.
2. When "raided" (simulated), a battle is resolved and you may lose at-risk loot.
3. Repair/rebuild; improve layout.
**Feedback:** raid log, lost/protected loot summary.
**Systems:** village, defense, economy (protection).

## Loop diagram
```mermaid
graph LR
  A[Collect resources] --> B[Upgrade buildings]
  B --> C[Train army]
  C --> D[Scout opponent]
  D --> E[Real-time raid]
  E --> F[Win loot + trophies]
  F --> A
  F --> G[Progression / unlocks]
  G --> B
```