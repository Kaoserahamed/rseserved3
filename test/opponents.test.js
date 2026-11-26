import { test } from "node:test";
import assert from "node:assert/strict";
import { generateOpponent } from "../src/opponents/generator.js";
import { opponentSource } from "../src/opponents/matchmaking.js";
import { buildingDef } from "../src/data/buildings.js";
import { footprint } from "../src/world/grid.js";
import { GRID_W, GRID_H } from "../src/core/config.js";

function assertValidVillage(opp) {
  const occ = new Set();
  assert.ok(opp.buildings.length > 0, "has buildings");
  assert.ok(opp.buildings.some((b) => b.type === "keep"), "has a keep");
  for (const b of opp.buildings) {
    const def = buildingDef(b.type);
    const fp = footprint(def, b.rotation || 0);
    assert.ok(b.gx >= 0 && b.gy >= 0, "non-negative origin");
    assert.ok(b.gx + fp.w <= GRID_W && b.gy + fp.h <= GRID_H, "in bounds");
    for (let y = 0; y < fp.h; y++) {
      for (let x = 0; x < fp.w; x++) {
        const key = `${b.gx + x},${b.gy + y}`;
        assert.ok(!occ.has(key), "no overlap at " + key);
        occ.add(key);
      }
    }
  }
}

test("generated opponent is valid at every tier", () => {
  for (let lvl = 1; lvl <= 8; lvl++) {
    const opp = generateOpponent(lvl, "seed-" + lvl);
    assertValidVillage(opp);
    assert.equal(opp.keepLevel, lvl);
    assert.equal(opp.simulated, true);
  }
});

test("higher tiers have more/stronger defenses", () => {
  const low = generateOpponent(1, "a");
  const high = generateOpponent(8, "b");
  const defCount = (o) => o.buildings.filter((b) => buildingDef(b.type).category === "defense").length;
  assert.ok(defCount(high) >= defCount(low));
});

test("matchmaking returns requested count near player level", () => {
  const list = opponentSource.getOpponents(4, 3, "mm");
  assert.equal(list.length, 3);
  for (const o of list) assert.ok(Math.abs(o.keepLevel - 4) <= 1);
});

test("generation is deterministic per seed", () => {
  const a = generateOpponent(5, "same");
  const b = generateOpponent(5, "same");
  assert.deepEqual(a.buildings, b.buildings);
});