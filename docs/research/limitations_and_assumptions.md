# Limitations & Assumptions (Honesty Statement)

## What was and was not done
- **Done:** Evaluated REA from official documentation; studied CoC via lawful public gameplay observation
  and public design documentation; produced requirements and an original design.
- **Not done (and not claimed):** No REA analysis of any CoC binary. No decompilation. No access to
  proprietary code, assets, audio, maps, or server logic. No extraction of any copyrighted material.

## REA — why it was not used on the target
1. **No authorized target.** The CoC client is proprietary; it is not present and not authorized here.
2. **No native engine.** Deep analysis requires a licensed Hopper/Ghidra/IDA/Kuna; none installed.
3. **Wrong target class.** CoC is a native mobile client, not JS/Electron/.NET (the static paths REA
   supports without an engine).
4. **Server-authoritative.** The interesting mechanics (balance, matchmaking, loot, combat resolution)
   live on Supercell servers, not in the client binary — so even client analysis would not reveal them.

Installing REA would therefore add no value and there is no lawful target to point it at. This is recorded
honestly rather than pretending an analysis occurred.

## Assumptions in Cinderhold
- Numeric balance (costs, HP, damage, rates, loot %) are **original approximations**, not CoC values.
- Matchmaking/loot-protection formulas are approximated.
- Pathfinding uses steering + wall-slide (not full A*) — adequate for grid arenas.
- "Multiplayer" is a **simulated opponent system**, clearly labeled; a real backend can be added behind
  the `OpponentSource` interface later. Simulated opponents are never presented as real players.

## Legal / ethical stance
- Cinderhold is an **independent work**: original name, theme, art, code, UI, audio (none copied), maps,
  and content. It retains only **genre-level** concepts (build a village, collect resources, train an army,
  raid) which are not protectable. No CoC trademarks, characters, art, or code are used.

## Remaining unknowns
- Exact CoC internals remain unknown and were not accessed; this is acceptable because the goal is an
  independent game, not a reproduction.