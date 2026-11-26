import { test } from "node:test";
import assert from "node:assert/strict";
import { SaveSystem, MemoryStorage, SAVE_VERSION } from "../src/core/save.js";
import { createVillage } from "../src/world/village.js";

test("save/load round trip preserves data", () => {
  const storage = new MemoryStorage();
  const saves = new SaveSystem(storage);
  const v = createVillage();
  v.keepLevel = 3;
  v.wallet = { ember: 1234, ore: 567, void: 89 };
  saves.save({ village: v });

  const loaded = saves.load();
  assert.equal(loaded.village.keepLevel, 3);
  assert.equal(loaded.village.wallet.ember, 1234);
  assert.equal(loaded.version, SAVE_VERSION);
});

test("load returns null when empty", () => {
  const saves = new SaveSystem(new MemoryStorage());
  assert.equal(saves.load(), null);
});

test("corrupt save is quarantined and returns null", () => {
  const storage = new MemoryStorage();
  storage.setItem("cinderhold.save", "{not valid json");
  const saves = new SaveSystem(storage);
  assert.equal(saves.load(), null);
  assert.ok(storage.getItem("cinderhold.save.corrupt"));
  assert.equal(storage.getItem("cinderhold.save"), null);
});

test("clear removes save", () => {
  const storage = new MemoryStorage();
  const saves = new SaveSystem(storage);
  saves.save({ village: createVillage() });
  saves.clear();
  assert.equal(saves.load(), null);
});