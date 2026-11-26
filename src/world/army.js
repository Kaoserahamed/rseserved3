// Army: capacity, training queue with timers, composition management.
import { buildingDef, armyCapFor } from "../data/buildings.js";
import { troopDef, compositionHousing } from "../data/troops.js";
import { isTroopUnlocked } from "../data/progression.js";
import { canAfford, spend } from "./economy.js";

export function armyCap(village) {
  let cap = 0;
  for (const b of village.buildings) {
    if (b.stored) continue;
    const def = buildingDef(b.type);
    if (def.armyCap) cap += armyCapFor(def, b.level);
  }
  return cap;
}

export function armyHousing(village) {
  return compositionHousing(village.army);
}

export function queuedHousing(village) {
  let h = 0;
  for (const q of village.queue) h += troopDef(q.type).housing;
  return h;
}

export function usedHousing(village) {
  return armyHousing(village) + queuedHousing(village);
}

export function hasBarracks(village) {
  return village.buildings.some((b) => !b.stored && buildingDef(b.type).category === "army" && buildingDef(b.type).type === "barracks");
}

// Validate training `count` of `type`.
export function canTrain(village, type, count = 1) {
  if (!isTroopUnlocked(type, village.keepLevel)) return { ok: false, reason: "locked" };
  if (!hasBarracks(village)) return { ok: false, reason: "no_barracks" };
  const def = troopDef(type);
  if (usedHousing(village) + def.housing * count > armyCap(village)) {
    return { ok: false, reason: "capacity" };
  }
  const cost = { ember: 0, ore: (def.cost.ore || 0) * count, void: (def.cost.void || 0) * count };
  if (!canAfford(village, cost)) return { ok: false, reason: "insufficient_resources" };
  return { ok: true, reason: null, cost };
}

// Enqueue `count` units (one queue entry per unit for simple timing).
export function train(village, type, count = 1) {
  const check = canTrain(village, type, count);
  if (!check.ok) return check;
  const r = spend(village, check.cost);
  if (!r.ok) return r;
  const def = troopDef(type);
  for (let i = 0; i < count; i++) {
    village.queue.push({ type, remaining: def.trainTime, total: def.trainTime });
  }
  return { ok: true, reason: null };
}

// Advance the training queue by dt seconds; completes units into the army.
export function tickQueue(village, dt) {
  let guard = 0;
  while (village.queue.length && guard++ < 1000) {
    const head = village.queue[0];
    head.remaining -= dt;
    if (head.remaining > 0) break;
    // complete this unit
    village.army[head.type] = (village.army[head.type] || 0) + 1;
    village.queue.shift();
    // leftover time carries to next unit only if dt overshot; keep simple: ignore overshoot
  }
}

// Cancel a queued unit (refund full cost).
export function cancelQueued(village, index) {
  const q = village.queue[index];
  if (!q) return { ok: false, reason: "not_found" };
  const def = troopDef(q.type);
  village.wallet.ore += def.cost.ore || 0;
  village.wallet.void += def.cost.void || 0;
  village.queue.splice(index, 1);
  return { ok: true, reason: null };
}

// Dismiss trained units (no refund) to free capacity.
export function dismiss(village, type, count = 1) {
  const have = village.army[type] || 0;
  const n = Math.min(have, count);
  if (n <= 0) return { ok: false, reason: "none" };
  village.army[type] = have - n;
  if (village.army[type] <= 0) delete village.army[type];
  return { ok: true, reason: null };
}

// Build a fresh army composition object from current army.
export function armyComposition(village) {
  return { ...village.army };
}