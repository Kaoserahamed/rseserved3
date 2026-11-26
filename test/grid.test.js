import { test } from "node:test";
import assert from "node:assert/strict";
import { footprint, canPlaceAt, buildOccupancy, cellsOf } from "../src/world/grid.js";
import { buildingDef } from "../src/data/buildings.js";

test("footprint swaps on 90/270 rotation", () => {
  const def = buildingDef("cannon"); // 2x2 -> square, use non-square? all are square except none
  // Use a synthetic non-square via wall? all defs are square; test swap logic directly:
  const fake = { w: 3, h: 2 };
  assert.deepEqual(footprint(fake, 0), { w: 3, h: 2 });
  assert.deepEqual(footprint(fake, 90), { w: 2, h: 3 });
  assert.deepEqual(footprint(fake, 180), { w: 3, h: 2 });
  assert.deepEqual(footprint(fake, 270), { w: 2, h: 3 });
});

test("canPlaceAt rejects overlap", () => {
  const occ = new Set(["2,2", "2,3", "3,2", "3,3"]);
  const r = canPlaceAt(occ, 2, 2, 2, 2);
  assert.equal(r.ok, false);
  assert.equal(r.reason, "overlap");
});

test("canPlaceAt rejects out of bounds", () => {
  const occ = new Set();
  const r = canPlaceAt(occ, -1, 0, 2, 2, 40, 40);
  assert.equal(r.reason, "out_of_bounds");
  const r2 = canPlaceAt(occ, 39, 39, 2, 2, 40, 40);
  assert.equal(r2.reason, "out_of_bounds");
});

test("canPlaceAt accepts free area", () => {
  const occ = buildOccupancy([]);
  assert.equal(canPlaceAt(occ, 0, 0, 2, 2).ok, true);
});

test("cellsOf enumerates footprint", () => {
  assert.deepEqual(cellsOf(0, 0, 2, 2), [[0, 0], [1, 0], [0, 1], [1, 1]]);
});