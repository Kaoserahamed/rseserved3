import { test } from "node:test";
import assert from "node:assert/strict";
import { richVillage, addB } from "./helpers.js";
import { armyCap, train, canTrain, tickQueue, cancelQueued, dismiss, usedHousing } from "../src/world/army.js";

function withArmy() {
  const v = richVillage();
  v.keepLevel = 8; // unlock all troops for tests
  addB(v, "barracks", 0, 0, 1);
  addB(v, "warcamp", 5, 5, 1); // cap 8
  return v;
}

test("army cap from warcamp", () => {
  const v = withArmy();
  assert.equal(armyCap(v), 8);
});

test("cannot train without barracks", () => {
  const v = richVillage();
  addB(v, "warcamp", 0, 0, 1);
  const r = canTrain(v, "raider", 1);
  assert.equal(r.reason, "no_barracks");
});

test("capacity enforced", () => {
  const v = withArmy();
  const r = train(v, "raider", 10); // 10 housing > 8
  assert.equal(r.ok, false);
  assert.equal(r.reason, "capacity");
});

test("training queue completes into army", () => {
  const v = withArmy();
  assert.equal(train(v, "raider", 3).ok, true);
  assert.equal(v.queue.length, 3);
  assert.equal((v.army.raider || 0), 0);
  for (let i = 0; i < 10; i++) tickQueue(v, 1); // 3s each
  assert.equal(v.army.raider, 3);
  assert.equal(v.queue.length, 0);
});

test("cancel refunds full cost", () => {
  const v = withArmy();
  const oreBefore = v.wallet.ore;
  train(v, "slinger", 2);
  const oreAfterTrain = v.wallet.ore;
  assert.ok(oreAfterTrain < oreBefore);
  const r = cancelQueued(v, 0);
  assert.equal(r.ok, true);
  assert.equal(v.wallet.ore, oreAfterTrain + 30); // slinger costs 30 ore
});

test("dismiss frees capacity without refund", () => {
  const v = withArmy();
  train(v, "raider", 3);
  for (let i = 0; i < 10; i++) tickQueue(v, 1);
  const ore = v.wallet.ore;
  assert.equal(dismiss(v, "raider", 1).ok, true);
  assert.equal(v.army.raider, 2);
  assert.equal(v.wallet.ore, ore); // no refund
});

test("usedHousing counts army + queue", () => {
  const v = withArmy();
  train(v, "raider", 2);
  assert.equal(usedHousing(v), 2);
});