// Mouse & keyboard interaction controller mapped cleanly to 1280x720 tabletop coordinates.

import { audio } from './audio.js';
import { SUITS } from './cards.js';
import { suggestBestLane } from './combos.js';
import { getTableLayout, TABLE_H, TABLE_W } from './lanes.js';
import { DEFEAT_BUTTONS, getTitleRivalRects, TITLE_BUTTONS, VICTORY_BUTTONS } from './render-screens.js';
import { getHandCardRects } from './render-table.js';
import {
  endTurn,
  playPlayerCard,
  SCREEN_CODEX,
  SCREEN_DEFEAT,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_VICTORY,
  startMatch,
} from './rules.js';

function inRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

function toTableCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * TABLE_W,
    y: ((clientY - rect.top) / rect.height) * TABLE_H,
  };
}

export function attachInput(canvas, state, announceStatus) {
  const layout = getTableLayout();

  function updateHover(x, y) {
    state.hoveredButton = '';
    state.hoveredCard = -1;
    state.hoveredLane = -1;
    state.hoveredCharm = -1;
    state.hoveredDial = false;

    if (state.screen === SCREEN_TITLE) {
      if (inRect(x, y, TITLE_BUTTONS.play)) state.hoveredButton = 'play';
      else if (inRect(x, y, TITLE_BUTTONS.codex)) state.hoveredButton = 'codex';
      for (const rRect of getTitleRivalRects()) {
        if (inRect(x, y, rRect)) state.hoveredButton = `rival_${rRect.index}`;
      }
      return;
    }

    if (state.screen === SCREEN_VICTORY) {
      if (inRect(x, y, VICTORY_BUTTONS.next)) state.hoveredButton = 'next';
      else if (inRect(x, y, VICTORY_BUTTONS.replay)) state.hoveredButton = 'replay';
      return;
    }

    if (state.screen === SCREEN_DEFEAT) {
      if (inRect(x, y, DEFEAT_BUTTONS.rematch)) state.hoveredButton = 'rematch';
      else if (inRect(x, y, DEFEAT_BUTTONS.title)) state.hoveredButton = 'title';
      return;
    }

    if (state.screen === SCREEN_CODEX) {
      if (inRect(x, y, { x: 1054, y: 44, w: 158, h: 42 })) state.hoveredButton = 'codex_back';
      return;
    }

    // SCREEN_PLAY hover checks
    if (inRect(x, y, layout.endTurnBtn)) state.hoveredButton = 'end_turn';
    else if (inRect(x, y, layout.codexBtn)) state.hoveredButton = 'codex';
    else if (inRect(x, y, layout.muteBtn)) state.hoveredButton = 'mute';

    const dx = x - layout.dialCenter.x;
    const dy = y - layout.dialCenter.y;
    if (Math.hypot(dx, dy) <= layout.dialCenter.r + 8) state.hoveredDial = true;

    for (let i = 0; i < 3; i++) {
      const cx = layout.leftRail.x + 42 + i * 60;
      const cy = 460;
      if (Math.hypot(x - cx, y - cy) <= 24) state.hoveredCharm = i;
    }

    const handRects = getHandCardRects(state);
    for (let i = handRects.length - 1; i >= 0; i--) {
      if (inRect(x, y, handRects[i])) {
        state.hoveredCard = i;
        break;
      }
    }

    for (let i = 0; i < 3; i++) {
      if (inRect(x, y, layout.lanes[i])) {
        state.hoveredLane = i;
        break;
      }
    }
  }

  function handleClick(x, y) {
    updateHover(x, y);

    if (state.screen === SCREEN_TITLE) {
      for (const rRect of getTitleRivalRects()) {
        if (inRect(x, y, rRect)) {
          state.rivalIndex = rRect.index;
          audio.cardSelect();
          announceStatus(`Selected rival ${rRect.rival.name}`);
          return;
        }
      }
      if (inRect(x, y, TITLE_BUTTONS.play)) {
        startMatch(state, state.rivalIndex, state.seed);
        audio.dialTurn();
        announceStatus(`Duel started against ${state.rivalProfile.name}`);
      } else if (inRect(x, y, TITLE_BUTTONS.codex)) {
        state.screen = SCREEN_CODEX;
        audio.cardSelect();
      }
      return;
    }

    if (state.screen === SCREEN_CODEX) {
      if (inRect(x, y, { x: 1054, y: 44, w: 158, h: 42 })) {
        state.screen = state.player ? SCREEN_TITLE : SCREEN_TITLE;
        audio.cardSelect();
        return;
      }
      const filters = ['all', ...SUITS];
      for (let i = 0; i < filters.length; i++) {
        if (inRect(x, y, { x: 70 + i * 102, y: 86, w: 92, h: 30 })) {
          state.codexSuit = filters[i];
          audio.cardSelect();
          return;
        }
      }
      return;
    }

    if (state.screen === SCREEN_VICTORY) {
      if (inRect(x, y, VICTORY_BUTTONS.next)) {
        const nextRival = (state.rivalIndex + 1) % 5;
        startMatch(state, nextRival, state.seed + 13);
        audio.dialTurn();
      } else if (inRect(x, y, VICTORY_BUTTONS.replay)) {
        startMatch(state, state.rivalIndex, state.seed + 1);
        audio.dialTurn();
      }
      return;
    }

    if (state.screen === SCREEN_DEFEAT) {
      if (inRect(x, y, DEFEAT_BUTTONS.rematch)) {
        startMatch(state, state.rivalIndex, state.seed + 1);
        audio.dialTurn();
      } else if (inRect(x, y, DEFEAT_BUTTONS.title)) {
        state.screen = SCREEN_TITLE;
        audio.cardSelect();
      }
      return;
    }

    // SCREEN_PLAY interactions
    if (inRect(x, y, layout.codexBtn)) {
      state.screen = SCREEN_CODEX;
      audio.cardSelect();
      return;
    }
    if (inRect(x, y, layout.muteBtn)) {
      state.mutedAudio = audio.toggleMute();
      return;
    }
    if (inRect(x, y, layout.endTurnBtn)) {
      endTurn(state);
      announceStatus(`Turn ${state.turn} resolved`);
      return;
    }

    if (state.hoveredCard >= 0) {
      const idx = state.hoveredCard;
      if (state.selectedCard === idx && state.player.hand[idx]) {
        const best = suggestBestLane(state, state.player.hand[idx]);
        if (playPlayerCard(state, idx, best)) {
          announceStatus(`Played card to lane ${best + 1}`);
        }
      } else {
        state.selectedCard = idx;
        audio.cardSelect();
      }
      return;
    }

    if (state.hoveredLane >= 0 && state.player.hand[state.selectedCard]) {
      const laneIdx = state.hoveredLane;
      if (playPlayerCard(state, state.selectedCard, laneIdx)) {
        announceStatus(`Played card to ${layout.lanes[laneIdx].name}`);
      }
    }
  }

  canvas.addEventListener('pointermove', (e) => {
    const pt = toTableCoords(canvas, e.clientX, e.clientY);
    updateHover(pt.x, pt.y);
  });

  canvas.addEventListener('pointerdown', (e) => {
    const pt = toTableCoords(canvas, e.clientX, e.clientY);
    handleClick(pt.x, pt.y);
  });

  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (key === 'm') {
      state.mutedAudio = audio.toggleMute();
      return;
    }
    if (key === 'h') {
      state.screen = state.screen === SCREEN_CODEX ? SCREEN_TITLE : SCREEN_CODEX;
      audio.cardSelect();
      return;
    }
    if (key === 'escape' && state.screen === SCREEN_CODEX) {
      state.screen = SCREEN_TITLE;
      return;
    }

    if (state.screen === SCREEN_TITLE) {
      if (key === 'arrowleft') state.rivalIndex = (state.rivalIndex + 4) % 5;
      else if (key === 'arrowright') state.rivalIndex = (state.rivalIndex + 1) % 5;
      else if (key === 'enter' || key === ' ') {
        startMatch(state, state.rivalIndex, state.seed);
        audio.dialTurn();
      }
      return;
    }

    if (state.screen === SCREEN_VICTORY) {
      if (key === 'enter' || key === ' ') startMatch(state, (state.rivalIndex + 1) % 5, state.seed + 13);
      else if (key === 'r') startMatch(state, state.rivalIndex, state.seed + 1);
      return;
    }

    if (state.screen === SCREEN_DEFEAT) {
      if (key === 'enter' || key === ' ' || key === 'r') startMatch(state, state.rivalIndex, state.seed + 1);
      else if (key === 't') state.screen = SCREEN_TITLE;
      return;
    }

    if (state.screen !== SCREEN_PLAY) return;

    if (key >= '1' && key <= '6') {
      const idx = Number(key) - 1;
      if (idx < state.player.hand.length) {
        state.selectedCard = idx;
        audio.cardSelect();
      }
    } else if (key === 'a') {
      state.cursorLane = 0;
      audio.cardSelect();
    } else if (key === 's') {
      state.cursorLane = 1;
      audio.cardSelect();
    } else if (key === 'd') {
      state.cursorLane = 2;
      audio.cardSelect();
    } else if (key === 'arrowleft') {
      state.cursorLane = (state.cursorLane + 2) % 3;
    } else if (key === 'arrowright') {
      state.cursorLane = (state.cursorLane + 1) % 3;
    } else if (key === 'enter' || key === ' ') {
      if (state.player.hand[state.selectedCard]) {
        playPlayerCard(state, state.selectedCard, state.cursorLane);
      }
    } else if (key === 'e') {
      endTurn(state);
    } else if (key === 'r') {
      startMatch(state, state.rivalIndex, state.seed + 1);
    }
  });
}
