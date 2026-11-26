// Matchmaking + opponent source seam.
// Opponents are simulated and labeled. Swapping in a real backend means implementing OpponentSource.
import { generateOpponent } from "./generator.js";

export class OpponentSource {
  // Returns a list of opponents near the player's progression.
  getOpponents(playerKeepLevel, count = 3, seedBase = "mm") {
    const list = [];
    for (let i = 0; i < count; i++) {
      // Difficulty spread around the player's keep level.
      const spread = [-1, 0, 1][i % 3];
      const lvl = Math.max(1, Math.min(8, playerKeepLevel + spread));
      list.push(generateOpponent(lvl, `${seedBase}-${i}-${playerKeepLevel}`));
    }
    return list;
  }
}

export const opponentSource = new OpponentSource();