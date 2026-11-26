// Procedural opponent village generator. Produces VALID, non-overlapping villages.
// Opponents are SIMULATED (clearly labeled); the OpponentSource seam allows a real backend later.
import { RNG } from "../core/rng.js";
import { buildingDef } from "../data/buildings.js";
import { footprint, buildOccupancy, canPlaceAt } from "../world/grid.js";
import { GRID_W, GRID_H } from "../core/config.js";
import { makeBuilding } from "../world/village.js";

const NAMES = [
  "Ashfen Hold",
  "Cinderwatch",
  "Emberfall Keep",
  "Slagmoor",
  "Pyrecliff",
  "Soothaven",
  "Charhold",
  "Flarewatch",
];

// Build one valid opponent village scaled to `keepLevel` (1..8).
export function generateOpponent(keepLevel = 1, seed = "opp") {
  const rng = new RNG(seed);
  const buildings = [];
  let nextId = 1;

  const tryPlace = (type, level, nearCenter = false) => {
    const def = buildingDef(type);
    for (let attempt = 0; attempt < 400; attempt++) {
      const rot = def.w === def.h ? 0 : rng.pick([0, 90]);
      const fp = footprint(def, rot);
      let gx;
      let gy;
      if (nearCenter) {
        gx = rng.int(Math.floor(GRID_W / 2 - 6), Math.floor(GRID_W / 2 + 2));
        gy = rng.int(Math.floor(GRID_H / 2 - 6), Math.floor(GRID_H / 2 + 2));
      } else {
        gx = rng.int(1, GRID_W - fp.w - 1);
        gy = rng.int(1, GRID_H - fp.h - 1);
      }
      const occ = buildOccupancy(buildings);
      if (canPlaceAt(occ, gx, gy, fp.w, fp.h).ok) {
        buildings.push(makeBuilding(nextId++, type, gx, gy, rot, level));
        return true;
      }
    }
    return false;
  };

  // Keep at center.
  tryPlace("keep", keepLevel, true);
  // Resource collectors scale with level.
  const mines = Math.min(4, 1 + Math.floor(keepLevel / 2));
  for (let i = 0; i < mines; i++) tryPlace(rng.pick(["ember_mine", "ore_quarry"]), Math.max(1, keepLevel - 1));
  // Storages.
  if (keepLevel >= 2) {
    tryPlace("ember_vault", Math.max(1, keepLevel - 2));
    tryPlace("ore_vault", Math.max(1, keepLevel - 2));
  }
  // Army.
  if (keepLevel >= 3) {
    tryPlace("barracks", Math.max(1, keepLevel - 2));
    tryPlace("warcamp", Math.max(1, keepLevel - 2));
  }
  // Defenses scale strongly with level.
  const defCount = Math.min(8, keepLevel + 1);
  const defPool = ["watchtower"];
  if (keepLevel >= 3) defPool.push("cannon");
  if (keepLevel >= 5) defPool.push("mortar");
  for (let i = 0; i < defCount; i++) {
    tryPlace(rng.pick(defPool), Math.max(1, keepLevel - 1));
  }
  // Void economy at higher tiers.
  if (keepLevel >= 4) tryPlace("void_well", Math.max(1, keepLevel - 3));
  if (keepLevel >= 4) tryPlace("void_vault", Math.max(1, keepLevel - 3));
  // Walls: a partial ring of segments.
  const wallCount = Math.min(24, keepLevel * 4);
  for (let i = 0; i < wallCount; i++) tryPlace("wall", 1);

  // Loot scales with keep level.
  const tier = keepLevel;
  const wallet = {
    ember: 200 + tier * 350 + rng.int(0, 200),
    ore: 200 + tier * 350 + rng.int(0, 200),
    void: tier >= 4 ? 20 + tier * 20 + rng.int(0, 30) : 0,
  };

  return {
    name: rng.pick(NAMES),
    keepLevel,
    trophies: tier * 200 + rng.int(0, 150),
    buildings,
    wallet,
    simulated: true,
  };
}