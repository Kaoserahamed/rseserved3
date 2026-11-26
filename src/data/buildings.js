// Building definitions (original content). Footprints in tiles.
// Categories: keep | resource | storage | army | defense | wall | builder
import { costFor, rateFor, capFor } from "./balance.js";

export const BUILDINGS = {
  keep: {
    type: "keep",
    name: "Keep",
    category: "keep",
    w: 4,
    h: 4,
    maxLevel: 8,
    cost: { ember: 400, ore: 0, void: 0 },
    growth: 1.7,
    desc: "Heart of the hold. If it falls, the raid is lost.",
  },
  ember_mine: {
    type: "ember_mine",
    name: "Ember Mine",
    category: "resource",
    w: 2,
    h: 2,
    maxLevel: 8,
    cost: { ember: 0, ore: 60, void: 0 },
    growth: 1.5,
    produces: { res: "ember", baseRate: 30, bufferCap: 400 },
    desc: "Produces Ember over time.",
  },
  ore_quarry: {
    type: "ore_quarry",
    name: "Ore Quarry",
    category: "resource",
    w: 2,
    h: 2,
    maxLevel: 8,
    cost: { ember: 80, ore: 0, void: 0 },
    growth: 1.5,
    produces: { res: "ore", baseRate: 30, bufferCap: 400 },
    desc: "Produces Ore over time.",
  },
  void_well: {
    type: "void_well",
    name: "Void Well",
    category: "resource",
    w: 2,
    h: 2,
    maxLevel: 6,
    cost: { ember: 200, ore: 200, void: 0 },
    growth: 1.6,
    produces: { res: "void", baseRate: 6, bufferCap: 120 },
    desc: "Draws rare Void from deep below.",
  },
  ember_vault: {
    type: "ember_vault",
    name: "Ember Vault",
    category: "storage",
    w: 3,
    h: 3,
    maxLevel: 6,
    cost: { ember: 0, ore: 100, void: 0 },
    growth: 1.55,
    capacity: { res: "ember", baseCap: 1500 },
    desc: "Stores Ember. Protects a portion from raiders.",
  },
  ore_vault: {
    type: "ore_vault",
    name: "Ore Vault",
    category: "storage",
    w: 3,
    h: 3,
    maxLevel: 6,
    cost: { ember: 100, ore: 0, void: 0 },
    growth: 1.55,
    capacity: { res: "ore", baseCap: 1500 },
    desc: "Stores Ore. Protects a portion from raiders.",
  },
  void_vault: {
    type: "void_vault",
    name: "Void Vault",
    category: "storage",
    w: 3,
    h: 3,
    maxLevel: 4,
    cost: { ember: 300, ore: 300, void: 0 },
    growth: 1.6,
    capacity: { res: "void", baseCap: 300 },
    desc: "Stores Void safely.",
  },
  barracks: {
    type: "barracks",
    name: "Barracks",
    category: "army",
    w: 3,
    h: 3,
    maxLevel: 6,
    cost: { ember: 150, ore: 0, void: 0 },
    growth: 1.55,
    desc: "Trains your warband.",
  },
  warcamp: {
    type: "warcamp",
    name: "Warcamp",
    category: "army",
    w: 3,
    h: 3,
    maxLevel: 6,
    cost: { ember: 0, ore: 150, void: 0 },
    growth: 1.55,
    armyCap: { base: 8, perLevel: 6 },
    desc: "Houses the army. Raises army capacity.",
  },
  watchtower: {
    type: "watchtower",
    name: "Watchtower",
    category: "defense",
    w: 2,
    h: 2,
    maxLevel: 6,
    cost: { ember: 120, ore: 0, void: 0 },
    growth: 1.55,
    defense: { range: 6, hitSpeed: 0.6, dmg: 12, targets: "both", priority: "first", splash: 0 },
    desc: "Fast single-target defense.",
  },
  cannon: {
    type: "cannon",
    name: "Cannon",
    category: "defense",
    w: 2,
    h: 2,
    maxLevel: 6,
    cost: { ember: 0, ore: 150, void: 0 },
    growth: 1.55,
    defense: { range: 5, hitSpeed: 1.1, dmg: 26, targets: "ground", priority: "strong", splash: 1.2 },
    desc: "Heavy ground splash.",
  },
  mortar: {
    type: "mortar",
    name: "Mortar",
    category: "defense",
    w: 3,
    h: 3,
    maxLevel: 4,
    cost: { ember: 0, ore: 250, void: 0 },
    growth: 1.6,
    defense: { range: 9, hitSpeed: 2.4, dmg: 30, targets: "ground", priority: "first", splash: 2.0 },
    desc: "Long-range ground splash.",
  },
  wall: {
    type: "wall",
    name: "Wall",
    category: "wall",
    w: 1,
    h: 1,
    maxLevel: 4,
    cost: { ember: 20, ore: 0, void: 0 },
    growth: 1.5,
    desc: "Blocks and channels ground troops.",
  },
  builders_hut: {
    type: "builders_hut",
    name: "Builder's Hut",
    category: "builder",
    w: 1,
    h: 1,
    maxLevel: 1,
    cost: { ember: 50, ore: 0, void: 0 },
    growth: 1.5,
    builder: true,
    desc: "Adds one concurrent builder.",
  },
};

export function buildingDef(type) {
  const def = BUILDINGS[type];
  if (!def) throw new Error(`Unknown building type: ${type}`);
  return def;
}

// Cost to REACH `level` (1 = first build).
export function buildCost(def, level = 1) {
  const out = {};
  for (const res of ["ember", "ore", "void"]) {
    out[res] = costFor(def.cost[res] || 0, level, def.growth);
  }
  return out;
}

// Cost to upgrade from `currentLevel` to `currentLevel + 1`.
export function upgradeCost(def, currentLevel) {
  return buildCost(def, currentLevel + 1);
}

export function maxLevel(def) {
  return def.maxLevel;
}

// Derived per-level stats.
export function productionRate(def, level) {
  if (!def.produces) return 0;
  return rateFor(def.produces.baseRate, level);
}
export function bufferCap(def, level) {
  if (!def.produces) return 0;
  return capFor(def.produces.bufferCap, level);
}
export function storageCap(def, level) {
  if (!def.capacity) return 0;
  return capFor(def.capacity.baseCap, level);
}
export function armyCapFor(def, level) {
  if (!def.armyCap) return 0;
  return def.armyCap.base + def.armyCap.perLevel * (level - 1);
}
export function defenseStats(def, level) {
  if (!def.defense) return null;
  const d = def.defense;
  const scale = 1 + 0.18 * (level - 1);
  return {
    range: d.range,
    hitSpeed: d.hitSpeed,
    dmg: Math.round(d.dmg * scale),
    targets: d.targets,
    priority: d.priority,
    splash: d.splash,
  };
}