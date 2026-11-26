// Original asset generator. Writes SVG assets into assets/generated/.
// All art is original (ember/ash frontier theme) and generated procedurally — no external assets.
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "assets", "generated");

const C = {
  ember: "#ff8a3c",
  ore: "#6fb1d6",
  void: "#a06bff",
  ink: "#1b1512",
  paper: "#f3e7d6",
};

function svg(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
}

const assets = {
  "logo.svg": svg(
    256,
    256,
    `<defs><radialGradient id="g" cx="50%" cy="40%" r="70%">
      <stop offset="0%" stop-color="#ffb27a"/><stop offset="60%" stop-color="${C.ember}"/><stop offset="100%" stop-color="#8a2f10"/>
    </radialGradient></defs>
    <rect width="256" height="256" rx="48" fill="${C.ink}"/>
    <path d="M128 40 L196 96 L168 96 L168 200 L88 200 L88 96 L60 96 Z" fill="url(#g)"/>
    <rect x="112" y="120" width="32" height="80" rx="6" fill="${C.ink}" opacity="0.35"/>`
  ),
  "icon-ember.svg": svg(
    64,
    64,
    `<circle cx="32" cy="32" r="30" fill="${C.ink}"/><path d="M32 12 C40 24 48 28 44 40 C40 52 24 52 20 40 C16 28 24 24 32 12Z" fill="${C.ember}"/>`
  ),
  "icon-ore.svg": svg(
    64,
    64,
    `<circle cx="32" cy="32" r="30" fill="${C.ink}"/><path d="M32 14 L50 40 L32 52 L14 40 Z" fill="${C.ore}"/><path d="M32 14 L32 52" stroke="${C.ink}" stroke-width="3" opacity="0.4"/>`
  ),
  "icon-void.svg": svg(
    64,
    64,
    `<circle cx="32" cy="32" r="30" fill="${C.ink}"/><circle cx="32" cy="32" r="16" fill="${C.void}"/><circle cx="32" cy="32" r="7" fill="${C.ink}"/>`
  ),
  "loading-bar.svg": svg(
    320,
    24,
    `<rect width="320" height="24" rx="12" fill="${C.ink}"/><rect x="4" y="4" width="180" height="16" rx="8" fill="${C.ember}"/>`
  ),
};

await mkdir(OUT, { recursive: true });
for (const [name, data] of Object.entries(assets)) {
  await writeFile(join(OUT, name), data, "utf8");
  console.log("wrote", name);
}
console.log("Asset generation complete ->", OUT);