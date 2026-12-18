// Sunlit Guild Parlour tabletop renderer: walnut surround, emerald baize, 3 clash lanes, hand fan, rails.

import { drawTableEffects, drawTableRipples } from './animations.js';
import { drawPortrait } from './art-portraits.js';
import { CHARM_BY_ID, drawCharmGlyph } from './charms.js';
import { evaluateCardPlay, suggestBestLane } from './combos.js';
import { getLaneCardAnchor, getTableLayout, TABLE_H, TABLE_W } from './lanes.js';
import { drawCard, drawCardBack, roundPath } from './render-cards.js';
import { drawSolsticeDial } from './solstice-dial.js';

export const roundRectPath = roundPath;

/** Paint the honey-walnut parlour table, brass corner plates, sunlit emerald baize, lantern & coins. */
export function drawParlourBackground(ctx, time = 0) {
  // Honey-walnut wood surround
  const wood = ctx.createLinearGradient(0, 0, TABLE_W, TABLE_H);
  wood.addColorStop(0, '#6C3F1E');
  wood.addColorStop(0.5, '#522E14');
  wood.addColorStop(1, '#3E210D');
  ctx.fillStyle = wood;
  ctx.fillRect(0, 0, TABLE_W, TABLE_H);

  // Subtle horizontal walnut woodgrain bands
  ctx.fillStyle = 'rgba(255, 210, 140, 0.045)';
  for (let i = 0; i < 24; i++) {
    ctx.fillRect(0, i * 31 + 4, TABLE_W, 4);
  }

  // Brass corner rivets
  const corners = [[12, 12], [TABLE_W - 12, 12], [12, TABLE_H - 12], [TABLE_W - 12, TABLE_H - 12]];
  for (const [cx, cy] of corners) {
    ctx.fillStyle = '#D5A03D';
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4B2D07';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Sunlit royal-emerald baize mat
  const matX = 20;
  const matY = 16;
  const matW = TABLE_W - 40;
  const matH = TABLE_H - 32;
  const baize = ctx.createRadialGradient(280, 120, 60, 640, 380, 820);
  baize.addColorStop(0, '#288959');
  baize.addColorStop(0.55, '#1A6842');
  baize.addColorStop(1, '#10442B');

  ctx.fillStyle = baize;
  ctx.strokeStyle = '#D3A244';
  ctx.lineWidth = 3;
  roundRectPath(ctx, matX, matY, matW, matH, 20);
  ctx.fill();
  ctx.stroke();

  // Inner brass inlay line
  ctx.strokeStyle = 'rgba(246, 211, 108, 0.35)';
  ctx.lineWidth = 1.2;
  roundRectPath(ctx, matX + 8, matY + 8, matW - 16, matH - 16, 15);
  ctx.stroke();

  // Diagonal morning sunbeam light wash from upper-left window
  ctx.save();
  roundRectPath(ctx, matX, matY, matW, matH, 20);
  ctx.clip();
  const sunBeam = ctx.createLinearGradient(0, 0, 860, 580);
  sunBeam.addColorStop(0, 'rgba(255, 245, 196, 0.20)');
  sunBeam.addColorStop(0.42, 'rgba(255, 238, 175, 0.08)');
  sunBeam.addColorStop(1, 'rgba(255, 238, 175, 0)');
  ctx.fillStyle = sunBeam;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(540, 0);
  ctx.lineTo(1060, TABLE_H);
  ctx.lineTo(240, TABLE_H);
  ctx.closePath();
  ctx.fill();

  // Subtle felt weave dots
  ctx.fillStyle = 'rgba(255, 255, 240, 0.028)';
  for (let gx = 40; gx < TABLE_W - 40; gx += 34) {
    for (let gy = 34; gy < TABLE_H - 34; gy += 34) {
      ctx.fillRect(gx + (gy % 68 === 0 ? 0 : 17), gy, 2, 2);
    }
  }
  ctx.restore();

  // Warm tabletop brass lantern (top-left parlor corner)
  drawTableLantern(ctx, 210, 44, time);
  // Guild brass coin stack (bottom-left parlor edge)
  drawCoinStack(ctx, 196, 650);
}

function drawTableLantern(ctx, cx, cy, time) {
  ctx.save();
  const pulse = 0.85 + Math.sin(time * 3) * 0.08;
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 44 * pulse);
  glow.addColorStop(0, 'rgba(255, 232, 138, 0.72)');
  glow.addColorStop(1, 'rgba(255, 200, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 44 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFE799';
  ctx.strokeStyle = '#6D430E';
  ctx.lineWidth = 2;
  roundRectPath(ctx, cx - 10, cy - 12, 20, 22, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#C88D2A';
  ctx.beginPath();
  ctx.moveTo(cx - 13, cy - 12);
  ctx.lineTo(cx, cy - 22);
  ctx.lineTo(cx + 13, cy - 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(cx - 13, cy + 10, 26, 5);
  ctx.restore();
}

function drawCoinStack(ctx, cx, cy) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const ox = i * 16;
    const oy = (i % 2) * 5;
    for (let s = 0; s < 3 - (i % 2); s++) {
      ctx.fillStyle = s === 2 - (i % 2) ? '#F7CC52' : '#B98324';
      ctx.strokeStyle = '#5B3907';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx + ox, cy + oy - s * 4, 11, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Compute exact geometry for player hand cards so draw and input hit-testing share one formula. */
export function getHandCardRects(state) {
  const hand = state.player ? state.player.hand : [];
  const count = hand.length;
  if (count === 0) return [];
  const cardW = 114;
  const cardH = 158;
  const spread = count <= 4 ? 124 : count === 5 ? 112 : 98;
  const baseCx = 640;
  const baseY = 550;

  return hand.map((card, i) => {
    const rel = i - (count - 1) / 2;
    const x = baseCx + rel * spread - cardW / 2;
    const arcY = Math.abs(rel) * Math.abs(rel) * 5.2;
    const isFocused = state.hoveredCard === i || state.selectedCard === i;
    const lift = isFocused ? -34 : 0;
    const y = baseY + arcY + lift;
    const rot = isFocused ? rel * 0.015 : rel * 0.045;
    return { card, index: i, x, y, w: cardW, h: cardH, cx: x + cardW / 2, cy: y + cardH / 2, rot, isFocused };
  });
}

/** Render the active 3-lane tabletop duel scene. */
export function renderTabletop(ctx, state) {
  const layout = getTableLayout();
  ctx.save();
  if (state.anim.shake > 0.2) {
    ctx.translate(Math.sin(state.anim.time * 55) * state.anim.shake, Math.cos(state.anim.time * 47) * state.anim.shake * 0.6);
  }

  drawParlourBackground(ctx, state.anim.time);

  // 1. Top Rival Strip (portrait, HP, fanned hidden hand, score/turn/controls)
  drawTopRivalBar(ctx, state, layout);

  // 2. Left Rail (Solstice Dial + 3 Active Guild Charm Medallions)
  drawSolsticeDial(
    ctx,
    layout.dialCenter.x,
    layout.dialCenter.y,
    layout.dialCenter.r,
    state.solsticeIndex,
    state.anim.dialAngle,
    state.hoveredDial,
  );
  drawEquippedCharms(ctx, state, layout);

  // 3. Center 3 Tactical Clash Lanes + Ripples + Slotted Cards + Clash Pills
  drawLanesAndCards(ctx, state, layout);

  // 4. Right Rail (3D Draw Deck, Angled Discard Fan, Energy Gems, END TURN [E])
  drawRightRail(ctx, state, layout);

  // 5. Golden Dashed Targeting Spline from focused hand card to best/hovered lane
  drawTargetingSpline(ctx, state, layout);

  // 6. Player Bottom Tray + Curved 5-Card Hand Fan
  drawPlayerBottomTray(ctx, state);
  drawPlayerHandFan(ctx, state);

  // 7. Table ripples, braided golden synergy beams, floating damage/combo callouts
  drawTableEffects(ctx, state.anim);

  // 8. Optional tooltip for hovered charm / dial
  drawHoverTooltip(ctx, state, layout);

  ctx.restore();
}

function drawTopRivalBar(ctx, state, layout) {
  const profile = state.rivalProfile;
  const rival = state.rival;
  const portraitMood = rival.hp <= 8 ? 'hurt' : rival.hp > state.player.hp + 4 ? 'smug' : 'calm';

  // Rival nameplate backing
  ctx.fillStyle = 'rgba(13, 44, 28, 0.86)';
  ctx.strokeStyle = '#CFA041';
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, 32, 20, 344, 72, 14);
  ctx.fill();
  ctx.stroke();

  drawPortrait(ctx, profile.id, 72, 56, 30, portraitMood);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFF5D6';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(profile.name, 112, 46);
  ctx.fillStyle = '#C9E7D2';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(profile.title, 112, 65);

  // Rival Hearth HP Pill
  ctx.fillStyle = '#B82834';
  ctx.strokeStyle = '#FFD993';
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, 274, 34, 90, 42, 10);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFF8EB';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('RIVAL HP', 319, 49);
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`${rival.hp}/${rival.maxHp}`, 319, 69);

  // Rival Fanned Card-Back Hand at top center
  const rivalHandCount = Math.max(1, rival.hand.length);
  for (let i = 0; i < rivalHandCount; i++) {
    const rel = i - (rivalHandCount - 1) / 2;
    const rx = 640 + rel * 48 - 34;
    const ry = 14 + Math.abs(rel) * 3;
    drawCardBack(ctx, rx, ry, 68, 90, rel * 0.08);
  }

  // Top-right HUD: Score, Turn, Codex [H], Mute [M]
  ctx.fillStyle = 'rgba(13, 44, 28, 0.88)';
  ctx.strokeStyle = '#CFA041';
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, 822, 20, 222, 42, 10);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FBE294';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`SCORE ${state.score}`, 838, 46);
  ctx.fillStyle = '#DFF5E5';
  ctx.textAlign = 'right';
  ctx.fillText(`TURN ${state.turn}`, 1030, 46);

  drawHudButton(ctx, layout.codexBtn, 'CODEX [H]', state.hoveredButton === 'codex', '#1D5E8F');
  drawHudButton(ctx, layout.muteBtn, state.mutedAudio ? 'MUTED' : 'SOUND [M]', state.hoveredButton === 'mute', '#266A46');
}

function drawHudButton(ctx, rect, label, hovered, bgCol) {
  ctx.fillStyle = hovered ? '#D99E2B' : bgCol;
  ctx.strokeStyle = '#F5CF6B';
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFDF4';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + 21);
}

function drawEquippedCharms(ctx, state, layout) {
  const bx = layout.leftRail.x + 6;
  const by = 398;
  const bw = layout.leftRail.w - 12;
  const bh = 138;

  ctx.fillStyle = 'rgba(13, 46, 29, 0.84)';
  ctx.strokeStyle = '#C69738';
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, bx, by, bw, bh, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F6DFA0';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GUILD CHARMS', bx + bw / 2, by + 20);

  const charms = state.player.charms;
  for (let i = 0; i < 3; i++) {
    const cId = charms[i];
    const charm = CHARM_BY_ID[cId];
    const cx = bx + 36 + i * 60;
    const cy = by + 62;
    const hovered = state.hoveredCharm === i;

    ctx.fillStyle = charm ? charm.color : '#2B4A38';
    ctx.strokeStyle = hovered ? '#FFF5B8' : '#E7BC52';
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (charm) drawCharmGlyph(ctx, charm.id, cx, cy, 17);
  }

  ctx.fillStyle = 'rgba(225, 246, 232, 0.9)';
  ctx.font = '11px Georgia, serif';
  const focusCharm = CHARM_BY_ID[charms[Math.max(0, state.hoveredCharm)] || charms[0]];
  if (focusCharm) {
    ctx.fillText(focusCharm.name, bx + bw / 2, by + 105);
    ctx.fillStyle = '#FBE294';
    ctx.fillText(focusCharm.short, bx + bw / 2, by + 122);
  }
}

function drawLanesAndCards(ctx, state, layout) {
  const focusedCard = state.player.hand[state.hoveredCard >= 0 ? state.hoveredCard : state.selectedCard];
  const canAffordFocused = focusedCard && focusedCard.cost <= state.player.energy;
  const bestLane = canAffordFocused ? suggestBestLane(state, focusedCard) : -1;

  for (let i = 0; i < 3; i++) {
    const rect = layout.lanes[i];
    const lane = state.lanes[i];
    const isTarget = state.hoveredLane === i || (state.hoveredLane === -1 && state.cursorLane === i);
    const isBest = bestLane === i;

    // Lane felt mat
    ctx.fillStyle = 'rgba(10, 42, 26, 0.56)';
    ctx.strokeStyle = isBest ? '#FFE066' : isTarget ? '#F3C45B' : 'rgba(218, 178, 88, 0.52)';
    ctx.lineWidth = isBest || isTarget ? 2.8 : 1.6;
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 14);
    ctx.fill();
    ctx.stroke();

    // Subtle terrain tint at top header
    ctx.fillStyle = rect.tint;
    roundRectPath(ctx, rect.x + 2, rect.y + 2, rect.w - 4, 40, 12);
    ctx.fill();

    // Lane Name & Terrain Bonus Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFF3CE';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`${rect.name} [${rect.keyHint}]`, rect.cx, rect.y + 19);
    ctx.fillStyle = '#CFEAD8';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(rect.subtitle, rect.cx, rect.y + 34);

    // Rival cards (North half)
    const rTotal = lane.rivalCards.length;
    for (let rIdx = 0; rIdx < rTotal; rIdx++) {
      const card = lane.rivalCards[rIdx];
      const pos = getLaneCardAnchor(rect, false, rIdx, rTotal);
      drawCard(ctx, card, pos.x, pos.y, pos.w, pos.h, { rot: card.tilt || 0, compact: true });
    }

    // Center Clash Pill
    const pStr = lane.playerStrength;
    const rStr = lane.rivalStrength;
    const clashText = pStr > rStr ? `YOU ${pStr} vs ${rStr} ★` : rStr > pStr ? `RIVAL ${rStr} vs ${pStr}` : pStr === 0 ? `CLASH 0 vs 0` : `TIE ${pStr} vs ${rStr}`;
    const pillBg = pStr > rStr ? '#1A7B47' : rStr > pStr ? '#B52936' : '#584426';
    const pillRim = pStr > rStr ? '#FFE074' : rStr > pStr ? '#FFA5AD' : '#C9A86A';

    ctx.fillStyle = pillBg;
    ctx.strokeStyle = pillRim;
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, rect.cx - 76, rect.clashY - 2, 152, 26, 13);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFDF5';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(clashText, rect.cx, rect.clashY + 15);
  }

  // Felt snap-ripples drawn once cleanly beneath all Player lane cards
  drawTableRipples(ctx, state.anim);

  for (let i = 0; i < 3; i++) {
    const rect = layout.lanes[i];
    const lane = state.lanes[i];
    const pTotal = lane.playerCards.length;
    for (let pIdx = 0; pIdx < pTotal; pIdx++) {
      const card = lane.playerCards[pIdx];
      const pos = getLaneCardAnchor(rect, true, pIdx, pTotal);
      drawCard(ctx, card, pos.x, pos.y, pos.w, pos.h, {
        rot: card.tilt || 0,
        glowColor: card.synergyTag ? '#FFE066' : null,
        compact: true,
      });
    }
  }
}

function drawRightRail(ctx, state, layout) {
  const rail = layout.rightRail;
  ctx.fillStyle = 'rgba(13, 46, 29, 0.84)';
  ctx.strokeStyle = '#C69738';
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, rail.x, rail.y, rail.w, rail.h, 14);
  ctx.fill();
  ctx.stroke();

  // Energy Crystals readout at top of right rail
  ctx.fillStyle = '#F6DFA0';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`ENERGY ${state.player.energy}/${state.player.maxEnergy}`, rail.x + rail.w / 2, rail.y + 22);

  for (let i = 0; i < state.player.maxEnergy; i++) {
    const gx = rail.x + rail.w / 2 + (i - (state.player.maxEnergy - 1) / 2) * 26;
    const gy = rail.y + 42;
    const active = i < state.player.energy;
    ctx.fillStyle = active ? '#3BA2FF' : '#263B32';
    ctx.strokeStyle = active ? '#FFE794' : '#5F776A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 10);
    ctx.lineTo(gx + 9, gy);
    ctx.lineTo(gx, gy + 10);
    ctx.lineTo(gx - 9, gy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 3D Stacked Draw Deck (6 layered paper edges)
  const dd = layout.drawDeckPos;
  for (let s = 5; s >= 1; s--) {
    ctx.fillStyle = s % 2 === 0 ? '#DDD0AC' : '#B9A780';
    roundRectPath(ctx, dd.x - s * 1.4, dd.y + s * 1.8, dd.w, dd.h, 8);
    ctx.fill();
  }
  drawCardBack(ctx, dd.x, dd.y, dd.w, dd.h, 0);

  // Deck remaining count pill
  ctx.fillStyle = '#143825';
  ctx.strokeStyle = '#F5CF6B';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, dd.x + 12, dd.y + dd.h - 24, dd.w - 24, 22, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFF6D4';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText(`DECK ${state.player.draw.length}`, dd.x + dd.w / 2, dd.y + dd.h - 9);

  // Angled Discard Fan with label placed cleanly below card stats
  const dc = layout.discardPos;
  const topDiscard = state.player.discard[state.player.discard.length - 1];
  if (topDiscard) {
    drawCard(ctx, topDiscard, dc.x + 8, dc.y - 4, 76, 98, { rot: 0.12, compact: true });
  } else {
    ctx.strokeStyle = 'rgba(245, 207, 107, 0.35)';
    ctx.setLineDash([5, 4]);
    roundRectPath(ctx, dc.x + 8, dc.y - 2, 76, 96, 8);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = 'rgba(13, 38, 24, 0.94)';
  ctx.strokeStyle = 'rgba(245, 207, 107, 0.45)';
  ctx.lineWidth = 1.2;
  roundRectPath(ctx, dc.x + 2, dc.y + 100, 88, 20, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#DDEFE3';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText(`DISCARD ${state.player.discard.length}`, dc.x + 46, dc.y + 114);

  // END TURN [E] Wax-Seal Button
  const btn = layout.endTurnBtn;
  const hovered = state.hoveredButton === 'end_turn';
  const btnGrad = ctx.createLinearGradient(btn.x, btn.y, btn.x, btn.y + btn.h);
  btnGrad.addColorStop(0, hovered ? '#F5C447' : '#D99B26');
  btnGrad.addColorStop(1, hovered ? '#B97810' : '#965A0A');
  ctx.fillStyle = btnGrad;
  ctx.strokeStyle = '#FFF0B2';
  ctx.lineWidth = 2.2;
  roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFDF5';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('END TURN [E]', btn.x + btn.w / 2, btn.y + 33);
}

function drawTargetingSpline(ctx, state, layout) {
  const handRects = getHandCardRects(state);
  const activeIdx = state.hoveredCard >= 0 ? state.hoveredCard : state.selectedCard;
  const cardRect = handRects[activeIdx];
  if (!cardRect || cardRect.card.cost > state.player.energy) return;

  const targetLaneIdx = state.hoveredLane >= 0 ? state.hoveredLane : suggestBestLane(state, cardRect.card);
  const laneRect = layout.lanes[targetLaneIdx];
  if (!laneRect || state.lanes[targetLaneIdx].playerCards.length >= 3) return;

  const sx = cardRect.cx;
  const sy = cardRect.y + 10;
  const ex = laneRect.cx;
  const ey = laneRect.playerY + 70;
  const ctrlX = (sx + ex) / 2;
  const ctrlY = Math.min(sy, ey) - 65;

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 224, 102, 0.92)';
  ctx.lineWidth = 3.2;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -state.anim.time * 36;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo(ctrlX, ctrlY, ex, ey);
  ctx.stroke();
  ctx.setLineDash([]);

  // Target reticle ring
  ctx.fillStyle = 'rgba(255, 224, 102, 0.25)';
  ctx.strokeStyle = '#FFE67A';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(ex, ey, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tactical play preview tag
  const ev = evaluateCardPlay(state, cardRect.card, targetLaneIdx, 'player');
  const tag = ev.synergy
    ? `+${ev.totalAtk} ATK · ${ev.synergy.name}`
    : ev.counterParry
      ? `+${ev.totalAtk} ATK · PARRY!`
      : `+${ev.totalAtk} ATK / +${ev.totalWrd} WRD`;

  ctx.font = 'bold 11px Georgia, serif';
  const tw = ctx.measureText(tag).width + 18;
  ctx.fillStyle = 'rgba(19, 44, 29, 0.92)';
  ctx.strokeStyle = '#FFE066';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, ex - tw / 2, ey - 38, tw, 22, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFE88F';
  ctx.textAlign = 'center';
  ctx.fillText(tag, ex, ey - 23);
  ctx.restore();
}

function drawPlayerBottomTray(ctx, state) {
  // Player avatar + Hearth HP medallion on left bottom
  ctx.fillStyle = 'rgba(13, 44, 28, 0.88)';
  ctx.strokeStyle = '#CFA041';
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, 26, 616, 262, 76, 14);
  ctx.fill();
  ctx.stroke();

  const mood = state.player.hp <= 10 ? 'hurt' : 'calm';
  drawPortrait(ctx, 'player', 64, 654, 28, mood);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFF5D6';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('GUILD DUELIST', 102, 642);
  ctx.fillStyle = '#C9E7D2';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('[1-6] Card · [A/S/D] Lane · [Enter]', 102, 661);
  ctx.fillText(`Best: ${state.bestCombo}`, 102, 678);

  // Player Hearth HP crest + Lanes Won badge cleanly separated on right side
  ctx.fillStyle = '#1CA05E';
  ctx.strokeStyle = '#FFE084';
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, 1002, 626, 250, 60, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFDF5';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('YOUR HEARTH HP', 1072, 646);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`${state.player.hp}/${state.player.maxHp}`, 1072, 673);

  ctx.fillStyle = '#13472A';
  roundRectPath(ctx, 1144, 634, 100, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#FFE894';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('LANES WON', 1194, 651);
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`${state.lanesWonCount}`, 1194, 672);
}

function drawPlayerHandFan(ctx, state) {
  const rects = getHandCardRects(state);
  // Draw unfocused cards first, then focused card last so it sits cleanly on top
  for (const r of rects) {
    if (r.isFocused) continue;
    drawCard(ctx, r.card, r.x, r.y, r.w, r.h, {
      rot: r.rot,
      playable: r.card.cost <= state.player.energy,
    });
  }
  for (const r of rects) {
    if (!r.isFocused) continue;
    drawCard(ctx, r.card, r.x, r.y, r.w, r.h, {
      rot: r.rot,
      selected: true,
      playable: r.card.cost <= state.player.energy,
      glowColor: '#FFE175',
    });
  }
}

function drawHoverTooltip(ctx, state, layout) {
  if (!state.hoveredDial && state.hoveredCharm < 0) return;
  let title = '';
  let body = '';
  if (state.hoveredDial) {
    title = 'Solstice Dial';
    body = 'Rotates clockwise each turn: Solar +2 ATK -> Tide +2 WRD -> Briar +1 ENG -> Ember PIERCE.';
  } else {
    const charm = CHARM_BY_ID[state.player.charms[state.hoveredCharm]];
    if (!charm) return;
    title = charm.name;
    body = charm.desc;
  }
  ctx.save();
  ctx.font = '12px Georgia, serif';
  const tw = Math.max(240, ctx.measureText(body).width + 28);
  const bx = layout.leftRail.x + 12;
  const by = 548;
  ctx.fillStyle = 'rgba(18, 42, 27, 0.96)';
  ctx.strokeStyle = '#F7D26A';
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, bx, by, tw, 52, 10);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFE488';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(title, bx + 12, by + 20);
  ctx.fillStyle = '#E8FAEE';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(body, bx + 12, by + 40);
  ctx.restore();
}
