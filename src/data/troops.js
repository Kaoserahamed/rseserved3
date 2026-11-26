// Troop definitions (original content). All combat is resolved by the battle sim.
// targets: "ground" | "both"  (no air units in v1)
export const TROOPS = {
  raider: {
    type: "raider",
    name: "Raider",
    housing: 1,
    cost: { ore: 20 },
    trainTime: 3,
    hp: 55,
    dmg: 12,
    hitSpeed: 0.7,
    speed: 2.2,
    range: 0.7,
    targets: "ground",
    preferred: null,
    splash: 0,
    color: "#e2683c",
    desc: "Cheap melee swarm.",
  },
  slinger: {
    type: "slinger",
    name: "Slinger",
    housing: 1,
    cost: { ore: 30 },
    trainTime: 4,
    hp: 35,
    dmg: 14,
    hitSpeed: 0.9,
    speed: 2.0,
    range: 3.5,
    targets: "ground",
    preferred: null,
    splash: 0,
    color: "#d9a441",
    desc: "Ranged single-target.",
  },
  brute: {
    type: "brute",
    name: "Brute",
    housing: 4,
    cost: { ore: 120 },
    trainTime: 10,
    hp: 320,
    dmg: 34,
    hitSpeed: 1.2,
    speed: 1.3,
    range: 0.8,
    targets: "ground",
    preferred: "defense",
    splash: 0,
    color: "#8a5a3c",
    desc: "High-HP tank; prefers defenses.",
  },
  runner: {
    type: "runner",
    name: "Runner",
    housing: 1,
    cost: { ore: 25 },
    trainTime: 3,
    hp: 40,
    dmg: 10,
    hitSpeed: 0.5,
    speed: 3.4,
    range: 0.6,
    targets: "ground",
    preferred: "defense",
    splash: 0,
    color: "#5cae7a",
    desc: "Very fast flanker; hunts defenses.",
  },
  hexer: {
    type: "hexer",
    name: "Hexer",
    housing: 4,
    cost: { void: 40 },
    trainTime: 12,
    hp: 90,
    dmg: 22,
    hitSpeed: 1.4,
    speed: 1.6,
    range: 4.0,
    targets: "ground",
    preferred: "defense",
    splash: 1.4,
    color: "#8b5cf6",
    desc: "Void caster with splash; prefers defenses.",
  },
};

export function troopDef(type) {
  const def = TROOPS[type];
  if (!def) throw new Error(`Unknown troop type: ${type}`);
  return def;
}

export function troopList() {
  return Object.values(TROOPS);
}

// Total housing of a composition {type: count}.
export function compositionHousing(comp) {
  let total = 0;
  for (const [type, count] of Object.entries(comp)) {
    if (count > 0) total += troopDef(type).housing * count;
  }
  return total;
}

// Total ore/void cost of a composition.
export function compositionCost(comp) {
  const cost = { ember: 0, ore: 0, void: 0 };
  for (const [type, count] of Object.entries(comp)) {
    const c = troopDef(type).cost;
    cost.ember += (c.ember || 0) * count;
    cost.ore += (c.ore || 0) * count;
    cost.void += (c.void || 0) * count;
  }
  return cost;
}