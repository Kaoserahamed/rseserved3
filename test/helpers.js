// Shared test helpers (not a test file itself).
import { createVillage, makeBuilding } from "../src/world/village.js";

export function richVillage() {
  const v = createVillage();
  v.wallet = { ember: 1e9, ore: 1e9, void: 1e9 };
  return v;
}

export function addB(v, type, gx, gy, level = 1, rotation = 0) {
  const b = makeBuilding(v.nextId++, type, gx, gy, rotation, level);
  v.buildings.push(b);
  return b;
}

// Run a battle to completion (or maxSteps) at fixed dt.
export function runBattle(battle, maxSteps = 20000, dt = 1 / 30) {
  let steps = 0;
  while (!battle.finished && steps++ < maxSteps) battle.update(dt);
  return steps;
}