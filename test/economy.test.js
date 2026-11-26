import { test } from "node:test";
import assert from "node:assert/strict";
import { richVillage, addB } from "./helpers.js";
import { capacity, spend, canAfford, addResources, tickProduction, collect, lootProfile } from "../src/world/economy.js";
import { BASE_CAP, PROTECT_RATIO } from "../src/core/config.js";

test("base capacity applies with no vaults", () => {
  const v = richVillage();
  assert.equal(capacity(v, "ember"), BASE_CAP);
});

test("vaults increase capacity", () => {
  const v = richVillage();
  addB(v, "ember_vault", 0, 0, 3);
  assert.ok(capacity(v, "ember") > BASE_CAP);
});

test("spend is atomic and never negative", () => {
  const v = richVillage();
  v.wallet = { ember: 100, ore: 0, void: 0 };
  const bad = spend(v, { ember: 200 });
  assert.equal(bad.ok, false);
  assert.equal(v.wallet.ember, 100); // unchanged
  const ok = spend(v, { ember: 40 });
  assert.equal(ok.ok, true);
  assert.equal(v.wallet.ember, 60);
});

test("canAfford respects all resources", () => {
  const v = richVillage();
  v.wallet = { ember: 100, ore: 100, void: 0 };
  assert.equal(canAfford(v, { ember: 50, ore: 50, void: 0 }), true);
  assert.equal(canAfford(v, { void: 1 }), false);
});

test("production is capped by buffer", () => {
  const v = richVillage();
  const mine = addB(v, "ember_mine", 0, 0, 1);
  for (let i = 0; i < 100000; i++) tickProduction(v, 1);
  // buffer should be at bufferCap(1) = 400
  assert.ok(mine.buffer <= 400 + 1e-6);
  assert.ok(mine.buffer > 399);
});

test("collect moves buffer to wallet within capacity", () => {
  const v = richVillage();
  v.wallet = { ember: 0, ore: 0, void: 0 };
  const mine = addB(v, "ember_mine", 0, 0, 1);
  mine.buffer = 300;
  const got = collect(v, mine);
  assert.equal(got, 300);
  assert.equal(v.wallet.ember, 300);
  assert.equal(mine.buffer, 0);
});

test("addResources clamps to capacity", () => {
  const v = richVillage();
  v.wallet = { ember: 0, ore: 0, void: 0 };
  const cap = capacity(v, "ember");
  addResources(v, { ember: cap * 5 });
  assert.equal(v.wallet.ember, cap);
});

test("lootProfile splits protected vs at-risk", () => {
  const v = richVillage();
  v.wallet = { ember: 1000, ore: 0, void: 0 };
  const p = lootProfile(v);
  assert.equal(p.ember.protected, Math.floor(1000 * PROTECT_RATIO));
  assert.equal(p.ember.atRisk, 1000 - p.ember.protected);
});