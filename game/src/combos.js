// Two-layer combo engine: Suit Resonance + 4 Cross-Lane Synergies + Counter-Parry + Play Preview.

import { SUIT_BRIAR, SUIT_EMBER, SUIT_SOLAR, SUIT_TIDE } from './cards.js';
import { hasCharm } from './charms.js';
import { getActivePhase } from './solstice-dial.js';

export const SYNERGIES = [
  {
    id: 'sunbloom',
    name: 'SUNBLOOM ×2',
    suits: [SUIT_BRIAR, SUIT_SOLAR],
    desc: 'Briar + Solar across lanes: +4 ATK bloom & golden flourish',
    atkBonus: 4,
    wrdBonus: 1,
    energyGain: 0,
    shatter: 0,
    reflect: 0,
    draw: 0,
    color: '#F3B634',
  },
  {
    id: 'steamflare',
    name: 'STEAMFLARE SHATTER',
    suits: [SUIT_TIDE, SUIT_EMBER],
    desc: 'Tide + Ember across lanes: shatters 3 Rival Ward & deals 3 burst',
    atkBonus: 2,
    wrdBonus: 0,
    energyGain: 0,
    shatter: 3,
    reflect: 0,
    draw: 0,
    color: '#EB5D44',
  },
  {
    id: 'ashroot',
    name: 'ASHROOT +2 ENG',
    suits: [SUIT_EMBER, SUIT_BRIAR],
    desc: 'Ember + Briar across lanes: restores +2 Energy & +2 WRD',
    atkBonus: 1,
    wrdBonus: 2,
    energyGain: 2,
    shatter: 0,
    reflect: 0,
    draw: 0,
    color: '#2CC379',
  },
  {
    id: 'mirror_prism',
    name: 'MIRROR PRISM REFLECT',
    suits: [SUIT_SOLAR, SUIT_TIDE],
    desc: 'Solar + Tide across lanes: reflects 2 direct dmg & draws 1 card',
    atkBonus: 1,
    wrdBonus: 2,
    energyGain: 0,
    shatter: 0,
    reflect: 2,
    draw: 1,
    color: '#46A5F6',
  },
];

/** Match an unordered pair of suits to one of the 4 named Cross-Lane Synergies, or null. */
export function findSynergyPair(suitA, suitB) {
  if (!suitA || !suitB || suitA === suitB) return null;
  for (const syn of SYNERGIES) {
    if ((syn.suits[0] === suitA && syn.suits[1] === suitB) || (syn.suits[1] === suitA && syn.suits[0] === suitB)) {
      return syn;
    }
  }
  return null;
}

/**
 * Evaluate all tactical modifiers for playing `card` into `laneIdx` from `side` ('player' | 'rival').
 * Does not mutate state, so both rules.js execution and UI hover preview share identical math.
 */
export function evaluateCardPlay(state, card, laneIdx, side = 'player') {
  const isPlayer = side === 'player';
  const lane = state.lanes[laneIdx];
  const ownCards = isPlayer ? lane.playerCards : lane.rivalCards;
  const foeCards = isPlayer ? lane.rivalCards : lane.playerCards;
  const charms = isPlayer ? state.player.charms : [];
  const phase = getActivePhase(state.solsticeIndex);

  let bonusAtk = 0;
  let bonusWrd = 0;
  let bonusEnergy = 0;
  let bonusHp = 0;
  let bonusScore = 0;
  let drawCount = card.trait === 'DRAW 1' ? 1 : 0;
  let shatterAmt = card.trait === 'SHATTER' ? 3 : 0;
  let directDamage = 0;
  let partnerLaneIdx = -1;
  let synergy = null;
  let resonanceCount = 0;
  let counterParry = false;

  // 1. Lane terrain effects
  if (laneIdx === 0 && (card.suit === SUIT_SOLAR || card.suit === SUIT_EMBER)) bonusAtk += 2;
  if (laneIdx === 2) {
    bonusWrd += 2;
    if (card.suit === SUIT_BRIAR) bonusHp += 1;
  }

  // 2. Shifting Solstice Dial
  if (phase.suit === card.suit) {
    if (phase.id === 'solar_flare') bonusAtk += 2;
    else if (phase.id === 'tide_surge') bonusWrd += 2;
    else if (phase.id === 'briar_bloom') bonusEnergy += 1;
    if (hasCharm(charms, 'solstice_chime')) bonusAtk += 1;
  }

  // 3. Card traits & Charms
  if (card.trait === 'SURGE') bonusAtk += 2;
  if (card.trait === 'WARD +2') bonusWrd += 2;
  if (card.trait === 'HEAL 2') bonusHp += 2;
  if (hasCharm(charms, 'sun_astrolabe') && laneIdx === 0 && card.suit === SUIT_SOLAR) bonusAtk += 1;
  if (hasCharm(charms, 'briar_signet') && card.suit === SUIT_BRIAR) bonusHp += 1;
  if (hasCharm(charms, 'harbor_compass') && card.suit === SUIT_TIDE) bonusWrd += 1;
  if (hasCharm(charms, 'bridge_crown') && laneIdx === 1) {
    bonusWrd += 1;
    bonusScore += 10;
  }
  if (hasCharm(charms, 'cinder_seal') && shatterAmt > 0) shatterAmt += 1;

  // 4. Suit Resonance (same suit already played this turn by this side)
  const turnSuits = isPlayer ? state.player.turnSuits : state.rival.turnSuits;
  const sameSuitCount = turnSuits.filter((s) => s === card.suit).length;
  if (sameSuitCount >= 1) {
    resonanceCount = sameSuitCount + 1;
    bonusAtk += resonanceCount >= 3 ? 4 : 2;
    if (hasCharm(charms, 'forge_bellows')) bonusAtk += 1;
    bonusScore += 15;
  }

  // 5. Cross-Lane Synergies (adjacent lane or Grand Bridge relay)
  const neighborIndices = laneIdx === 1 ? [0, 2] : [1];
  for (const nIdx of neighborIndices) {
    const neighborCards = isPlayer ? state.lanes[nIdx].playerCards : state.lanes[nIdx].rivalCards;
    for (let i = neighborCards.length - 1; i >= 0; i--) {
      const match = findSynergyPair(card.suit, neighborCards[i].suit);
      if (match) {
        synergy = match;
        partnerLaneIdx = nIdx;
        break;
      }
    }
    if (synergy) break;
  }
  // Also allow same-lane cross-suit pairing if no adjacent lane paired yet
  if (!synergy) {
    for (let i = ownCards.length - 1; i >= 0; i--) {
      const match = findSynergyPair(card.suit, ownCards[i].suit);
      if (match) {
        synergy = match;
        partnerLaneIdx = laneIdx;
        break;
      }
    }
  }

  if (synergy) {
    bonusAtk += synergy.atkBonus + (hasCharm(charms, 'mirror_lens') ? 2 : 0);
    bonusWrd += synergy.wrdBonus;
    bonusEnergy += synergy.energyGain;
    shatterAmt += synergy.shatter;
    directDamage += synergy.reflect;
    drawCount += synergy.draw;
    bonusScore += 25 + (hasCharm(charms, 'guild_ledger') ? 15 : 0);
  }

  // 6. Counter-Parry against telegraphed Rival card in same lane
  const effectivePry = card.pry + (hasCharm(charms, 'thorn_buckle') ? 1 : 0);
  if (foeCards.length > 0 && (card.trait === 'PARRY' || effectivePry >= 2)) {
    counterParry = true;
    bonusWrd += Math.max(1, effectivePry);
    bonusScore += 15;
    if (hasCharm(charms, 'coral_coin')) bonusEnergy += 1;
  }

  const totalAtk = card.atk + bonusAtk;
  const totalWrd = card.wrd + bonusWrd;

  return {
    totalAtk,
    totalWrd,
    bonusAtk,
    bonusWrd,
    bonusEnergy,
    bonusHp,
    bonusScore,
    drawCount,
    shatterAmt,
    directDamage,
    synergy,
    partnerLaneIdx,
    resonanceCount,
    counterParry,
  };
}

/** Suggest the highest-tactical-value lane for hovering/quick-playing a card. */
export function suggestBestLane(state, card) {
  let bestLane = 1;
  let bestVal = -999;
  for (let i = 0; i < 3; i++) {
    const lane = state.lanes[i];
    if (lane.playerCards.length >= 3) continue;
    const ev = evaluateCardPlay(state, card, i, 'player');
    const threatBonus = lane.rivalAtk > lane.playerWrd ? 6 : 0;
    const bridgeBonus = i === 1 ? 3 : 0;
    const val = ev.totalAtk + ev.totalWrd * 0.65 + (ev.synergy ? 10 : 0) + (ev.counterParry ? 5 : 0) + threatBonus + bridgeBonus;
    if (val > bestVal) {
      bestVal = val;
      bestLane = i;
    }
  }
  return bestLane;
}
