// Centralized HEARTHCROWN state manager, UID counter, and simulation stepper.

import { createAnimSystem, stepAnimations } from './animations.js';
import { createRng } from './deck.js';
import { SCREEN_TITLE, startMatch } from './rules.js';

export function createGameState(initialSeed = 1) {
  let uid = 1;
  const state = {
    screen: SCREEN_TITLE,
    seed: initialSeed >>> 0 || 1,
    rivalIndex: 0,
    rivalProfile: null,
    turn: 1,
    solsticeIndex: 0,
    score: 0,
    bestCombo: 'SUNBLOOM ×2',
    bestComboValue: 0,
    combosTriggered: 0,
    lanesWonCount: 0,
    lastTurnLanesWon: 0,
    earnedCharm: null,
    equippedCharms: ['sun_astrolabe', 'coral_coin', 'briar_signet'],
    unlockedCharms: ['sun_astrolabe', 'coral_coin', 'briar_signet', 'cinder_seal', 'guild_ledger', 'forge_bellows'],
    selectedCard: 0,
    hoveredCard: -1,
    cursorLane: 1,
    hoveredLane: -1,
    hoveredButton: '',
    hoveredCharm: -1,
    hoveredDial: false,
    codexSuit: 'all',
    bannerNote: '',
    shotMode: false,
    player: null,
    rival: null,
    lanes: [],
    anim: createAnimSystem(),
    rng: createRng(initialSeed),
    makeRng: createRng,
    uidCounter: { next: () => uid++ },
  };

  startMatch(state, 0, state.seed);
  state.screen = SCREEN_TITLE;
  return state;
}

export function stepState(state, dt) {
  stepAnimations(state.anim, dt);
  for (const lane of state.lanes) {
    for (const c of lane.playerCards) {
      if (c.snapTime > 0) c.snapTime = Math.max(0, c.snapTime - dt * 2.5);
      if (!state.shotMode && Math.abs(c.tilt) > 0.001) {
        c.tilt *= Math.max(0, 1 - dt * 7);
      }
    }
  }
}
