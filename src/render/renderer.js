// Canvas renderer: fits the whole grid to the canvas, draws village & battle.
import { TILE, GRID_W, GRID_H } from "../core/config.js";
import { buildingDef } from "../data/buildings.js";
import { footprint, buildOccupancy } from "../world/grid.js";
import { canPlaceBuilding } from "../world/village.js";
import { drawGround, drawDecor, drawBuilding, drawTroop, drawProjectile, PALETTE } from "./assets.js";

export class Renderer {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.game = game;
    this.cam = { scale: 1, ox: 0, oy: 0, tile: TILE, gridW: GRID_W, gridH: GRID_H };
    this.ui = {
      placingType: null,
      placingRotation: 0,
      ghost: null,
      selectedId: null,
      editMode: false,
      hover: null,
      now: 0,
    };
    this.resize();
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.floor(rect.width * dpr);
    this.canvas.height = Math.floor(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.cssW = rect.width;
    this.cssH = rect.height;
    this.computeCam();
  }

  computeCam() {
    const scale = Math.min(this.cssW / (GRID_W * TILE), this.cssH / (GRID_H * TILE)) * 0.98;
    this.cam.scale = scale;
    this.cam.ox = (this.cssW - GRID_W * TILE * scale) / 2;
    this.cam.oy = (this.cssH - GRID_H * TILE * scale) / 2;
  }

  screenToTile(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const t = TILE * this.cam.scale;
    const wx = (clientX - rect.left - this.cam.ox) / t;
    const wy = (clientY - rect.top - this.cam.oy) / t;
    return { gx: Math.floor(wx), gy: Math.floor(wy) };
  }

  _occupiedSet() {
    return buildOccupancy(this.game.village.buildings);
  }

  renderVillage() {
    const { ctx } = this;
    const v = this.game.village;
    drawGround(ctx, this.cam);
    const occ = this._occupiedSet();
    drawDecor(ctx, this.cam, (gx, gy) => occ.has(`${gx},${gy}`), 1337);

    const sorted = v.buildings.filter((b) => !b.stored).slice().sort((a, b) => a.gy - b.gy || a.gx - b.gx);
    for (const b of sorted) {
      const def = buildingDef(b.type);
      const fp = footprint(def, b.rotation || 0);
      const selected = b.id === this.ui.selectedId;
      drawBuilding(ctx, this.cam, { ...b, w: fp.w, h: fp.h }, def, { now: this.ui.now });
      if (selected) this._selectionRing(b, fp);
    }

    // placement ghost
    if (this.ui.placingType && this.ui.ghost) {
      const def = buildingDef(this.ui.placingType);
      const fp = footprint(def, this.ui.placingRotation);
      const chk = canPlaceBuilding(v, this.ui.placingType, this.ui.ghost.gx, this.ui.ghost.gy, this.ui.placingRotation);
      drawBuilding(ctx, this.cam, { gx: this.ui.ghost.gx, gy: this.ui.ghost.gy, w: fp.w, h: fp.h, level: 1, type: this.ui.placingType }, def, {
        ghost: true,
        valid: chk.ok,
      });
    }
  }

  _selectionRing(b, fp) {
    const { ctx, cam } = this;
    const t = TILE * cam.scale;
    const x = cam.ox + b.gx * t;
    const y = cam.oy + b.gy * t;
    ctx.strokeStyle = PALETTE.ember;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x - 2, y - fp.h * t - 2, fp.w * t + 4, (fp.h + 0.2) * t + 4);
  }

  renderBattle() {
    const { ctx } = this;
    const battle = this.game.battle;
    drawGround(ctx, this.cam);
    if (!battle) return;

    const sorted = battle.buildings.slice().sort((a, b) => a.gy - b.gy || a.gx - b.gx);
    for (const b of sorted) {
      const def = buildingDef(b.type);
      drawBuilding(ctx, this.cam, { ...b, w: b.w, h: b.h, constructionEndsAt: 0 }, def, { now: 0 });
    }
    for (const p of battle.projectiles) drawProjectile(ctx, this.cam, p);
    for (const u of battle.units) {
      if (u.hp > 0) drawTroop(ctx, this.cam, u);
    }
  }

  render() {
    this.ui.now = Date.now();
    if (this.game.battle) this.renderBattle();
    else this.renderVillage();
  }
}