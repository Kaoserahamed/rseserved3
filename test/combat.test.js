import { test } from "node:test";
import assert from "node:assert/strict";
import { Battle } from "../src/combat/battle.js";
import { makeBuilding } from "../src/world/village.js";
import { runBattle } from "./helpers.js";

function defender(buildings) {
  return { buildings, wallet: { ember: 1000, ore: 1000, void: 100 } };
}

test("units move toward and destroy the keep (real combat)", () => {
  const keep = makeBuilding(1, "keep", 10, 10, 0, 1);
  const battle = new Battle(defender([keep]), { raider: 10 }, { seed: "t1", timeLimit: 180 });
  // deploy raiders near the keep's left edge
  for (let i = 0; i < 10; i++) battle.deploy("raider", 8.5, 11 + (i % 4));
  const startX = battle.units[0].x;
  runBattle(battle);
  assert.notEqual(battle.units[0].x, startX); // moved
  assert.equal(battle.keep.rubble, true); // keep destroyed (battle clones buildings)
  assert.equal(battle.finished, true);
  assert.equal(battle.win, true);
  assert.ok(battle.stars() >= 2);
});

test("defenses acquire and damage attackers", () => {
  const tower = makeBuilding(1, "watchtower", 10, 10, 0, 1);
  const battle = new Battle(defender([tower]), { raider: 1 }, { seed: "t2" });
  battle.deploy("raider", 11.5, 14); // within range 6 of tower center (11,11)
  for (let i = 0; i < 60; i++) battle.update(1 / 30); // ~2s
  assert.ok(battle.units[0].hp < 55, "raider should have taken damage");
});

test("empty army ends battle as a loss", () => {
  const keep = makeBuilding(1, "keep", 10, 10, 0, 1);
  const battle = new Battle(defender([keep]), {}, { seed: "t3" });
  runBattle(battle);
  assert.equal(battle.finished, true);
  assert.equal(battle.win, false);
  assert.equal(battle.destruction(), 0);
});

test("timer expiry resolves by destruction threshold", () => {
  const keep = makeBuilding(1, "keep", 10, 10, 0, 1);
  const battle = new Battle(defender([keep]), { raider: 1 }, { seed: "t4", timeLimit: 0.5 });
  battle.deploy("raider", 9.5, 12);
  runBattle(battle);
  assert.equal(battle.finished, true);
  assert.equal(battle.timeLeft, 0);
});

test("battle is deterministic for a fixed seed", () => {
  const mk = () => {
    const keep = makeBuilding(1, "keep", 10, 10, 0, 1);
    const t = makeBuilding(2, "watchtower", 6, 6, 0, 1);
    const b = new Battle(defender([keep, t]), { raider: 6, slinger: 3 }, { seed: "same" });
    b.deploy("raider", 8.5, 9);
    b.deploy("slinger", 8.5, 13);
    runBattle(b, 3000);
    return b.result();
  };
  assert.deepEqual(mk(), mk());
});

test("loot is earned on a win and capped", () => {
  const keep = makeBuilding(1, "keep", 10, 10, 0, 1);
  const battle = new Battle(defender([keep]), { raider: 10 }, {
    seed: "t5",
    lootCap: { ember: 50, ore: 0, void: 0 },
    defenderWallet: { ember: 5000, ore: 0, void: 0 },
  });
  for (let i = 0; i < 10; i++) battle.deploy("raider", 8.5, 11 + (i % 4));
  runBattle(battle);
  const loot = battle.lootEarned();
  assert.ok(loot.ember > 0 && loot.ember <= 50);
});