// Global configuration constants (world units are tiles; renderer scales by TILE px).
export const TILE = 48; // pixels per tile at zoom 1
export const GRID_W = 40; // village grid width in tiles
export const GRID_H = 40; // village grid height in tiles
export const FIXED_DT = 1 / 30; // simulation timestep (seconds)
export const BATTLE_TIME = 180; // battle time limit (seconds)

// Economy tuning (original approximations; see docs/research/economy_and_progression.md).
export const BASE_CAP = 500; // base resource capacity before vaults
export const PROTECT_RATIO = 0.5; // fraction of each resource protected from raids
export const LOOT_TAKE = 0.6; // fraction of at-risk loot a winner can take
export const MAX_BUILDERS = 5;

// A raid is a "win" at or above this destruction % when the timer expires.
export const WIN_DESTRUCTION = 0.5;