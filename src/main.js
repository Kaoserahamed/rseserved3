import { Game } from "./game.js";
import { Renderer } from "./render/renderer.js";
import { buildingDef, buildCost, upgradeCost } from "./data/buildings.js";
import { troopDef, troopList } from "./data/troops.js";
import { isBuildingUnlocked, unlockLevelForBuilding, isTroopUnlocked, unlockLevelForTroop, MAX_KEEP_LEVEL, keepLevelData } from "./data/progression.js";
import { canAfford } from "./world/economy.js";
import { buildersFree, buildersTotal } from "./world/village.js";
import { armyCap, usedHousing } from "./world/army.js";
import { GRID_W, GRID_H } from "./core/config.js";

const $ = (id) => document.getElementById(id);
const canvas = $("game");
const game = new Game();
game.load();
const renderer = new Renderer(canvas, game);

const ui = renderer.ui;
let selectedDeployType = null;
let hadBattle = false;

/* ---------- helpers ---------- */
function fmt(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 10_000) return (n / 1000).toFixed(1) + "k";
  return String(Math.floor(n));
}
function fmtCost(c) {
  const parts = [];
  if (c.ember) parts.push(`${fmt(c.ember)} Ember`);
  if (c.ore) parts.push(`${fmt(c.ore)} Ore`);
  if (c.void) parts.push(`${fmt(c.void)} Void`);
  return parts.join(" · ") || "Free";
}
function toast(msg, kind = "") {
  const el = document.createElement("div");
  el.className = "toast " + kind;
  el.textContent = msg;
  $("toasts").appendChild(el);
  setTimeout(() => el.remove(), 2200);
}
function openPanel(id) {
  closePanels();
  const p = $("panel-" + id);
  if (p) p.classList.remove("hidden");
  if (id === "army") renderArmy();
  if (id === "attack") renderAttack();
  if (id === "profile") renderProfile();
  if (id === "build") renderBuild();
  if (id === "settings") $("sound-toggle").checked = game.village.settings.sound;
}
function closePanels() {
  document.querySelectorAll(".panel").forEach((p) => p.classList.add("hidden"));
}
function cancelModes() {
  ui.placingType = null;
  ui.movingId = null;
  ui.ghost = null;
}

/* ---------- HUD ---------- */
function updateHud() {
  const v = game.village;
  const caps = {
    ember: capacitySafe("ember"),
    ore: capacitySafe("ore"),
    void: capacitySafe("void"),
  };
  for (const res of ["ember", "ore", "void"]) {
    $(res + "-val").textContent = fmt(v.wallet[res]);
    $(res + "-cap").textContent = "/" + fmt(caps[res]);
  }
  $("builders-chip").textContent = `Builders ${buildersTotal(v) - buildersFree(v, Date.now())}/${buildersTotal(v)}`;
  $("trophies-chip").textContent = `Trophies ${v.trophies}`;
  $("keep-chip").textContent = `Keep ${v.keepLevel}`;
}
function capacitySafe(res) {
  // avoid circular import cost; compute inline
  let cap = 500;
  for (const b of game.village.buildings) {
    if (b.stored) continue;
    const def = buildingDef(b.type);
    if (def.capacity && def.capacity.res === res) {
      cap += Math.round(def.capacity.baseCap * (1 + 0.6 * (b.level - 1)));
    }
  }
  return cap;
}

/* ---------- Build panel ---------- */
function renderBuild() {
  const list = $("build-list");
  list.innerHTML = "";
  const types = Object.keys(buildingDefAll());
  for (const type of types) {
    const def = buildingDef(type);
    if (!isBuildingUnlocked(type, game.village.keepLevel)) continue;
    const cost = buildCost(def, 1);
    const afford = canAfford(game.village, cost);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="swatch" style="background:${catColorSafe(def.category)}"></div>
      <div class="grow"><div class="nm">${def.name}</div><div class="sub">${def.w}×${def.h} · ${fmtCost(cost)}</div></div>
      <button class="btn small ${afford ? "primary" : ""}" ${afford ? "" : "disabled"}>Build</button>`;
    card.querySelector("button").onclick = () => {
      closePanels();
      ui.placingType = type;
      ui.movingId = null;
      ui.placingRotation = 0;
      toast(`Placing ${def.name} — tap the field`);
    };
    list.appendChild(card);
  }
}
function buildingDefAll() {
  // local import avoidance
  return BUILDING_TYPES;
}
import { BUILDINGS as BUILDING_TYPES } from "./data/buildings.js";
function catColorSafe(cat) {
  const map = { keep: "#c9483a", resource: "#4f8a5b", storage: "#b8863b", army: "#7a5c3e", defense: "#8a4a4a", wall: "#6a5a4a", builder: "#5b7a8a" };
  return map[cat] || "#888";
}

/* ---------- Army panel ---------- */
function renderArmy() {
  const v = game.village;
  const cap = armyCap(v);
  const used = usedHousing(v);
  $("army-cap-label").textContent = `Capacity ${used}/${cap}`;
  $("army-cap-fill").style.width = cap ? Math.min(100, (used / cap) * 100) + "%" : "0%";

  const list = $("army-list");
  list.innerHTML = "";
  for (const def of troopList()) {
    if (!isTroopUnlocked(def.type, v.keepLevel)) continue;
    const count = v.army[def.type] || 0;
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="swatch" style="background:${def.color}"></div>
      <div class="grow"><div class="nm">${def.name} <span class="sub">×${count}</span></div>
      <div class="sub">${def.housing} housing · ${fmtCost(def.cost)} · ${def.trainTime}s</div></div>
      <button class="btn small" data-act="minus" ${count ? "" : "disabled"}>−</button>
      <button class="btn small primary" data-act="plus">+</button>`;
    card.querySelector('[data-act="minus"]').onclick = () => {
      import("./world/army.js").then((m) => m.dismiss(game.village, def.type, 1));
      renderArmy();
      updateHud();
    };
    card.querySelector('[data-act="plus"]').onclick = () => {
      import("./world/army.js").then((m) => {
        const r = m.train(game.village, def.type, 1);
        if (!r.ok) toast(reasonText(r.reason), "bad");
        renderArmy();
        updateHud();
      });
    };
    list.appendChild(card);
  }

  const q = $("queue-list");
  q.innerHTML = "";
  if (!v.queue.length) {
    q.innerHTML = '<div class="sub">Queue empty.</div>';
  } else {
    v.queue.forEach((item, i) => {
      const def = troopDef(item.type);
      const row = document.createElement("div");
      row.className = "card";
      const pct = Math.max(0, Math.min(100, (1 - item.remaining / item.total) * 100));
      row.innerHTML = `<div class="swatch" style="background:${def.color}"></div>
        <div class="grow"><div class="nm">${def.name}</div>
        <div class="capbar-track"><div style="height:100%;background:var(--ember);width:${pct}%"></div></div></div>
        <div class="sub">${item.remaining.toFixed(1)}s</div>
        <button class="btn small" data-cancel="${i}">✕</button>`;
      row.querySelector("[data-cancel]").onclick = () => {
        import("./world/army.js").then((m) => m.cancelQueued(game.village, i));
        renderArmy();
        updateHud();
      };
      q.appendChild(row);
    });
  }
}
function reasonText(r) {
  return (
    {
      capacity: "Army capacity full",
      insufficient_resources: "Not enough resources",
      locked: "Locked — upgrade Keep",
      no_barracks: "Build a Barracks first",
      max_level: "Already max level",
      keep_too_low: "Upgrade Keep first",
      no_builder: "No free builder",
      none: "None available",
      in_battle: "Already in battle",
      no_army: "Train an army first",
    }[r] || r
  );
}

/* ---------- Attack panel ---------- */
function renderAttack() {
  const list = $("attack-list");
  list.innerHTML = "";
  if (!game.opponents.length) game.refreshOpponents();
  for (const opp of game.opponents) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="swatch" style="background:#c9483a"></div>
      <div class="grow"><div class="nm">${opp.name} <span class="sub">(Simulated)</span></div>
      <div class="sub">Keep ${opp.keepLevel} · ${fmt(opp.trophies)} trophies · Loot ~${fmt(opp.wallet.ember)} Ember</div></div>
      <button class="btn small primary">Battle</button>`;
    card.querySelector("button").onclick = () => startBattle(opp);
    list.appendChild(card);
  }
  const refresh = document.createElement("button");
  refresh.className = "btn";
  refresh.style.marginTop = "12px";
  refresh.textContent = "New opponents";
  refresh.onclick = () => {
    game.refreshOpponents();
    renderAttack();
  };
  list.appendChild(refresh);
}

function startBattle(opp) {
  const r = game.startBattle(opp);
  if (!r.ok) return toast(reasonText(r.reason), "bad");
  closePanels();
  hadBattle = true;
  selectedDeployType = firstDeployable();
  $("actionbar").classList.add("hidden");
  $("battle-hud").classList.remove("hidden");
  $("deploybar").classList.remove("hidden");
  renderDeploybar();
}
function firstDeployable() {
  const b = game.battle;
  if (!b) return null;
  for (const t of Object.keys(b.deployPool)) if (b.deployPool[t] > 0) return t;
  return null;
}
function renderDeploybar() {
  const bar = $("deploybar");
  bar.innerHTML = "";
  const b = game.battle;
  if (!b) return;
  for (const def of troopList()) {
    const n = b.deployPool[def.type] || 0;
    if (n <= 0 && def.type !== selectedDeployType) continue;
    const btn = document.createElement("button");
    btn.className = "deploy-btn" + (def.type === selectedDeployType ? " active" : "");
    btn.style.background = def.color;
    btn.innerHTML = `${def.name.slice(0, 2)}<span class="cnt">${n}</span>`;
    btn.title = def.name;
    btn.onclick = () => {
      selectedDeployType = def.type;
      renderDeploybar();
    };
    bar.appendChild(btn);
  }
}

/* ---------- Profile / Settings ---------- */
function renderProfile() {
  const v = game.village;
  const buildings = v.buildings.filter((b) => !b.stored).length;
  const army = Object.values(v.army).reduce((a, b) => a + b, 0);
  $("profile-body").innerHTML = `
    <div class="card"><div class="grow"><div class="nm">Warden</div>
    <div class="sub">Keep ${v.keepLevel} / ${MAX_KEEP_LEVEL}</div></div></div>
    <div class="card"><div class="grow"><div class="nm">${v.trophies}</div><div class="sub">Trophies</div></div></div>
    <div class="card"><div class="grow"><div class="nm">${buildings}</div><div class="sub">Buildings</div></div></div>
    <div class="card"><div class="grow"><div class="nm">${army}</div><div class="sub">Troops ready</div></div></div>
    <div class="card"><div class="grow"><div class="nm">${v.queue.length}</div><div class="sub">In training</div></div></div>`;
}

/* ---------- Building info ---------- */
function showBuilding(b) {
  ui.selectedId = b.id;
  const def = buildingDef(b.type);
  $("b-name").textContent = def.name;
  const body = $("b-body");
  const now = Date.now();
  const busy = b.constructionEndsAt > now;
  const maxed = b.level >= def.maxLevel;
  const cost = maxed ? null : upgradeCost(def, b.level);
  const afford = cost ? canAfford(game.village, cost) : false;
  let html = `<div class="sub">${def.desc}</div><div class="sub">Level ${b.level} / ${def.maxLevel}</div>`;
  if (def.produces) {
    html += `<div class="sub">Stored: ${Math.floor(b.buffer || 0)} ${def.produces.res}</div>
      <button class="btn small primary" id="b-collect">Collect</button>`;
  }
  if (busy) {
    const secs = Math.ceil((b.constructionEndsAt - now) / 1000);
    html += `<div class="sub">⏳ ${b.pendingLevel ? "Upgrading" : "Building"}… ${secs}s</div>`;
  } else if (!maxed) {
    html += `<div class="sub">Upgrade: ${fmtCost(cost)}</div>
      <button class="btn small ${afford ? "primary" : ""}" id="b-upgrade" ${afford ? "" : "disabled"}>Upgrade</button>`;
  } else {
    html += `<div class="sub">Max level.</div>`;
  }
  if (def.category !== "keep") {
    html += `<div style="display:flex;gap:6px;margin-top:8px">
      <button class="btn small" id="b-move">Move</button>
      <button class="btn small" id="b-rotate">Rotate</button>
      <button class="btn small" id="b-store">Store</button></div>`;
  }
  body.innerHTML = html;
  const col = $("b-collect");
  if (col) col.onclick = () => {
    import("./world/economy.js").then((m) => {
      const n = m.collect(game.village, b);
      toast(n ? `+${n} ${def.produces.res}` : "Nothing to collect", n ? "ok" : "");
      updateHud();
      showBuilding(b);
    });
  };
  const up = $("b-upgrade");
  if (up) up.onclick = () => {
    import("./world/village.js").then((m) => {
      const r = m.upgradeBuilding(game.village, b.id);
      if (!r.ok) toast(reasonText(r.reason), "bad");
      else toast("Upgrade started", "ok");
      updateHud();
      closePanels();
    });
  };
  const mv = $("b-move");
  if (mv) mv.onclick = () => {
    closePanels();
    ui.placingType = b.type;
    ui.placingRotation = b.rotation || 0;
    ui.movingId = b.id;
    toast("Tap a new spot to move");
  };
  const rot = $("b-rotate");
  if (rot) rot.onclick = () => {
    import("./world/village.js").then((m) => {
      const r = m.rotateBuilding(game.village, b.id);
      if (!r.ok) toast(reasonText(r.reason), "bad");
      showBuilding(b);
    });
  };
  const st = $("b-store");
  if (st) st.onclick = () => {
    import("./world/village.js").then((m) => {
      const r = m.storeBuilding(game.village, b.id);
      if (!r.ok) toast(reasonText(r.reason), "bad");
      closePanels();
      updateHud();
    });
  };
  openPanelRaw("building");
}
function openPanelRaw(id) {
  closePanels();
  $("panel-" + id).classList.remove("hidden");
}

/* ---------- Canvas input ---------- */
canvas.addEventListener("mousemove", (e) => {
  const t = renderer.screenToTile(e.clientX, e.clientY);
  ui.ghost = { gx: t.gx, gy: t.gy };
});
canvas.addEventListener("mouseleave", () => {
  ui.ghost = null;
});
canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  cancelModes();
});
canvas.addEventListener("click", (e) => {
  const t = renderer.screenToTile(e.clientX, e.clientY);
  if (game.battle) {
    if (selectedDeployType) {
      const r = game.deploy(selectedDeployType, t.gx + 0.5, t.gy + 0.5);
      if (r.ok) {
        if ((game.battle.deployPool[selectedDeployType] || 0) <= 0) selectedDeployType = firstDeployable();
        renderDeploybar();
      }
    }
    return;
  }
  if (ui.placingType) {
    if (ui.movingId != null) {
      import("./world/village.js").then((m) => {
        const r = m.moveBuilding(game.village, ui.movingId, t.gx, t.gy);
        if (!r.ok) toast(reasonText(r.reason), "bad");
        else toast("Moved", "ok");
        cancelModes();
        updateHud();
      });
    } else {
      import("./world/village.js").then((m) => {
        const r = m.placeBuilding(game.village, ui.placingType, t.gx, t.gy, ui.placingRotation);
        if (!r.ok) toast(reasonText(r.reason), "bad");
        else toast("Placed", "ok");
        updateHud();
      });
    }
    return;
  }
  // select building under cursor
  const v = game.village;
  let hit = null;
  for (const b of v.buildings) {
    if (b.stored) continue;
    const def = buildingDef(b.type);
    const rot = b.rotation || 0;
    const swap = rot === 90 || rot === 270;
    const w = swap ? def.h : def.w;
    const h = swap ? def.w : def.h;
    if (t.gx >= b.gx && t.gx < b.gx + w && t.gy >= b.gy && t.gy < b.gy + h) {
      if (!hit || b.gy > hit.gy) hit = b;
    }
  }
  if (hit) showBuilding(hit);
  else {
    ui.selectedId = null;
    closePanels();
  }
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    cancelModes();
    closePanels();
  }
});
window.addEventListener("resize", () => renderer.resize());

/* ---------- static UI wiring ---------- */
document.querySelectorAll(".abtn").forEach((btn) => {
  btn.onclick = () => {
    if (game.battle) return;
    openPanel(btn.dataset.panel);
  };
});
document.querySelectorAll("[data-close]").forEach((b) => (b.onclick = closePanels));
$("collect-all").onclick = () => {
  const got = game.collectAll();
  const any = got.ember + got.ore + got.void;
  toast(any ? `Collected ${fmt(got.ember)}E ${fmt(got.ore)}O ${fmt(got.void)}V` : "Nothing to collect", any ? "ok" : "");
  updateHud();
};
$("sound-toggle").onchange = (e) => {
  game.village.settings.sound = e.target.checked;
  game.save();
};
$("sim-raid").onclick = () => {
  const s = game.simulateRaid("def-" + Date.now());
  toast(s.raided ? `Raided! Lost ${fmt(s.stolen.ember)}E` : "Your hold held!", s.raided ? "bad" : "ok");
  updateHud();
};
$("reset-save").onclick = () => {
  if (confirm("Reset all progress?")) {
    game.reset();
    closePanels();
    updateHud();
    toast("Save reset", "ok");
  }
};
$("end-battle").onclick = () => game.endBattleNow();

/* ---------- results ---------- */
function showResults(res) {
  hadBattle = false;
  $("battle-hud").classList.add("hidden");
  $("deploybar").classList.add("hidden");
  $("actionbar").classList.remove("hidden");
  $("results-title").textContent = res.win ? "Victory!" : "Defeat";
  const stars = "★".repeat(res.stars) + "☆".repeat(3 - res.stars);
  $("results-body").innerHTML = `
    <div style="text-align:center;font-size:32px;color:var(--ember)">${stars}</div>
    <div class="card"><div class="grow"><div class="nm">${Math.round(res.destruction * 100)}%</div><div class="sub">Destruction vs ${res.opponent}</div></div></div>
    <div class="card"><div class="grow"><div class="nm">+${fmt(res.loot.ember)} Ember · +${fmt(res.loot.ore)} Ore · +${fmt(res.loot.void)} Void</div><div class="sub">Loot earned</div></div></div>
    <div class="card"><div class="grow"><div class="nm">${res.win ? "+30" : "-10"}</div><div class="sub">Trophies</div></div></div>
    <button class="btn primary" id="results-return" style="margin-top:12px;width:100%">Return to Village</button>`;
  $("results-return").onclick = () => {
    closePanels();
    updateHud();
  };
  openPanelRaw("results");
}

/* ---------- main loop ---------- */
let lastHud = 0;
function loop() {
  const now = Date.now();
  game.update(now);
  renderer.render();

  if (hadBattle && !game.battle) {
    showResults(game.lastResult);
  }
  if (game.battle) {
    // battle HUD
    const b = game.battle;
    $("destruction-chip").textContent = `Destruction ${Math.round(b.destruction() * 100)}%`;
    const t = Math.max(0, Math.ceil(b.timeLeft));
    $("timer-chip").textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  }
  if (now - lastHud > 200) {
    updateHud();
    lastHud = now;
  }
  requestAnimationFrame(loop);
}

updateHud();
if (!game.opponents.length) game.refreshOpponents();
requestAnimationFrame(loop);

// expose for debugging in console
window.__cinderhold = { game, renderer };