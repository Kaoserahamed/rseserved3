// Village model + mutations: placement, movement, storage, upgrades, timers, keep progression.
import { MAX_BUILDERS } from "../core/config.js";
import { buildingDef, buildCost, upgradeCost, productionRate } from "../data/buildings.js";
import { footprint, buildOccupancy, canPlaceAt } from "./grid.js";
import { canAfford, spend, tickProduction } from "./economy.js";
import {
  isBuildingUnlocked,
  unlockLevelForBuilding,
  maxBuildingLevelAt,
  canUpgradeKeep,
  keepLevelData,
  MAX_KEEP_LEVEL,
} from "../data/progression.js";

export function makeBuilding(id, type, gx, gy, rotation = 0, level = 1) {
  return {
    id,
    type,
    gx,
    gy,
    rotation,
    level,
    stored: false,
    buffer: 0,
    constructionEndsAt: 0,
    pendingLevel: 0,
    rubble: false,
  };
}

export function createVillage() {
  return {
    keepLevel: 1,
    trophies: 0,
    wallet: { ember: 300, ore: 300, void: 0 },
    buildings: [],
    army: {},
    queue: [],
    settings: { sound: true },
    nextId: 1,
    lastTick: 0,
  };
}

export function isConstructing(b, now) {
  return b.constructionEndsAt > now;
}

export function buildersTotal(village) {
  let n = 0;
  for (const b of village.buildings) {
    if (b.stored) continue;
    if (buildingDef(b.type).builder) n++;
  }
  return Math.min(MAX_BUILDERS, n);
}

export function buildersBusy(village, now) {
  let n = 0;
  for (const b of village.buildings) if (isConstructing(b, now)) n++;
  return n;
}

export function buildersFree(village, now) {
  return Math.max(0, buildersTotal(village) - buildersBusy(village, now));
}

// Full placement validation (unlock + bounds + overlap).
export function canPlaceBuilding(village, type, gx, gy, rotation = 0, ignoreId = null) {
  if (!isBuildingUnlocked(type, village.keepLevel)) {
    const need = unlockLevelForBuilding(type);
    return { ok: false, reason: "locked", needKeep: need };
  }
  const def = buildingDef(type);
  const fp = footprint(def, rotation);
  const occ = buildOccupancy(village.buildings, ignoreId);
  const res = canPlaceAt(occ, gx, gy, fp.w, fp.h);
  if (!res.ok) return res;
  return { ok: true, reason: null };
}

function buildDuration(level) {
  return 4 + level * 3;
}

export function placeBuilding(village, type, gx, gy, rotation = 0, now = Date.now()) {
  const check = canPlaceBuilding(village, type, gx, gy, rotation);
  if (!check.ok) return check;
  const def = buildingDef(type);
  if (!canAfford(village, buildCost(def, 1))) return { ok: false, reason: "insufficient_resources" };
  if (buildersFree(village, now) <= 0 && def.category !== "wall") {
    // Walls are instant; everything else needs a builder.
    if (def.category !== "builder" || buildersFree(village, now) <= 0) {
      // builder huts also need a builder unless it's the very first one
      if (buildersTotal(village) === 0 && def.builder) {
        /* allow first hut free of builder requirement */
      } else {
        return { ok: false, reason: "no_builder" };
      }
    }
  }
  const r = spend(village, buildCost(def, 1));
  if (!r.ok) return r;
  const b = makeBuilding(village.nextId++, type, gx, gy, rotation, 1);
  if (def.category === "wall" || def.builder) {
    b.constructionEndsAt = 0; // instant
  } else {
    b.constructionEndsAt = now + buildDuration(1) * 1000;
  }
  village.buildings.push(b);
  return { ok: true, reason: null, building: b };
}

export function moveBuilding(village, id, gx, gy, now = Date.now()) {
  const b = village.buildings.find((x) => x.id === id);
  if (!b) return { ok: false, reason: "not_found" };
  if (isConstructing(b, now)) return { ok: false, reason: "busy" };
  const def = buildingDef(b.type);
  const fp = footprint(def, b.rotation || 0);
  const occ = buildOccupancy(village.buildings, id);
  const res = canPlaceAt(occ, gx, gy, fp.w, fp.h);
  if (!res.ok) return res;
  b.gx = gx;
  b.gy = gy;
  return { ok: true, reason: null };
}

export function rotateBuilding(village, id, now = Date.now()) {
  const b = village.buildings.find((x) => x.id === id);
  if (!b) return { ok: false, reason: "not_found" };
  if (isConstructing(b, now)) return { ok: false, reason: "busy" };
  const def = buildingDef(b.type);
  if (def.w === def.h) {
    b.rotation = (b.rotation + 90) % 360; // cosmetic for square
    return { ok: true, reason: null };
  }
  const newRot = (b.rotation + 90) % 360;
  const fp = footprint(def, newRot);
  const occ = buildOccupancy(village.buildings, id);
  const res = canPlaceAt(occ, b.gx, b.gy, fp.w, fp.h);
  if (!res.ok) return res;
  b.rotation = newRot;
  return { ok: true, reason: null };
}

export function storeBuilding(village, id) {
  const b = village.buildings.find((x) => x.id === id);
  if (!b) return { ok: false, reason: "not_found" };
  const def = buildingDef(b.type);
  if (def.category === "keep") return { ok: false, reason: "cannot_store_keep" };
  b.stored = true;
  return { ok: true, reason: null };
}

export function retrieveBuilding(village, id, gx, gy, now = Date.now()) {
  const b = village.buildings.find((x) => x.id === id);
  if (!b || !b.stored) return { ok: false, reason: "not_found" };
  const def = buildingDef(b.type);
  const fp = footprint(def, b.rotation || 0);
  const occ = buildOccupancy(village.buildings, id);
  const res = canPlaceAt(occ, gx, gy, fp.w, fp.h);
  if (!res.ok) return res;
  b.stored = false;
  b.gx = gx;
  b.gy = gy;
  return { ok: true, reason: null };
}

// Upgrade a building (starts a timer if a builder is free).
export function upgradeBuilding(village, id, now = Date.now()) {
  const b = village.buildings.find((x) => x.id === id);
  if (!b) return { ok: false, reason: "not_found" };
  if (isConstructing(b, now)) return { ok: false, reason: "busy" };
  const def = buildingDef(b.type);
  if (b.level >= def.maxLevel) return { ok: false, reason: "max_level" };
  if (b.level >= maxBuildingLevelAt(village.keepLevel)) {
    return { ok: false, reason: "keep_too_low", needKeep: b.level - 1 };
  }
  if (buildersFree(village, now) <= 0) return { ok: false, reason: "no_builder" };
  const cost = upgradeCost(def, b.level);
  const r = spend(village, cost);
  if (!r.ok) return r;
  b.pendingLevel = b.level + 1;
  b.constructionEndsAt = now + buildDuration(b.level) * 1000;
  return { ok: true, reason: null };
}

// Advance time: production + complete construction. Call with real now (ms) and dt (s).
export function tickVillage(village, now, dt) {
  tickProduction(village, dt);
  for (const b of village.buildings) {
    if (b.constructionEndsAt && b.constructionEndsAt <= now) {
      if (b.pendingLevel) {
        b.level = b.pendingLevel;
        b.pendingLevel = 0;
      }
      b.constructionEndsAt = 0;
    }
  }
}

// Upgrade the Keep itself.
export function upgradeKeep(village, now = Date.now()) {
  const chk = canUpgradeKeep(village);
  if (!chk.ok) return chk;
  if (buildersFree(village, now) <= 0) return { ok: false, reason: "no_builder" };
  const r = spend(village, chk.cost);
  if (!r.ok) return r;
  const keep = village.buildings.find((b) => buildingDef(b.type).category === "keep");
  if (!keep) return { ok: false, reason: "no_keep" };
  if (keep.level >= maxBuildingLevelAt(village.keepLevel + 1) && keep.level < buildingDef("keep").maxLevel) {
    // allowed
  }
  keep.pendingLevel = keep.level + 1;
  keep.constructionEndsAt = now + (10 + keep.level * 5) * 1000;
  village.keepLevel = Math.min(MAX_KEEP_LEVEL, village.keepLevel + 1);
  return { ok: true, reason: null };
}

// Total footprint of a village (for destruction % in defense).
export function totalFootprint(village) {
  let total = 0;
  for (const b of village.buildings) {
    if (b.stored) continue;
    const fp = footprint(buildingDef(b.type), b.rotation || 0);
    total += fp.w * fp.h;
  }
  return total;
}