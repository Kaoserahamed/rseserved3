// Real-time battle simulation. Renderer-agnostic and deterministic (seeded RNG).
// Units actually move, acquire targets, attack, take damage, and die; defenses fire projectiles.
import { buildingDef, defenseStats } from "../data/buildings.js";
import { troopDef } from "../data/troops.js";
import { footprint } from "../world/grid.js";
import { RNG } from "../core/rng.js";
import { BATTLE_TIME, WIN_DESTRUCTION, GRID_W, GRID_H, PROTECT_RATIO, LOOT_TAKE } from "../core/config.js";

const BASE_HP = {
  keep: 2200,
  defense: 420,
  resource: 300,
  storage: 520,
  army: 420,
  wall: 900,
  builder: 220,
};

function buildingMaxHp(def, level) {
  const base = BASE_HP[def.category] || 300;
  return Math.round(base * (1 + 0.22 * (level - 1)));
}

function rectDist(px, py, b) {
  // distance from point to building footprint rect (0 if inside)
  const x2 = b.gx + b.w;
  const y2 = b.gy + b.h;
  const dx = Math.max(b.gx - px, 0, px - x2);
  const dy = Math.max(b.gy - py, 0, py - y2);
  return Math.hypot(dx, dy);
}

function rectCenter(b) {
  return { x: b.gx + b.w / 2, y: b.gy + b.h / 2 };
}

export class Battle {
  constructor(defenderVillage, attackerArmy, opts = {}) {
    this.rng = new RNG(opts.seed || "battle");
    this.timeLeft = opts.timeLimit || BATTLE_TIME;
    this.elapsed = 0;
    this.finished = false;
    this.win = false;

    this.buildings = [];
    this.totalFootprint = 0;
    for (const b of defenderVillage.buildings) {
      if (b.stored) continue;
      const def = buildingDef(b.type);
      const fp = footprint(def, b.rotation || 0);
      const hp = buildingMaxHp(def, b.level || 1);
      const rt = {
        id: b.id,
        type: b.type,
        category: def.category,
        gx: b.gx,
        gy: b.gy,
        w: fp.w,
        h: fp.h,
        level: b.level || 1,
        hp,
        maxHp: hp,
        rubble: false,
        cooldown: 0,
        defense: def.defense ? defenseStats(def, b.level || 1) : null,
      };
      this.buildings.push(rt);
      this.totalFootprint += fp.w * fp.h;
    }
    this.keep = this.buildings.find((b) => b.category === "keep") || null;

    // Deployable pool from the attacker's trained army.
    this.deployPool = { ...attackerArmy };
    this.units = [];
    this.projectiles = [];
    this.destroyedFootprint = 0;
    this.lootCap = opts.lootCap || { ember: 0, ore: 0, void: 0 };
    this.defenderWallet = opts.defenderWallet
      ? { ...opts.defenderWallet }
      : { ember: 0, ore: 0, void: 0 };
    this._nextUnitId = 1;
  }

  canDeploy(type) {
    return (this.deployPool[type] || 0) > 0 && !this.finished;
  }

  deploy(type, x, y) {
    if (!this.canDeploy(type)) return { ok: false, reason: "none" };
    if (x < 0 || y < 0 || x > GRID_W || y > GRID_H) return { ok: false, reason: "oob" };
    const def = troopDef(type);
    this.deployPool[type]--;
    this.units.push({
      id: this._nextUnitId++,
      type,
      x,
      y,
      hp: def.hp,
      maxHp: def.hp,
      cd: 0,
      target: null,
      state: "moving",
      color: def.color,
    });
    return { ok: true };
  }

  aliveUnits() {
    return this.units.filter((u) => u.hp > 0);
  }

  deployableRemaining() {
    return Object.values(this.deployPool).reduce((a, b) => a + b, 0);
  }

  _acquireTarget(unit) {
    const def = troopDef(unit.type);
    const alive = this.buildings.filter((b) => !b.rubble);
    if (alive.length === 0) return null;
    let pool = alive;
    if (def.preferred === "defense") {
      const defs = alive.filter((b) => b.category === "defense");
      if (defs.length) pool = defs;
    }
    // nearest by rect distance
    let best = null;
    let bestD = Infinity;
    for (const b of pool) {
      const d = rectDist(unit.x, unit.y, b);
      if (d < bestD) {
        bestD = d;
        best = b;
      }
    }
    return best;
  }

  _moveUnit(unit, target, dt) {
    const def = troopDef(unit.type);
    const c = rectCenter(target);
    let dx = c.x - unit.x;
    let dy = c.y - unit.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const step = def.speed * dt;
    let nx = unit.x + dx * step;
    let ny = unit.y + dy * step;

    // Wall blocking with slide.
    if (this._blocked(nx, ny)) {
      if (!this._blocked(nx, unit.y)) {
        ny = unit.y;
      } else if (!this._blocked(unit.x, ny)) {
        nx = unit.x;
      } else {
        nx = unit.x;
        ny = unit.y;
      }
    }
    unit.x = Math.max(0, Math.min(GRID_W, nx));
    unit.y = Math.max(0, Math.min(GRID_H, ny));
  }

  _blocked(x, y) {
    for (const b of this.buildings) {
      if (b.rubble) continue;
      if (b.category !== "wall") continue;
      if (x >= b.gx && x <= b.gx + b.w && y >= b.gy && y <= b.gy + b.h) return true;
    }
    return false;
  }

  _damage(target, dmg, splash) {
    if (target.rubble) return;
    target.hp -= dmg;
    if (splash && splash > 0) {
      const c = rectCenter(target);
      for (const b of this.buildings) {
        if (b === target || b.rubble) continue;
        const bc = rectCenter(b);
        if (Math.hypot(bc.x - c.x, bc.y - c.y) <= splash) {
          b.hp -= dmg * 0.5;
          if (b.hp <= 0) this._destroy(b);
        }
      }
    }
    if (target.hp <= 0) this._destroy(target);
  }

  _destroy(b) {
    if (b.rubble) return;
    b.rubble = true;
    b.hp = 0;
    this.destroyedFootprint += b.w * b.h;
    if (b === this.keep) {
      // keep destroyed -> immediate end handled in update
    }
  }

  _updateDefenses(dt) {
    for (const b of this.buildings) {
      if (!b.defense || b.rubble) continue;
      b.cooldown -= dt;
      if (b.cooldown > 0) continue;
      const stats = b.defense;
      const c = rectCenter(b);
      // acquire by priority
      const inRange = this.aliveUnits().filter((u) => {
        const d = Math.hypot(u.x - c.x, u.y - c.y);
        return d <= stats.range;
      });
      if (inRange.length === 0) continue;
      let target;
      if (stats.priority === "strong") {
        target = inRange.reduce((a, u) => (u.maxHp > a.maxHp ? u : a), inRange[0]);
      } else {
        target = inRange.reduce((a, u) => {
          const da = Math.hypot(u.x - c.x, u.y - c.y);
          const du = Math.hypot(a.x - c.x, a.y - c.y);
          return da < du ? u : a;
        }, inRange[0]);
      }
      b.cooldown = stats.hitSpeed;
      this.projectiles.push({
        x: c.x,
        y: c.y,
        targetId: target.id,
        speed: 10,
        dmg: stats.dmg,
        splash: stats.splash,
        color: "#ff7a3c",
      });
    }
  }

  _updateProjectiles(dt) {
    const keep = [];
    for (const p of this.projectiles) {
      const t = this.units.find((u) => u.id === p.targetId && u.hp > 0);
      if (!t) continue; // target gone
      const dx = t.x - p.x;
      const dy = t.y - p.y;
      const d = Math.hypot(dx, dy);
      const step = p.speed * dt;
      if (d <= step) {
        // hit
        t.hp -= p.dmg;
        if (p.splash > 0) {
          for (const u of this.aliveUnits()) {
            if (u === t) continue;
            if (Math.hypot(u.x - t.x, u.y - t.y) <= p.splash) u.hp -= p.dmg * 0.5;
          }
        }
        if (t.hp <= 0) t.hp = 0;
        continue;
      }
      p.x += (dx / d) * step;
      p.y += (dy / d) * step;
      keep.push(p);
    }
    this.projectiles = keep;
  }

  update(dt) {
    if (this.finished) return;
    this.elapsed += dt;
    this.timeLeft -= dt;

    // Units
    for (const u of this.units) {
      if (u.hp <= 0) continue;
      const def = troopDef(u.type);
      let target = u.target;
      if (!target || target.rubble) {
        target = this._acquireTarget(u);
        u.target = target;
      }
      if (!target) continue;
      const d = rectDist(u.x, u.y, target);
      if (d <= def.range) {
        u.state = "attacking";
        u.cd -= dt;
        if (u.cd <= 0) {
          u.cd = def.hitSpeed;
          this._damage(target, def.dmg, def.splash);
        }
      } else {
        u.state = "moving";
        this._moveUnit(u, target, dt);
      }
    }

    this._updateDefenses(dt);
    this._updateProjectiles(dt);

    // End conditions
    if (this.keep && this.keep.rubble) {
      this._finish(true);
      return;
    }
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      const d = this.destruction();
      this._finish(d >= WIN_DESTRUCTION);
      return;
    }
    if (this.aliveUnits().length === 0 && this.deployableRemaining() === 0) {
      this._finish(false);
    }
  }

  destruction() {
    if (this.totalFootprint === 0) return 0;
    return Math.max(0, Math.min(1, this.destroyedFootprint / this.totalFootprint));
  }

  _finish(win) {
    if (this.finished) return;
    this.finished = true;
    this.win = win;
  }

  stars() {
    const d = this.destruction();
    let s = 0;
    if (d >= 0.5) s++;
    if (this.keep && this.keep.rubble) s++;
    if (d >= 0.95) s++;
    return s;
  }

  // Loot earned = share of defender's at-risk wallet, capped by attacker's loot capacity.
  lootEarned() {
    const out = { ember: 0, ore: 0, void: 0 };
    if (!this.win) {
      // losers still keep a small consolation of what they destroyed? No loot on loss.
      return out;
    }
    for (const res of ["ember", "ore", "void"]) {
      const atRisk = Math.floor(this.defenderWallet[res] * (1 - PROTECT_RATIO));
      const take = Math.floor(atRisk * LOOT_TAKE);
      out[res] = Math.max(0, Math.min(take, this.lootCap[res] || 0));
    }
    return out;
  }

  result() {
    return {
      win: this.win,
      stars: this.stars(),
      destruction: this.destruction(),
      loot: this.lootEarned(),
      timeUsed: Math.min(this.elapsed, this.timeLeft + this.elapsed),
      destroyed: this.destroyedFootprint,
      total: this.totalFootprint,
    };
  }
}