// Procedural, original art. Everything is drawn with Canvas 2D — no external assets.
// Consistent palette + scale + soft-shadow "2.5D" extrusion for a finished look.

export const PALETTE = {
  bg: "#1b1512",
  ground: "#2b211b",
  groundAlt: "#33261e",
  grid: "rgba(255,180,120,0.06)",
  ember: "#ff8a3c",
  ore: "#6fb1d6",
  void: "#a06bff",
  ink: "#0f0b09",
  paper: "#f3e7d6",
  shadow: "rgba(0,0,0,0.35)",
  wall: "#6a5a4a",
};

const CAT_COLORS = {
  keep: "#c9483a",
  resource: "#4f8a5b",
  storage: "#b8863b",
  army: "#7a5c3e",
  defense: "#8a4a4a",
  wall: "#6a5a4a",
  builder: "#5b7a8a",
};

export function catColor(category) {
  return CAT_COLORS[category] || "#888";
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// Deterministic scatter of decorations on empty tiles.
export function drawDecor(ctx, cam, isOccupied, seed = 1) {
  const { scale, ox, oy, tile } = cam;
  let s = seed >>> 0;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let gy = 0; gy < cam.gridH; gy++) {
    for (let gx = 0; gx < cam.gridW; gx++) {
      if (isOccupied(gx, gy)) continue;
      const r = rnd();
      if (r > 0.06) continue;
      const sx = ox + gx * tile * scale;
      const sy = oy + gy * tile * scale;
      const t = tile * scale;
      if (r < 0.03) {
        // tree
        ctx.fillStyle = "#2f4a34";
        ctx.beginPath();
        ctx.arc(sx + t * 0.5, sy + t * 0.45, t * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#3d5f42";
        ctx.beginPath();
        ctx.arc(sx + t * 0.42, sy + t * 0.38, t * 0.18, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // rock
        ctx.fillStyle = "#4a4038";
        ctx.beginPath();
        ctx.ellipse(sx + t * 0.5, sy + t * 0.6, t * 0.2, t * 0.14, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

export function drawGround(ctx, cam) {
  const { scale, ox, oy, tile } = cam;
  const t = tile * scale;
  for (let gy = 0; gy < cam.gridH; gy++) {
    for (let gx = 0; gx < cam.gridW; gx++) {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? PALETTE.ground : PALETTE.groundAlt;
      ctx.fillRect(ox + gx * t, oy + gy * t, t + 1, t + 1);
    }
  }
  // subtle grid lines
  ctx.strokeStyle = PALETTE.grid;
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= cam.gridW; gx++) {
    ctx.beginPath();
    ctx.moveTo(ox + gx * t, oy);
    ctx.lineTo(ox + gx * t, oy + cam.gridH * t);
    ctx.stroke();
  }
  for (let gy = 0; gy <= cam.gridH; gy++) {
    ctx.beginPath();
    ctx.moveTo(ox, oy + gy * t);
    ctx.lineTo(ox + cam.gridW * t, oy + gy * t);
    ctx.stroke();
  }
}

// Draw one building with a 2.5D extrusion. b has gx,gy,w,h,level,type.
export function drawBuilding(ctx, cam, b, def, opts = {}) {
  const { scale, ox, oy, tile } = cam;
  const t = tile * scale;
  const x = ox + b.gx * t;
  const y = oy + b.gy * t;
  const w = b.w * t;
  const h = b.h * t;
  const height = Math.min(t * 0.9, 10 + b.w * 3) * scale;
  const color = opts.ghost ? (opts.valid ? "#5ad07a" : "#e0524a") : catColor(def.category);

  ctx.save();
  if (opts.ghost) ctx.globalAlpha = 0.7;

  // shadow
  ctx.fillStyle = PALETTE.shadow;
  roundRect(ctx, x + 3 * scale, y + 3 * scale, w, h, 6 * scale);
  ctx.fill();

  // extrusion (side)
  ctx.fillStyle = shade(color, -0.35);
  roundRect(ctx, x, y - height, w, h + height, 6 * scale);
  ctx.fill();

  // top face
  ctx.fillStyle = color;
  roundRect(ctx, x, y - height, w, h, 6 * scale);
  ctx.fill();

  // top highlight
  ctx.fillStyle = shade(color, 0.18);
  roundRect(ctx, x + 2 * scale, y - height + 2 * scale, w - 4 * scale, h * 0.4, 4 * scale);
  ctx.fill();

  // category glyph
  drawGlyph(ctx, def.category, x + w / 2, y - height + h / 2, Math.min(w, h) * 0.3, scale);

  // level badge
  if (!opts.ghost) {
    const bx = x + w - 10 * scale;
    const by = y - height + 10 * scale;
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.beginPath();
    ctx.arc(bx, by, 8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `bold ${Math.round(10 * scale)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(b.level), bx, by + 0.5);
  }

  // construction / rubble overlay
  if (b.constructionEndsAt && b.constructionEndsAt > (opts.now || 0)) {
    ctx.fillStyle = "rgba(255,200,120,0.25)";
    roundRect(ctx, x, y - height, w, h, 6 * scale);
    ctx.fill();
  }
  if (b.rubble) {
    ctx.fillStyle = "rgba(20,15,12,0.7)";
    roundRect(ctx, x, y - height, w, h, 6 * scale);
    ctx.fill();
  }
  ctx.restore();
}

function drawGlyph(ctx, category, cx, cy, r, scale) {
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 1.5 * scale;
  if (category === "keep") {
    // crown
    ctx.beginPath();
    ctx.moveTo(cx - r, cy + r * 0.5);
    ctx.lineTo(cx - r, cy - r * 0.4);
    ctx.lineTo(cx - r * 0.4, cy);
    ctx.lineTo(cx, cy - r * 0.6);
    ctx.lineTo(cx + r * 0.4, cy);
    ctx.lineTo(cx + r, cy - r * 0.4);
    ctx.lineTo(cx + r, cy + r * 0.5);
    ctx.closePath();
    ctx.fill();
  } else if (category === "defense") {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (category === "resource") {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.8, cy + r * 0.6);
    ctx.lineTo(cx - r * 0.8, cy + r * 0.6);
    ctx.closePath();
    ctx.fill();
  } else if (category === "storage") {
    roundRect(ctx, cx - r * 0.7, cy - r * 0.6, r * 1.4, r * 1.2, 3 * scale);
    ctx.fill();
  } else if (category === "army") {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.6, cy + r);
    ctx.lineTo(cx - r * 0.6, cy + r);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawTroop(ctx, cam, u) {
  const { scale, ox, oy, tile } = cam;
  const t = tile * scale;
  const sx = ox + u.x * t;
  const sy = oy + u.y * t;
  const r = t * 0.22;
  ctx.save();
  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(sx, sy + r * 0.7, r * 0.9, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // body
  ctx.fillStyle = u.color || "#e2683c";
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  ctx.lineWidth = 1.5 * scale;
  ctx.stroke();
  // hp bar
  if (u.hp < u.maxHp) {
    const w = r * 2;
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(sx - w / 2, sy - r - 6 * scale, w, 3 * scale);
    ctx.fillStyle = "#5ad07a";
    ctx.fillRect(sx - w / 2, sy - r - 6 * scale, w * (u.hp / u.maxHp), 3 * scale);
  }
  ctx.restore();
}

export function drawProjectile(ctx, cam, p) {
  const { scale, ox, oy, tile } = cam;
  const t = tile * scale;
  const sx = ox + p.x * t;
  const sy = oy + p.y * t;
  ctx.fillStyle = p.color || "#ff7a3c";
  ctx.beginPath();
  ctx.arc(sx, sy, 3 * scale, 0, Math.PI * 2);
  ctx.fill();
}

export function shade(hex, amt) {
  const h = hex.replace("#", "");
  const num = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  let r = (num >> 16) & 0xff;
  let g = (num >> 8) & 0xff;
  let b = num & 0xff;
  r = Math.max(0, Math.min(255, Math.round(r + 255 * amt)));
  g = Math.max(0, Math.min(255, Math.round(g + 255 * amt)));
  b = Math.max(0, Math.min(255, Math.round(b + 255 * amt)));
  return `rgb(${r},${g},${b})`;
}