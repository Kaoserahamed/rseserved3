import { test } from "node:test";
import assert from "node:assert/strict";
import { richVillage, addB } from "./helpers.js";
import {
  placeBuilding,
  moveBuilding,
  rotateBuilding,
  storeBuilding,
  retrieveBuilding,
  upgradeBuilding,
  upgradeKeep,
  tickVillage,
  canPlaceBuilding,
  buildersFree,
  buildersTotal,
} from "../src/world/village.js";

function withHut() {
  const v = richVillage();
  addB(v, "builders_hut", 0, 0, 1);
  return v;
}

test("cannot place locked building", () => {
  const v = withHut();
  const r = canPlaceBuilding(v, "void_well", 5, 5, 0);
  assert.equal(r.ok, false);
  assert.equal(r.reason, "locked");
});

test("place valid building succeeds and charges resources", () => {
  const v = withHut();
  const before = v.wallet.ore;
  const r = placeBuilding(v, "ember_mine", 5, 5, 0, 1000);
  assert.equal(r.ok, true);
  assert.ok(v.wallet.ore < before || v.wallet.ember < before);
  assert.ok(v.buildings.some((b) => b.type === "ember_mine"));
});

test("overlap rejected", () => {
  const v = withHut();
  placeBuilding(v, "ember_mine", 5, 5, 0, 1000);
  tickVillage(v, 1000 + 10000, 0); // free builder
  const r = placeBuilding(v, "ore_quarry", 5, 5, 0, 20000);
  assert.equal(r.ok, false);
  assert.equal(r.reason, "overlap");
});

test("out of bounds rejected", () => {
  const v = withHut();
  const r = placeBuilding(v, "ember_mine", -1, -1, 0, 1000);
  assert.equal(r.reason, "out_of_bounds");
});

test("no free builder blocks second build", () => {
  const v = withHut();
  const r1 = placeBuilding(v, "ember_mine", 5, 5, 0, 1000);
  assert.equal(r1.ok, true);
  const r2 = placeBuilding(v, "ore_quarry", 10, 10, 0, 1000);
  assert.equal(r2.reason, "no_builder");
});

test("move building validates destination", () => {
  const v = withHut();
  const b = placeBuilding(v, "ember_mine", 5, 5, 0, 1000).building;
  tickVillage(v, 20000, 0); // complete construction
  const ok = moveBuilding(v, b.id, 8, 8, 20000);
  assert.equal(ok.ok, true);
  assert.equal(b.gx, 8);
  // move onto hut (0,0) -> overlap
  const bad = moveBuilding(v, b.id, 0, 0, 20000);
  assert.equal(bad.reason, "overlap");
});

test("store and retrieve building", () => {
  const v = withHut();
  const b = placeBuilding(v, "ember_mine", 5, 5, 0, 1000).building;
  tickVillage(v, 20000, 0);
  assert.equal(storeBuilding(v, b.id).ok, true);
  assert.equal(b.stored, true);
  const r = retrieveBuilding(v, b.id, 12, 12, 20000);
  assert.equal(r.ok, true);
  assert.equal(b.stored, false);
});

test("upgrade completes after timer and raises level", () => {
  const v = withHut();
  const b = placeBuilding(v, "ember_mine", 5, 5, 0, 1000).building;
  tickVillage(v, 20000, 0); // finish initial build -> builder free
  const up = upgradeBuilding(v, b.id, 20000);
  assert.equal(up.ok, true);
  assert.equal(b.level, 1);
  assert.ok(b.constructionEndsAt > 20000);
  tickVillage(v, 40000, 0); // after 7s upgrade
  assert.equal(b.level, 2);
  assert.equal(b.constructionEndsAt, 0);
});

test("upgrade blocked at max level", () => {
  const v = withHut();
  const b = addB(v, "builders_hut", 0, 0, 1); // maxLevel 1
  // builders_hut maxLevel 1
  const up = upgradeBuilding(v, b.id, 1000);
  assert.equal(up.reason, "max_level");
});

test("keep upgrade raises keep level", () => {
  const v = withHut();
  const keep = addB(v, "keep", 20, 20, 1);
  v.keepLevel = 1;
  // give resources
  const r = upgradeKeep(v, 1000);
  assert.equal(r.ok, true);
  assert.equal(v.keepLevel, 2);
  assert.ok(keep.pendingLevel === 2);
});

test("builders count capped and tracked", () => {
  const v = richVillage();
  assert.equal(buildersTotal(v), 0);
  addB(v, "builders_hut", 0, 0);
  addB(v, "builders_hut", 2, 0);
  assert.equal(buildersTotal(v), 2);
  assert.equal(buildersFree(v, 1000), 2);
});