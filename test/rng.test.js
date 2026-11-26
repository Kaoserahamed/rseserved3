import { test } from "node:test";
import assert from "node:assert/strict";
import { RNG, hashSeed } from "../src/core/rng.js";

test("RNG is deterministic for the same seed", () => {
  const a = new RNG("hello");
  const b = new RNG("hello");
  for (let i = 0; i < 50; i++) assert.equal(a.next(), b.next());
});

test("different seeds diverge", () => {
  const a = new RNG(1);
  const b = new RNG(2);
  assert.notEqual(a.next(), b.next());
});

test("range and int respect bounds", () => {
  const r = new RNG(42);
  for (let i = 0; i < 1000; i++) {
    const f = r.range(5, 10);
    assert.ok(f >= 5 && f < 10);
    const n = r.int(1, 6);
    assert.ok(n >= 1 && n <= 6 && Number.isInteger(n));
  }
});

test("hashSeed is stable", () => {
  assert.equal(hashSeed("abc"), hashSeed("abc"));
  assert.notEqual(hashSeed("abc"), hashSeed("abd"));
});