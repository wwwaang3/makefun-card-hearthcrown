// Core deterministic rules engine: match setup, card deployment, combo resolution, turn clash, win/loss.

import { getRival } from './campaign.js';
import { hasCharm } from './charms.js';
import { evaluateCardPlay } from './combos.js';
import { buildPlayerDeck, buildRivalDeck, drawCards } from './deck.js';
import { getLaneCardAnchor, getTableLayout } from './lanes.js';
import { planRivalTurn } from './opponent-ai.js';
import { getActivePhase } from './solstice-dial.js';
import { spawnCallout, spawnConfetti, spawnFlight, spawnRipple, spawnSynergyBeam } from './animations.js';
import { audio } from './audio.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CODEX = 'codex';
export const SCREEN_VICTORY = 'victory';
export const SCREEN_DEFEAT = 'defeat';

function emptyLane(index) {
  return {
    index,
    playerCards: [],
    rivalCards: [],
    playerAtk: 0,
    playerWrd: 0,
    playerPierce: false,
    rivalAtk: 0,
    rivalWrd: 0,
    rivalPierce: false,
    playerStrength: 0,
    rivalStrength: 0,
    lastResult: null,
  };
}

export function recalcLaneTotals(lane) {
  lane.playerStrength = lane.playerAtk + lane.playerWrd;
  lane.rivalStrength = lane.rivalAtk + lane.rivalWrd;
}

export function startMatch(state, rivalIdx, seed) {
  state.seed = (seed >>> 0) || 1;
  state.rivalIndex = rivalIdx;
  const profile = getRival(rivalIdx);
  state.rivalProfile = profile;
  state.turn = 1;
  state.solsticeIndex = 0;
  state.anim.dialAngle = getActivePhase(0).angle;
  state.anim.dialTarget = getActivePhase(0).angle;
  state.anim.flights = [];
  state.anim.ripples = [];
  state.anim.beams = [];
  state.anim.callouts = [];
  state.anim.confetti = [];

  state.score = 0;
  state.bestCombo = 'Sunblade Strike';
  state.bestComboValue = 0;
  state.combosTriggered = 0;
  state.lanesWonCount = 0;
  state.lastTurnLanesWon = 0;
  state.earnedCharm = null;
  state.selectedCard = 0;
  state.hoveredCard = -1;
  state.cursorLane = 1;
  state.hoveredLane = -1;
  state.bannerNote = `Round 1 vs ${profile.name}`;

  const rng = state.makeRng(state.seed);
  state.rng = rng;

  state.player = {
    hp: 30,
    maxHp: 30,
    energy: 4,
    maxEnergy: 4,
    charms: state.equippedCharms.slice(0, 3),
    draw: buildPlayerDeck(rng, state.uidCounter),
    hand: [],
    discard: [],
    turnSuits: [],
  };

  state.rival = {
    hp: profile.hp,
    maxHp: profile.hp,
    energy: profile.energy,
    maxEnergy: profile.energy,
    draw: buildRivalDeck(profile.favoredSuits, rng, state.uidCounter),
    hand: [],
    discard: [],
    turnSuits: [],
  };

  state.lanes = [emptyLane(0), emptyLane(1), emptyLane(2)];
  if (hasCharm(state.player.charms, 'hearth_key')) {
    state.lanes[2].playerWrd += 3;
    recalcLaneTotals(state.lanes[2]);
  }

  drawCards(state.player, 5, rng, 6);
  drawCards(state.rival, 5, rng, 5);

  planRivalTurn(state, rng, (hIdx, lIdx) => playRivalCard(state, hIdx, lIdx, true));
  state.screen = SCREEN_PLAY;
}

export function playRivalCard(state, handIdx, laneIdx, silent = false) {
  const rival = state.rival;
  if (handIdx < 0 || handIdx >= rival.hand.length) return false;
  const card = rival.hand[handIdx];
  const lane = state.lanes[laneIdx];
  if (!card || card.cost > rival.energy || lane.rivalCards.length >= 2) return false;

  const ev = evaluateCardPlay(state, card, laneIdx, 'rival');
  rival.energy -= card.cost;
  rival.hand.splice(handIdx, 1);
  rival.turnSuits.push(card.suit);

  card.bonusAtk = ev.bonusAtk;
  card.bonusWrd = ev.bonusWrd;
  card.tilt = ((laneIdx % 2 === 0 ? 1 : -1) * 0.04);
  lane.rivalCards.push(card);
  lane.rivalAtk += ev.totalAtk;
  lane.rivalWrd += ev.totalWrd;
  if (card.trait === 'PIERCE' || (getActivePhase(state.solsticeIndex).id === 'ember_forge' && card.suit === 'ember')) {
    lane.rivalPierce = true;
  }
  if (ev.shatterAmt > 0) {
    lane.playerWrd = Math.max(0, lane.playerWrd - ev.shatterAmt);
  }
  recalcLaneTotals(lane);
  if (!silent) audio.cardSnap();
  return true;
}

export function playPlayerCard(state, handIdx, laneIdx, silent = false) {
  if (state.screen !== SCREEN_PLAY) return false;
  const player = state.player;
  if (handIdx < 0 || handIdx >= player.hand.length) return false;
  const card = player.hand[handIdx];
  const lane = state.lanes[laneIdx];
  if (!card || card.cost > player.energy || lane.playerCards.length >= 3) return false;

  const ev = evaluateCardPlay(state, card, laneIdx, 'player');
  player.energy -= card.cost;
  player.hand.splice(handIdx, 1);
  player.turnSuits.push(card.suit);

  card.bonusAtk = ev.bonusAtk;
  card.bonusWrd = ev.bonusWrd;
  card.tilt = -0.088; // -5 deg freshly snapped feel!
  card.snapTime = 1.0;
  card.synergyTag = ev.synergy ? ev.synergy.name : ev.counterParry ? 'COUNTER-PARRY' : '';

  lane.playerCards.push(card);
  lane.playerAtk += ev.totalAtk;
  lane.playerWrd += ev.totalWrd;
  if (card.trait === 'PIERCE' || (getActivePhase(state.solsticeIndex).id === 'ember_forge' && card.suit === 'ember')) {
    lane.playerPierce = true;
  }

  // Strip Rival ward on SHATTER
  if (ev.shatterAmt > 0 && lane.rivalWrd > 0) {
    lane.rivalWrd = Math.max(0, lane.rivalWrd - ev.shatterAmt);
  }

  // Apply immediate gains (Energy, Heal, Direct Reflect, Draw, Score)
  player.energy = Math.min(8, player.energy + ev.bonusEnergy);
  if (ev.bonusHp > 0) {
    player.hp = Math.min(player.maxHp, player.hp + ev.bonusHp);
  }
  if (ev.directDamage > 0) {
    state.rival.hp = Math.max(0, state.rival.hp - ev.directDamage);
  }
  if (ev.drawCount > 0) {
    drawCards(player, ev.drawCount, state.rng, 6);
  }

  recalcLaneTotals(lane);
  state.score += 15 + card.cost * 5 + ev.bonusScore;

  // Record best combo
  const layout = getTableLayout();
  const targetRect = layout.lanes[laneIdx];
  const slotPos = getLaneCardAnchor(targetRect, true, lane.playerCards.length - 1, lane.playerCards.length);

  if (ev.synergy) {
    state.combosTriggered++;
    const synScore = 30 + ev.totalAtk;
    if (synScore >= state.bestComboValue) {
      state.bestComboValue = synScore;
      state.bestCombo = ev.synergy.name;
    }
    if (ev.partnerLaneIdx >= 0 && ev.partnerLaneIdx !== laneIdx) {
      const pRect = layout.lanes[ev.partnerLaneIdx];
      spawnSynergyBeam(state.anim, pRect.cx, pRect.playerY + 56, slotPos.cx, slotPos.cy, ev.synergy.color, ev.synergy.name);
      spawnCallout(state.anim, targetRect.cx, targetRect.y + targetRect.h - 38, `+${ev.bonusAtk} ATK SYNERGY`, ev.synergy.color);
    } else {
      spawnCallout(state.anim, targetRect.cx, targetRect.y + targetRect.h - 38, `${ev.synergy.name}!`, ev.synergy.color);
    }
    if (!silent) audio.comboChime();
  } else if (ev.counterParry) {
    state.combosTriggered++;
    if (20 >= state.bestComboValue) {
      state.bestComboValue = 20;
      state.bestCombo = 'COUNTER-PARRY';
    }
    spawnCallout(state.anim, targetRect.cx, targetRect.y + targetRect.h - 38, 'COUNTER-PARRY!', '#8BE6FF');
    if (!silent) audio.parryRing();
  } else if (ev.resonanceCount >= 2) {
    state.combosTriggered++;
    const resName = `${card.suit.toUpperCase()} RESONANCE ×${ev.resonanceCount}`;
    if (18 >= state.bestComboValue) {
      state.bestComboValue = 18;
      state.bestCombo = resName;
    }
    spawnCallout(state.anim, targetRect.cx, targetRect.y + targetRect.h - 38, `+${ev.bonusAtk} RESONANCE`, '#FFE182');
    if (!silent) audio.comboChime();
  } else if (!silent) {
    audio.cardSnap();
  }

  if (!silent) {
    spawnFlight(state.anim, card.uid, 640, 625, slotPos.x, slotPos.y, 0.24);
    spawnRipple(state.anim, slotPos.cx, slotPos.cy, '#F7D26A', 68);
  }

  // Re-clamp selectedCard index
  if (state.selectedCard >= player.hand.length) {
    state.selectedCard = Math.max(0, player.hand.length - 1);
  }
  state.cursorLane = laneIdx;
  state.bannerNote = `${card.name} -> ${targetRect.name}`;

  checkMatchOutcome(state, silent);
  return true;
}

export function endTurn(state, silent = false) {
  if (state.screen !== SCREEN_PLAY) return false;
  const layout = getTableLayout();
  let lanesWon = 0;

  for (let i = 0; i < 3; i++) {
    const lane = state.lanes[i];
    const laneRect = layout.lanes[i];
    recalcLaneTotals(lane);

    if (lane.playerStrength > lane.rivalStrength) {
      lanesWon++;
      const margin = lane.playerStrength - lane.rivalStrength;
      const dmg = Math.max(2, Math.ceil(margin * 0.65) + (lane.playerPierce ? 2 : 0));
      state.rival.hp = Math.max(0, state.rival.hp - dmg);
      const bridgeBonus = i === 1 ? 15 : 0;
      state.score += 25 + margin * 5 + bridgeBonus;
      lane.lastResult = `YOU +${dmg}`;
      if (!silent) {
        spawnCallout(state.anim, laneRect.cx, laneRect.rivalY + 26, `-${dmg} RIVAL HP`, '#FFE387');
      }
    } else if (lane.rivalStrength > lane.playerStrength) {
      const margin = lane.rivalStrength - lane.playerStrength;
      const dmg = Math.max(2, Math.ceil(margin * 0.72) + (lane.rivalPierce ? 2 : 0));
      state.player.hp = Math.max(0, state.player.hp - dmg);
      lane.lastResult = `RIVAL +${dmg}`;
      if (!silent) {
        spawnCallout(state.anim, laneRect.cx, laneRect.playerY + 26, `-${dmg} HEARTH HP`, '#FF8D96');
        state.anim.shake = 5;
      }
    } else {
      lane.lastResult = 'CLASH TIE';
    }

    // Move played lane cards into respective discard piles
    state.player.discard.push(...lane.playerCards.splice(0));
    state.rival.discard.push(...lane.rivalCards.splice(0));
    lane.playerAtk = 0;
    lane.playerWrd = 0;
    lane.playerPierce = false;
    lane.rivalAtk = 0;
    lane.rivalWrd = 0;
    lane.rivalPierce = false;
    recalcLaneTotals(lane);
  }

  state.lastTurnLanesWon = lanesWon;
  state.lanesWonCount += lanesWon;
  if (!silent) audio.clashHit(lanesWon >= 2);

  if (checkMatchOutcome(state, silent)) return true;

  // Advance Turn & rotate Solstice Dial clockwise
  state.turn++;
  state.solsticeIndex = (state.solsticeIndex + 1) % 4;
  state.anim.dialTarget = getActivePhase(state.solsticeIndex).angle;
  if (!silent) audio.dialTurn();

  const maxPlayerEng = Math.min(6, 4 + Math.floor((state.turn - 1) / 2));
  state.player.maxEnergy = maxPlayerEng;
  state.player.energy = maxPlayerEng;
  state.player.turnSuits = [];

  const maxRivalEng = Math.min(7, state.rivalProfile.energy + Math.floor((state.turn - 1) / 2));
  state.rival.maxEnergy = maxRivalEng;
  state.rival.energy = maxRivalEng;
  state.rival.turnSuits = [];

  drawCards(state.player, 3, state.rng, 6);
  drawCards(state.rival, 3, state.rng, 5);
  planRivalTurn(state, state.rng, (hIdx, lIdx) => playRivalCard(state, hIdx, lIdx, true));

  state.bannerNote = `Turn ${state.turn} · ${getActivePhase(state.solsticeIndex).name}`;
  return true;
}

export function checkMatchOutcome(state, silent = false) {
  if (state.rival.hp <= 0) {
    state.rival.hp = 0;
    state.score += 120 + state.player.hp * 4;
    const rewardId = state.rivalProfile.unlockCharm;
    if (rewardId && !state.unlockedCharms.includes(rewardId)) {
      state.unlockedCharms.push(rewardId);
    }
    state.earnedCharm = rewardId;
    state.screen = SCREEN_VICTORY;
    if (!silent) {
      spawnConfetti(state.anim, 56);
      audio.victoryFanfare();
    }
    return true;
  }
  if (state.player.hp <= 0) {
    state.player.hp = 0;
    state.screen = SCREEN_DEFEAT;
    if (!silent) audio.defeatCadence();
    return true;
  }
  return false;
}
