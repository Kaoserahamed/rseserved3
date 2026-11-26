import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isBuildingUnlocked,
  isTroopUnlocked,
  unlockLevelForBuilding,
  maxBuildingLevelAt,
  canUpgradeKeep,
  MAX_KEEP_LEVEL,
} from "../src/data/progression.js";
import { createVillage } from "../src/world/village.js";

test("buildings unlock at the right keep level", () => {
  assert.equal(isBuildingUnlocked("keep", 1), true);
  assert.equal(isBuildingUnlocked("watchtower", 1), false);
  assert.equal(isBuildingUnlocked("watchtower", 2), true);
  assert.equal(isBuildingUnlocked("mortar", 4), false);
  assert.equal(isBuildingUnlocked("mortar", 5), true);
  assert.equal(unlockLevelForBuilding("cannon"), 3);
});

test("troops unlock progressively", () => {
  assert.equal(isTroopUnlocked("raider", 1), true);
  assert.equal(isTroopUnlocked("slinger", 1), false);
  assert.equal(isTroopUnlocked("hexer", 6), true);
  assert.equal(isTroopUnlocked("hexer", 5), false);
});

test("max building level scales with keep", () => {
  assert.ok(maxBuildingLevelAt(1) <= maxBuildingLevelAt(4));
  assert.ok(maxBuildingLevelAt(8) >= maxBuildingLevelAt(1));
});

test("canUpgradeKeep gates at max", () => {
  const v = createVillage();
  v.keepLevel = MAX_KEEP_LEVEL;
  assert.equal(canUpgradeKeep(v).ok, false);
});

test("canUpgradeKeep allows at low level", () => {
  const v = createVillage();
  v.keepLevel = 1;
  const r = canUpgradeKeep(v);
  assert.equal(r.ok, true);
  assert.ok(r.cost && r.cost.ember > 0);
});