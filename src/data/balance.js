// Central balance curves. All numbers are ORIGINAL approximations (not CoC values).
// Kept in one place so the whole game can be re-tuned from here.

export const COST_GROWTH = 1.55; // per-level cost multiplier
export const RATE_PER_LEVEL = 0.35; // collector rate growth
export const CAP_PER_LEVEL = 0.6; // storage capacity growth

export function costFor(base, level, growth = COST_GROWTH) {
  // Cost to REACH the given level (level 1 == base).
  return Math.round(base * Math.pow(growth, level - 1));
}

export function rateFor(baseRate, level) {
  return Math.round(baseRate * (1 + RATE_PER_LEVEL * (level - 1)));
}

export function capFor(baseCap, level) {
  return Math.round(baseCap * (1 + CAP_PER_LEVEL * (level - 1)));
}

// Split a resource amount into protected vs at-risk (loot rules).
export function splitLoot(total, protectRatio) {
  const protectedAmt = Math.floor(total * protectRatio);
  return { protected: protectedAmt, atRisk: Math.max(0, total - protectedAmt) };
}

// Linear interpolation helper for per-level stat tables.
export function lerpTable(table, level) {
  const i = Math.min(table.length - 1, Math.max(0, level - 1));
  return table[i];
}