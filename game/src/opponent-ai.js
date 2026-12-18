// Lane-aware Rival AI that plans and telegraphs counterable moves across the 3 lanes.

import { evaluateCardPlay } from './combos.js';
import { drawCards } from './deck.js';

/**
 * Choose Rival cards from hand within Rival Energy and assign them face-up (telegraphed)
 * to lanes so the player can inspect, counter-parry, or outflank them.
 */
export function planRivalTurn(state, rng, onPlayCard) {
  const rival = state.rival;
  const profile = state.rivalProfile;
  const maxPlays = Math.min(4, 2 + Math.floor((state.turn - 1) / 2));
  let plays = 0;

  while (plays < maxPlays && rival.hand.length > 0) {
    let bestChoice = null;
    let bestScore = -999;

    for (let h = 0; h < rival.hand.length; h++) {
      const card = rival.hand[h];
      if (card.cost > rival.energy) continue;

      for (let laneIdx = 0; laneIdx < 3; laneIdx++) {
        const lane = state.lanes[laneIdx];
        if (lane.rivalCards.length >= 2) continue;

        const ev = evaluateCardPlay(state, card, laneIdx, 'rival');
        let score = ev.totalAtk * profile.aggression + ev.totalWrd * (1.05 - profile.aggression * 0.4);
        if (ev.synergy) score += 8;
        if (laneIdx === 1) score += 2.5;
        if (lane.rivalCards.length === 0) score += 3;
        if (lane.playerStrength > lane.rivalStrength) score += 2.2;
        score += rng() * 1.4;

        if (score > bestScore) {
          bestScore = score;
          bestChoice = { handIndex: h, laneIdx };
        }
      }
    }

    if (!bestChoice) break;
    onPlayCard(bestChoice.handIndex, bestChoice.laneIdx);
    plays++;
  }

  // Keep Rival hand visibly stocked at top edge (3-4 cards) for clear tabletop presence
  if (rival.hand.length < 3) {
    drawCards(rival, 4 - rival.hand.length, rng, 5);
  }
}
