// Progression: Keep levels, unlock graph, prerequisites (original content).
import { buildingDef } from "./buildings.js";

// Each entry: keep level -> what unlocks at that level.
export const KEEP_LEVELS = {
  1: {
    buildings: ["keep", "ember_mine", "ore_quarry", "builders_hut", "wall", "ember_vault", "ore_vault"],
    troops: ["raider"],
    upgradeCost: null,
  },
  2: {
    buildings: ["watchtower"],
    troops: ["slinger"],
    upgradeCost: { ember: 800, ore: 0, void: 0 },
  },
  3: {
    buildings: ["barracks", "warcamp", "cannon"],
    troops: [],
    upgradeCost: { ember: 1800, ore: 400, void: 0 },
  },
  4: {
    buildings: ["void_well", "void_vault"],
    troops: ["brute"],
    upgradeCost: { ember: 4000, ore: 1500, void: 0 },
  },
  5: {
    buildings: ["mortar"],
    troops: ["runner"],
    upgradeCost: { ember: 9000, ore: 4000, void: 200 },
  },
  6: {
    buildings: [],
    troops: ["hexer"],
    upgradeCost: { ember: 18000, ore: 9000, void: 800 },
  },
  7: {
    buildings: [],
    troops: [],
    upgradeCost: { ember: 36000, ore: 20000, void: 2500 },
  },
  8: {
    buildings: [],
    troops: [],
    upgradeCost: null, // max
  },
};

export const MAX_KEEP_LEVEL = 8;

export function keepLevelData(level) {
  return KEEP_LEVELS[level] || KEEP_LEVELS[MAX_KEEP_LEVEL];
}

export function isBuildingUnlocked(type, keepLevel) {
  for (let l = 1; l <= keepLevel; l++) {
    if (KEEP_LEVELS[l].buildings.includes(type)) return true;
  }
  return false;
}

export function isTroopUnlocked(type, keepLevel) {
  for (let l = 1; l <= keepLevel; l++) {
    if (KEEP_LEVELS[l].troops.includes(type)) return true;
  }
  return false;
}

// Which keep level unlocks a building/troop (or null).
export function unlockLevelForBuilding(type) {
  for (const [lvl, data] of Object.entries(KEEP_LEVELS)) {
    if (data.buildings.includes(type)) return Number(lvl);
  }
  return null;
}
export function unlockLevelForTroop(type) {
  for (const [lvl, data] of Object.entries(KEEP_LEVELS)) {
    if (data.troops.includes(type)) return Number(lvl);
  }
  return null;
}

// Max building level allowed at a given keep level (soft cap = keepLevel + 2).
export function maxBuildingLevelAt(keepLevel) {
  return Math.min(buildingDef("keep").maxLevel, keepLevel + 2);
}

// Can the player upgrade the Keep? Returns {ok, reason}.
export function canUpgradeKeep(village) {
  const lvl = village.keepLevel;
  if (lvl >= MAX_KEEP_LEVEL) return { ok: false, reason: "Keep is at max level" };
  const data = keepLevelData(lvl + 1);
  if (!data.upgradeCost) return { ok: false, reason: "No further upgrades" };
  return { ok: true, reason: null, cost: data.upgradeCost };
}