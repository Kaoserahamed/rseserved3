import { test } from "node:test";
import assert from "node:assert/strict";
import { Game } from "../src/game.js";
import { MemoryStorage } from "../src/core/save.js";
import { makeBuilding } from "../src/world/village.js";

// End-to-end: build a village, train, raid a generated opponent, resolve, get rewards.
test("full game loop: village -> army -> raid -> results", () => {
  const game = new Game(new MemoryStorage());
  game.newGame();
  const v = game.village;
  v.keepLevel = 8;
  v.wallet = { ember: 1e9, ore: 1e9, void: 1e9 };
  // Setup a real village.
  v.buildings.push(makeBuilding(v.nextId++, "builders_hut", 0, 0, 0, 1));
  v.buildings.push(makeBuilding(v.nextId++, "keep", 10, 10, 0, 3));
  v.buildings.push(makeBuilding(v.nextId++, "barracks", 20, 20, 0, 2));
  v.buildings.push(makeBuilding(v.nextId++, "warcamp", 25, 20, 0, 2));
  v.buildings.push(makeBuilding(v.nextId++, "watchtower", 15, 10, 0, 2));
  v.army = { raider: 10, slinger: 4 };

  game.refreshOpponents();
  assert.ok(game.opponents.length > 0);
  const start = game.startBattle(game.opponents[0]);
  assert.equal(start.ok, true);
  assert.equal(game.battle != null, true);

  // Deploy everything near the middle.
  let t = v.lastTick;
  for (const type of Object.keys(game.battle.deployPool)) {
    let n = game.battle.deployPool[type];
    let i = 0;
    while (n-- > 0) {
      game.deploy(type, 18 + (i % 5), 18 + ((i / 5) | 0));
      i++;
    }
  }

  // Advance 5s per step until battle resolves.
  for (let step = 0; step < 80 && game.battle; step++) {
    t += 5000;
    game.update(t);
  }
  assert.equal(game.battle, null, "battle should finish");
  assert.ok(game.lastResult, "result recorded");
  assert.equal(typeof game.lastResult.win, "boolean");
  assert.ok(game.lastResult.destruction >= 0 && game.lastResult.destruction <= 1);
});

test("save persists across Game instances", () => {
  const storage = new MemoryStorage();
  const g1 = new Game(storage);
  g1.newGame();
  g1.village.keepLevel = 4;
  g1.village.wallet.ember = 4321;
  g1.save();

  const g2 = new Game(storage);
  g2.load();
  assert.equal(g2.village.keepLevel, 4);
  assert.equal(g2.village.wallet.ember, 4321);
});