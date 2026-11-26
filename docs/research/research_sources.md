# Research Sources

All research used **lawful, public** methods. No proprietary binary, decompiled code, or extracted asset
was accessed. REA was evaluated from official docs only and found not applicable (see
`limitations_and_assumptions.md`).

## Primary tool evaluated
- **REA — Reverse Engineer Anything**: https://github.com/morluto/rea (official README + docs read in full).
  - Docs: https://rea.tools/ , https://rea.tools/guides/
  - Capability summary: MCP server for native binaries, JS/Electron, .NET, Android, web, firmware, runtime.
  - Native analysis needs licensed Hopper/Ghidra/IDA/Kuna; static JS/.NET needs no engine.
  - Conclusion: not usable for CoC here (no authorized target, no engine, server-authoritative title).

## Gameplay reference (observed / public)
- **Clash of Clans** public gameplay (videos, streams, observable play) — functional behavior of village,
  economy, army, combat, defenses, UI flow.
- Public **Clash of Clans Wiki** and community game-design write-ups (general, publicly documented
  mechanics: grid placement, collectors/storages, Town Hall progression, troop stats categories, battle
  timer/stars/loot). Used only to confirm *functional* behavior, not to copy content.
- General **game design** references for economy loops, RTS/tower-defense targeting, and progression curves.

## What was actually investigated
- REA capabilities and applicability (docs).
- Observable CoC functional systems A–H (see `gameplay_analysis.md`).
- Derived requirements and original numeric approximations (see spec + economy/combat docs).

## What was NOT accessed (explicit)
- CoC client binary / APK / IPA, decompiled code, proprietary assets/audio, server code, internal formulas.

## Unknowns
- Exact balance constants, matchmaking/loot formulas, and internal client architecture are not public and
  were not accessed; Cinderhold uses original approximations, centralized in `src/data/balance.js`.