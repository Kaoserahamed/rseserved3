# Cinderhold — Game Design Document (Original)

## 1. Identity
- **Title:** Cinderhold
- **Genre:** Village-builder + resource management + real-time tactical raiding (single-player vs simulated opponents).
- **Theme:** A hold raised on the **ash frontier** — a volcanic badland of cinders, ember-light, and
  drifting ash. You are a Warden rebuilding a stronghold from the ashes.
- **Art direction:** Stylized flat-vector, warm **ember-orange / charcoal / ash-grey** palette with
  glowing accents, soft shadows, chunky readable silhouettes. Original, procedurally generated art.
- **Platform:** Browser (desktop + mobile), Canvas 2D, zero runtime deps.

## 2. Pillars
1. **Build & optimize** — a satisfying grid-builder with real placement rules.
2. **Manage an economy** — three resources, production, capacity, protection.
3. **Raise a warband** — compose and train an army under capacity.
4. **Raid for real** — real-time battles you actually fight, not watch.

## 3. Resources (original)
- **Ember** (common) — construction & common upgrades. From Ember Mine → Ember Vault.
- **Ore** (mid) — training & mid upgrades. From Ore Quarry → Ore Vault.
- **Void** (rare) — dark troops & high upgrades. From Void Well → Void Vault.

## 4. Buildings (original roster)
| Type | Category | Footprint | Role |
|---|---|---|---|
| Keep | keep | 4×4 | Master progression; loot target; if destroyed you lose the raid |
| Ember Mine | resource | 2×2 | Produces Ember |
| Ore Quarry | resource | 2×2 | Produces Ore |
| Void Well | resource | 2×2 | Produces Void (higher keep) |
| Ember Vault | storage | 3×3 | +Ember capacity |
| Ore Vault | storage | 3×3 | +Ore capacity |
| Void Vault | storage | 3×3 | +Void capacity |
| Barracks | army | 3×3 | Unlocks/queues troop training |
| Warcamp | army | 3×3 | +Army capacity |
| Watchtower | defense | 2×2 | Fast single-target ground/air |
| Cannon | defense | 2×2 | Heavy ground splash |
| Mortar | defense | 3×3 | Slow long-range splash (ground) |
| Wall | wall | 1×1 | Blocks/steers ground troops |
| Builder's Hut | builder | 1×1 | +1 concurrent builder (max 5) |

## 5. Troops (original roster)
| Troop | Housing | Role | Notes |
|---|---|---|---|
| Raider | 1 | Melee swarm | Cheap, fast, low HP |
| Slinger | 1 | Ranged | Low HP, ranged single-target |
| Brute | 4 | Tank | High HP, slow, melee |
| Runner | 1 | Fast flanker | Very fast, targets defenses |
| Hexer | 4 | Void caster | Splash ranged, prefers defenses |

## 6. Progression
- Keep level 1→8 unlocks buildings/troops/levels (see `economy_and_progression.md`).
- Trophies from raids gate opponent difficulty; clearly-labeled simulated opponents.

## 7. Combat
- Real-time: deploy from edge, troops path/fight/die, defenses acquire & fire, traps trigger.
- Win = destroy Keep (or ≥50% destruction at timeout). Stars + loot + trophies on results.

## 8. UI/Flow
Loading → Village → (Profile / Army / Attack → Battle → Results / Settings). Original ember-themed UI.

## 9. Content scope (v1)
- 14 building types, 5 troops, 8 keep levels, procedural opponents, full save/load, original generated art.

## 10. Originality statement
Cinderhold shares only **genre-level** ideas with Clash of Clans (village building, resources, army, raids).
All names, theme, art, code, UI, maps, balance, and content are original. No CoC assets/code/branding used.