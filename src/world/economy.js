// Economy: capacities, production, collection, atomic transactions, loot split.
import { BASE_CAP, PROTECT_RATIO } from "../core/config.js";
import { buildingDef, storageCap, productionRate, bufferCap } from "../data/buildings.js";
import { splitLoot } from "../data/balance.js";

const RES = ["ember", "ore", "void"];

export function capacity(village, res) {
  let cap = BASE_CAP;
  for (const b of village.buildings) {
    if (b.stored) continue;
    const def = buildingDef(b.type);
    if (def.capacity && def.capacity.res === res) cap += storageCap(def, b.level);
  }
  return cap;
}

export function canAfford(village, cost) {
  for (const res of RES) {
    if ((cost[res] || 0) > (village.wallet[res] || 0)) return false;
  }
  return true;
}

// Atomic spend. Returns {ok, reason}. Never mutates on failure; never goes negative.
export function spend(village, cost) {
  if (!canAfford(village, cost)) return { ok: false, reason: "insufficient_resources" };
  for (const res of RES) village.wallet[res] -= cost[res] || 0;
  return { ok: true, reason: null };
}

// Add resources (rewards), clamped to capacity. Returns actually-added amounts.
export function addResources(village, amount) {
  const added = {};
  for (const res of RES) {
    const want = amount[res] || 0;
    const cap = capacity(village, res);
    const before = village.wallet[res];
    village.wallet[res] = Math.min(cap, before + want);
    added[res] = village.wallet[res] - before;
  }
  return added;
}

// Advance production by dt seconds. Mutates collector buffers.
export function tickProduction(village, dt) {
  for (const b of village.buildings) {
    if (b.stored) continue;
    const def = buildingDef(b.type);
    if (!def.produces) continue;
    const cap = bufferCap(def, b.level);
    const rate = productionRate(def, b.level);
    b.buffer = Math.min(cap, (b.buffer || 0) + rate * dt);
  }
}

// Collect one building's buffer into the wallet (clamped). Returns amount collected.
export function collect(village, building) {
  const def = buildingDef(building.type);
  if (!def.produces) return 0;
  const res = def.produces.res;
  const avail = Math.floor(building.buffer || 0);
  if (avail <= 0) return 0;
  const cap = capacity(village, res);
  const room = Math.max(0, cap - village.wallet[res]);
  const take = Math.min(avail, room);
  if (take <= 0) return 0;
  village.wallet[res] += take;
  building.buffer = (building.buffer || 0) - take;
  return take;
}

export function collectAll(village) {
  const summary = { ember: 0, ore: 0, void: 0 };
  for (const b of village.buildings) {
    if (b.stored) continue;
    const def = buildingDef(b.type);
    if (!def.produces) continue;
    summary[def.produces.res] += collect(village, b);
  }
  return summary;
}

// Loot split for a defender's wallet.
export function lootProfile(village) {
  const out = {};
  for (const res of RES) out[res] = splitLoot(village.wallet[res], PROTECT_RATIO);
  return out;
}

export { RES };