// Game orchestration: simulation tick, battle lifecycle, rewards, persistence.
// Renderer-agnostic; usable headless in tests and by the browser UI.
import { SaveSystem, browserStorage } from "./core/save.js";
import { bus } from "./core/eventbus.js";
import { createVillage, tickVillage } from "./world/village.js";
import { tickQueue } from "./world/army.js";
import { collectAll, addResources, capacity, lootProfile } from "./world/economy.js";
import { Battle } from "./combat/battle.js";
import { opponentSource } from "./opponents/matchmaking.js";

export class Game {
  constructor(storage = browserStorage()) {
    this.storage = storage;
    this.saves = new SaveSystem(storage);
    this.village = null;
    this.battle = null;
    this.lastResult = null;
    this.opponents = [];
  }

  newGame() {
    this.village = createVillage();
    this.village.lastTick = Date.now();
    this.battle = null;
    this.lastResult = null;
    this.save();
    bus.emit("newgame", this.village);
    return this.village;
  }

  load() {
    const data = this.saves.load();
    if (!data || !data.village) {
      return this.newGame();
    }
    this.village = data.village;
    // Ensure fields exist (forward-compat).
    this.village.settings = this.village.settings || { sound: true };
    this.village.queue = this.village.queue || [];
    this.village.army = this.village.army || {};
    this.village.lastTick = Date.now();
    bus.emit("load", this.village);
    return this.village;
  }

  save() {
    if (!this.village) return;
    // Never persist mid-battle.
    if (this.battle) return;
    this.saves.save({ village: this.village });
  }

  reset() {
    this.saves.clear();
    return this.newGame();
  }

  // Real-time tick. now in ms.
  update(now = Date.now()) {
    if (!this.village) return;
    let dt = (now - (this.village.lastTick || now)) / 1000;
    if (!isFinite(dt) || dt < 0) dt = 0;
    dt = Math.min(dt, 5); // clamp huge background gaps
    this.village.lastTick = now;

    tickVillage(this.village, now, dt);
    tickQueue(this.village, dt);

    if (this.battle) {
      // Sub-step for stability.
      const step = 1 / 30;
      let remaining = dt;
      let guard = 0;
      while (remaining > 0 && guard++ < 600 && !this.battle.finished) {
        const d = Math.min(step, remaining);
        this.battle.update(d);
        remaining -= d;
      }
      if (this.battle.finished) this._completeBattle();
    }
  }

  refreshOpponents() {
    this.opponents = opponentSource.getOpponents(this.village.keepLevel, 3, `mm-${Date.now()}`);
    return this.opponents;
  }

  startBattle(opponent) {
    if (this.battle) return { ok: false, reason: "in_battle" };
    const army = { ...this.village.army };
    if (Object.values(army).reduce((a, b) => a + b, 0) === 0) {
      return { ok: false, reason: "no_army" };
    }
    const lootCap = {
      ember: capacity(this.village, "ember"),
      ore: capacity(this.village, "ore"),
      void: capacity(this.village, "void"),
    };
    this.battle = new Battle(opponent, army, {
      seed: `raid-${Date.now()}`,
      lootCap,
      defenderWallet: opponent.wallet,
    });
    // Commit the warband (consumed on raid).
    this.village.army = {};
    this._currentOpponent = opponent;
    bus.emit("battle_start", this.battle);
    return { ok: true };
  }

  deploy(type, x, y) {
    if (!this.battle) return { ok: false, reason: "no_battle" };
    return this.battle.deploy(type, x, y);
  }

  endBattleNow() {
    if (this.battle && !this.battle.finished) {
      // Force resolve by timer.
      this.battle.timeLeft = 0;
      this.battle.update(0.0001);
    }
    if (this.battle && this.battle.finished) this._completeBattle();
  }

  _completeBattle() {
    const result = this.battle.result();
    const opp = this._currentOpponent;
    if (result.win) {
      addResources(this.village, result.loot);
      this.village.trophies += 30;
    } else {
      this.village.trophies = Math.max(0, this.village.trophies - 10);
    }
    result.opponent = opp ? opp.name : "Unknown";
    this.lastResult = result;
    this.battle = null;
    this._currentOpponent = null;
    this.save();
    bus.emit("battle_end", result);
    return result;
  }

  // Simulate being raided (defense). Returns a summary; applies at-risk losses.
  simulateRaid(seed = "defense") {
    const atRiskBefore = lootProfile(this.village);
    // Build a plausible attacker army from a generated opponent tier.
    const opp = opponentSource.getOpponents(this.village.keepLevel, 1, seed)[0];
    const atk = { raider: 8, slinger: 4 };
    const battle = new Battle(this.village, atk, { seed, defenderWallet: this.village.wallet, lootCap: { ember: 1e9, ore: 1e9, void: 1e9 } });
    let guard = 0;
    while (!battle.finished && guard++ < 20000) battle.update(1 / 30);
    const res = battle.result();
    if (res.win) {
      // Attacker won: steal at-risk (already protected ratio applied in lootEarned).
      const stolen = res.loot;
      for (const r of ["ember", "ore", "void"]) {
        this.village.wallet[r] = Math.max(0, this.village.wallet[r] - stolen[r]);
      }
    }
    const summary = {
      raided: res.win,
      destruction: res.destruction,
      stolen: res.win ? res.loot : { ember: 0, ore: 0, void: 0 },
      protected: atRiskBefore,
      opponent: opp.name,
    };
    this.save();
    bus.emit("raided", summary);
    return summary;
  }

  collectAll() {
    const got = collectAll(this.village);
    this.save();
    bus.emit("collect", got);
    return got;
  }
}