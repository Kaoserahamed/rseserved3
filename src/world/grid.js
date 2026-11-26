// Pure grid math + placement validation. No mutation, fully testable.
import { GRID_W, GRID_H } from "../core/config.js";
import { buildingDef } from "../data/buildings.js";

export function footprint(def, rotation = 0) {
  const swap = rotation === 90 || rotation === 270;
  return { w: swap ? def.h : def.w, h: swap ? def.w : def.h };
}

export function cellsOf(gx, gy, w, h) {
  const out = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) out.push([gx + x, gy + y]);
  }
  return out;
}

// Build an occupancy Set of "x,y" for all placed buildings (optionally ignoring one id).
export function buildOccupancy(buildings, ignoreId = null) {
  const occ = new Set();
  for (const b of buildings) {
    if (b.stored) continue;
    if (ignoreId != null && b.id === ignoreId) continue;
    const def = buildingDef(b.type);
    const { w, h } = footprint(def, b.rotation || 0);
    for (const [x, y] of cellsOf(b.gx, b.gy, w, h)) occ.add(`${x},${y}`);
  }
  return occ;
}

export function inBounds(gx, gy, w, h, gridW = GRID_W, gridH = GRID_H) {
  return gx >= 0 && gy >= 0 && gx + w <= gridW && gy + h <= gridH;
}

// Core placement check against an occupancy set.
export function canPlaceAt(occ, gx, gy, w, h, gridW = GRID_W, gridH = GRID_H) {
  if (!inBounds(gx, gy, w, h, gridW, gridH)) return { ok: false, reason: "out_of_bounds" };
  for (const [x, y] of cellsOf(gx, gy, w, h)) {
    if (occ.has(`${x},${y}`)) return { ok: false, reason: "overlap" };
  }
  return { ok: true, reason: null };
}