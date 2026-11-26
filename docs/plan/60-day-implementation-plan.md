# Cinderhold — 60-Day Implementation Plan

> Project: **Cinderhold** — an original village-building / resource-management / tactical-raid game.
> Reference study: *Clash of Clans* (functional gameplay reference only — no code or assets reused).
> Repository: `rseserved3` · Branch: `development` (branched from `main`, first commit preserved).

This plan is the execution roadmap for the mission. It is split into 10 phases of ~6 days each.
Each phase lists **goal**, **deliverables**, and **definition of done (DoD)**. Progress is tracked in
`docs/plan/PROGRESS.md` and the changelog at `CHANGELOG.md`.

---

## Guiding constraints (apply every day)

- **Lawful research only.** No decompilation of proprietary binaries, no reuse of CoC code/assets/audio/branding.
- **Real logic, not mockups.** Every button/screen/system must actually function.
- **Preserve history.** Never reset/force-push; work on `development`; simple commits + push; no PR.
- **Tested.** Each system ships with automated tests (`node --test`).
- **Original identity.** Name, theme, art, UI, content are all original.

---

## Phase 0 — Setup & Research (Days 1–6)

**Goal:** Clone, branch, verify tooling, assess REA, produce research documentation.

- [x] Clone repo, create `development` branch, preserve `main`/initial commit.
- [x] Verify Node/npm/Python/git toolchain.
- [x] Investigate REA (`morluto/rea`) capabilities and applicability → documented in `docs/research/`.
- [ ] Write research docs: `gameplay_analysis`, `system_specification`, `gameplay_loops`,
      `economy_and_progression`, `combat_system`, `ui_ux_flow`, `research_sources`,
      `limitations_and_assumptions`.
- [ ] Write original game design spec (`docs/design/gdd.md`).

**DoD:** All Phase-3 docs exist with concrete findings + explicit unknowns; GDD defines original identity.

---

## Phase 1 — Engine Core & Data Model (Days 7–12)

**Goal:** Bootstrappable project with a real simulation core independent of rendering.

- [ ] `package.json`, static dev server, ES-module project layout.
- [ ] Core: seeded RNG, vector math, event bus, save/load (versioned + atomic).
- [ ] Data: building defs + level tables, troop defs, progression/keep levels, balance config.
- [ ] Grid math: footprint sizes, rotation, bounds, overlap/occupancy.
- [ ] Tests: RNG determinism, grid placement validation, save round-trip.

**DoD:** `npm test` green; headless simulation of a village runs without a DOM.

---

## Phase 2 — Village, Placement & Economy (Days 13–18)

**Goal:** Fully working village builder + economy.

- [ ] Building placement/move/rotate/snap with validation; wall connections.
- [ ] Builders, construction timers, upgrade paths, prerequisites.
- [ ] Resources: Ember/Ore/Void production, capacity, collectors, vaults, protection.
- [ ] Transactions with validation (no negative/corrupt state).
- [ ] Tests: placement edge cases, capacity overflow, transaction integrity, timer completion.

**DoD:** Player can place, move, upgrade buildings; resources accrue and spend correctly; tests green.

---

## Phase 3 — Army & Training (Days 19–24)

**Goal:** Troop roster, training queues, army capacity/composition.

- [ ] Troop data model + balance; barracks/warcamp capacity.
- [ ] Training queue with timers, cancellation/refund, capacity enforcement.
- [ ] Army composition loadouts.
- [ ] Tests: queue ordering, capacity limits, refund correctness.

**DoD:** Train/manage an army; capacity and queue behave correctly; tests green.

---

## Phase 4 — Combat & Defense (Days 25–30)

**Goal:** Real-time battle simulation — no scripted animations.

- [ ] Battlefield, deployment, unit movement + steering/obstacle avoidance.
- [ ] Target selection (nearest / preferred), attack, damage, death.
- [ ] Defenses: acquisition, range, attack speed, projectile/splash, target priority.
- [ ] Battle timer, win/lose, destruction %, loot calc, results.
- [ ] Tests: movement reaches target, damage/kill, defense fire, timer expiry, outcome.

**DoD:** Troops navigate, fight, die; defenses fire; battles resolve with correct rewards; tests green.

---

## Phase 5 — Progression & Opponents (Days 31–36)

**Goal:** Keep-level progression, unlocks, procedural opponents, matchmaking.

- [ ] Keep-level unlock graph, prerequisites, milestone feedback.
- [ ] Opponent generator: layouts, defense mixes, difficulty tiers, valid states.
- [ ] Matchmaking by progression; clearly-labeled simulated opponents (not "real players").
- [ ] Tests: unlock gating, generator validity, matchmaking bounds.

**DoD:** Progression gates content; generated opponents are valid and beatable; tests green.

---

## Phase 6 — UI/UX & Game Flow (Days 37–42)

**Goal:** Complete, original interface and screen flow.

- [ ] Screen manager: loading → village → profile → build/upgrade → army → attack select → battle → results → settings.
- [ ] HUD, dialogs, selection, tooltips, responsive layout, input edge cases.
- [ ] Wire every button to real behavior.
- [ ] Tests: screen transitions, dialog flows, input handling (headless UI logic).

**DoD:** Full playable loop with working UI; no placeholder buttons; tests green.

---

## Phase 7 — Original Assets & Polish (Days 43–48)

**Goal:** Real visual assets and consistent art direction.

- [ ] Procedural asset generation (canvas/SVG/Python): terrain, buildings, troops, trees, icons, FX, UI frames.
- [ ] Asset-generation scripts committed under `tools/assets/`.
- [ ] Animations, lighting, palette, visual hierarchy pass.
- [ ] Loading screen + menus art.

**DoD:** Game looks like a finished game; assets generated by committed scripts; no emoji/text substitutes.

---

## Phase 8 — Testing, Bug-Fix & Hardening (Days 49–54)

**Goal:** Full-system validation and fixes.

- [ ] Expand automated coverage across village/economy/combat/progression/UI.
- [ ] Manual play-through checklist; fix all discovered bugs.
- [ ] Performance/edge-case pass (resize, save corruption, overflow).

**DoD:** All tests green; no known blocking bugs; corruption/edge cases handled.

---

## Phase 9 — Documentation, Audit & Delivery (Days 55–60)

**Goal:** Final deliverables and audit.

- [ ] Build/run instructions (`README.md`), architecture doc.
- [ ] `CHANGELOG.md` complete; decision log.
- [ ] Final audit report: implemented features, test results, limitations, remaining issues.
- [ ] Commit + push to `development` (no PR). First commit on `main` untouched.

**DoD:** All 15 final deliverables present; audit report accurate; branch pushed.

---

## Risk register

| Risk | Mitigation |
|------|-----------|
| Scope too large for 60 days | Prioritize vertical slice (village→army→raid→results) first; layer depth after. |
| REA not usable on target | Documented; lawful alternative research used. |
| Combat "fake" feel | Real steering/targeting/damage sim with tests, not animations. |
| Save corruption | Versioned schema + atomic writes + validation on load. |
| Art quality | Procedural asset pipeline with fixed palette + scale. |

## Definition of done (project-level)

A runnable, original, tested game where a player can build a village, manage an economy, train an army,
raid generated opponents in real combat, earn rewards, progress through keep levels, and save/load —
with all 15 final deliverables present and an honest audit report.