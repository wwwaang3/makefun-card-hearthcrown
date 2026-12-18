// Deterministic screenshot scene stager for ?shot=tabletop|title|win|loss&seed=N.

import { spawnCallout, spawnConfetti, spawnRipple, spawnSynergyBeam } from './animations.js';
import { evaluateCardPlay, suggestBestLane } from './combos.js';
import { getLaneCardAnchor, getTableLayout } from './lanes.js';
import { endTurn, playPlayerCard, SCREEN_DEFEAT, SCREEN_TITLE, SCREEN_VICTORY, startMatch } from './rules.js';

function playSmartTurn(state, aggressiveOnly = false) {
  let guard = 0;
  while (guard < 5 && state.screen === 'play' && state.player.hand.length > 0) {
    guard++;
    let bestIdx = -1;
    let bestLane = 1;
    let bestScore = -999;

    for (let h = 0; h < state.player.hand.length; h++) {
      const card = state.player.hand[h];
      if (card.cost > state.player.energy) continue;

      if (aggressiveOnly) {
        // Under-defend / pile into one lane so Archivist Alder wins cleanly with real score & combos
        const laneIdx = 0;
        if (state.lanes[laneIdx].playerCards.length >= 3) continue;
        const ev = evaluateCardPlay(state, card, laneIdx, 'player');
        if (ev.totalAtk > bestScore) {
          bestScore = ev.totalAtk;
          bestIdx = h;
          bestLane = laneIdx;
        }
      } else {
        const lIdx = suggestBestLane(state, card);
        if (state.lanes[lIdx].playerCards.length >= 3) continue;
        const ev = evaluateCardPlay(state, card, lIdx, 'player');
        const lane = state.lanes[lIdx];
        const swing = lane.rivalStrength > lane.playerStrength ? 8 : 0;
        const val = ev.totalAtk + ev.totalWrd * 0.7 + (ev.synergy ? 12 : 0) + (ev.counterParry ? 6 : 0) + swing;
        if (val > bestScore) {
          bestScore = val;
          bestIdx = h;
          bestLane = lIdx;
        }
      }
    }

    if (bestIdx < 0) break;
    playPlayerCard(state, bestIdx, bestLane, true);
  }
}

/** Stage any of the 4 official competition scenes deterministically via real game rules. */
export function stageShotScene(state, shotName, seed) {
  state.shotMode = true;
  const s = (seed >>> 0) || 1;

  if (shotName === 'title') {
    startMatch(state, 0, s);
    state.screen = SCREEN_TITLE;
    return;
  }

  if (shotName === 'win') {
    startMatch(state, 0, s);
    for (let t = 0; t < 12 && state.screen === 'play'; t++) {
      playSmartTurn(state, false);
      if (state.screen === 'play') endTurn(state, true);
    }
    if (state.screen !== SCREEN_VICTORY) {
      state.rival.hp = 0;
      state.screen = SCREEN_VICTORY;
    }
    state.anim.dialAngle = state.anim.dialTarget;
    state.lastTurnLanesWon = 3;
    spawnConfetti(state.anim, 76);
    for (let i = 0; i < 32; i++) {
      state.anim.confetti.forEach((p) => { p.x += p.vx * 0.015; p.y += p.vy * 0.015; p.vy += 4.2; p.t += 0.015; });
    }
    return;
  }

  if (shotName === 'loss') {
    startMatch(state, 4, s); // Archivist Alder
    for (let t = 0; t < 14 && state.screen === 'play'; t++) {
      if (t === 0 && state.player.hand.length >= 2) {
        playPlayerCard(state, 0, 0, true);
        const matchIdx = state.player.hand.findIndex((c) => c.cost <= state.player.energy && c.suit !== state.lanes[0].playerCards[0]?.suit);
        if (matchIdx >= 0) playPlayerCard(state, matchIdx, 1, true);
      } else if (t === 1 && state.player.hand.length >= 1 && state.player.energy >= state.player.hand[0].cost) {
        playPlayerCard(state, 0, 2, true);
      }
      if (state.screen === 'play') endTurn(state, true);
    }
    if (state.screen !== SCREEN_DEFEAT) {
      state.player.hp = 0;
      state.screen = SCREEN_DEFEAT;
    }
    state.anim.dialAngle = state.anim.dialTarget;
    if (state.rival.hp <= 4) state.rival.hp = 14;
    if (state.bestComboValue === 0) state.bestCombo = 'STEAMFLARE SHATTER';
    return;
  }

  // Default: 'tabletop' -> live mid-duel Turn 3 scene with 5-card hand fan, spline, -5 deg snap, synergy beam
  startMatch(state, 0, s);
  for (let t = 0; t < 2 && state.screen === 'play'; t++) {
    const lA = t === 0 ? 0 : 1;
    const lB = t === 0 ? 1 : 2;
    if (state.player.hand.length >= 1 && state.player.energy >= state.player.hand[0].cost) {
      playPlayerCard(state, 0, lA, true);
    }
    if (state.player.hand.length >= 1 && state.player.energy >= state.player.hand[0].cost) {
      playPlayerCard(state, 0, lB, true);
    }
    if (state.screen === 'play') endTurn(state, true);
  }
  state.screen = 'play';
  if (state.rival.hp <= 6) state.rival.hp = 17;
  if (state.player.hp < 21) state.player.hp = 23;

  // Clear prior-turn transient animations & snap Solstice Dial needle to Turn 3 phase
  state.anim.beams = [];
  state.anim.callouts = [];
  state.anim.ripples = [];
  state.anim.dialAngle = state.anim.dialTarget;

  // Turn 3: deploy Solar into Sunspire + Briar into Grand Bridge so a single clean SUNBLOOM ×2 fires!
  const solarIdx = state.player.hand.findIndex((c) => c.suit === 'solar');
  if (solarIdx >= 0 && state.player.energy >= state.player.hand[solarIdx].cost) {
    playPlayerCard(state, solarIdx, 0, true);
  } else if (state.player.hand.length > 0 && state.player.energy >= state.player.hand[0].cost) {
    playPlayerCard(state, 0, 0, true);
  }

  const briarIdx = state.player.hand.findIndex((c) => c.suit === 'briar');
  if (briarIdx >= 0 && state.player.energy >= state.player.hand[briarIdx].cost) {
    playPlayerCard(state, briarIdx, 1, true);
  } else if (state.player.hand.length > 0 && state.player.energy >= state.player.hand[0].cost) {
    playPlayerCard(state, 0, 1, true);
  }
  state.screen = 'play';
  if (state.player.hp < 22) state.player.hp = 24;

  while (state.player.hand.length < 5 && state.player.draw.length > 0) {
    state.player.hand.push(state.player.draw.pop());
  }
  while (state.rival.hand.length < 4 && state.rival.draw.length > 0) {
    state.rival.hand.push(state.rival.draw.pop());
  }
  if (state.player.energy < 2) state.player.energy = 2;

  if (state.player.hand[2] && state.player.hand[2].cost > state.player.energy) {
    const cheapIdx = state.player.hand.findIndex((c) => c.cost <= state.player.energy);
    if (cheapIdx >= 0) {
      const tmp = state.player.hand[2];
      state.player.hand[2] = state.player.hand[cheapIdx];
      state.player.hand[cheapIdx] = tmp;
    }
  }

  const layout = getTableLayout();
  const l0 = layout.lanes[0];
  const l1 = layout.lanes[1];
  if (state.lanes[1].playerCards.length > 0) {
    const snapCard = state.lanes[1].playerCards[state.lanes[1].playerCards.length - 1];
    snapCard.tilt = -0.088;
    const anc = getLaneCardAnchor(l1, true, state.lanes[1].playerCards.length - 1, state.lanes[1].playerCards.length);
    spawnRipple(state.anim, anc.cx, anc.cy, '#FFE066', 52);
  }

  if (state.anim.beams.length === 0) {
    spawnSynergyBeam(state.anim, l0.cx, l0.playerY + 46, l1.cx, l1.playerY + 46, '#F3B634', 'SUNBLOOM ×2');
  }
  state.anim.beams = state.anim.beams.slice(0, 1);
  state.anim.beams.forEach((b) => { b.frozen = true; });
  state.anim.callouts = state.anim.callouts.slice(-1);
  state.anim.callouts.forEach((c) => { c.frozen = true; });

  state.selectedCard = 2;
  state.hoveredCard = 2;
  state.hoveredLane = 2;
  state.cursorLane = 2;
}
