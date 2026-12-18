// Luminous sunlit Title Screen, Guild Codex, Victory Screen, and Defeat Screen renderers.

import { drawConfetti } from './animations.js';
import { drawPortrait } from './art-portraits.js';
import { RIVALS } from './campaign.js';
import { CARD_BY_ID, CARDS, SUIT_META, SUITS } from './cards.js';
import { CHARM_BY_ID, CHARMS, drawCharmGlyph } from './charms.js';
import { SYNERGIES } from './combos.js';
import { TABLE_H, TABLE_W } from './lanes.js';
import { drawCard, drawSuitCrest } from './render-cards.js';
import { drawParlourBackground, renderTabletop, roundRectPath } from './render-table.js';

export const TITLE_BUTTONS = {
  play: { x: 416, y: 634, w: 266, h: 52 },
  codex: { x: 702, y: 634, w: 174, h: 52 },
};

export const VICTORY_BUTTONS = {
  next: { x: 396, y: 516, w: 234, h: 48 },
  replay: { x: 648, y: 516, w: 234, h: 48 },
};

export const DEFEAT_BUTTONS = {
  rematch: { x: 396, y: 516, w: 234, h: 48 },
  title: { x: 648, y: 516, w: 234, h: 48 },
};

export function getTitleRivalRects() {
  return RIVALS.map((rival, i) => ({
    rival,
    index: i,
    x: 118 + i * 214,
    y: 448,
    w: 196,
    h: 158,
  }));
}

/** Bright sunlit Title Screen with 4 hero cards + 5 selectable Rival portrait cards. */
export function renderTitleScreen(ctx, state) {
  drawParlourBackground(ctx, state.anim.time);

  // Cream-and-gold parchment crest banner at top
  const bannerW = 760;
  const bannerX = (TABLE_W - bannerW) / 2;
  const bannerGrad = ctx.createLinearGradient(bannerX, 34, bannerX, 152);
  bannerGrad.addColorStop(0, '#FFFDF4');
  bannerGrad.addColorStop(1, '#F6E7BD');
  ctx.fillStyle = bannerGrad;
  ctx.strokeStyle = '#D99F2B';
  ctx.lineWidth = 3.2;
  roundRectPath(ctx, bannerX, 34, bannerW, 118, 22);
  ctx.fill();
  ctx.stroke();

  // Inner brass trim
  ctx.strokeStyle = 'rgba(181, 126, 22, 0.45)';
  ctx.lineWidth = 1.4;
  roundRectPath(ctx, bannerX + 8, 42, bannerW - 16, 102, 16);
  ctx.stroke();

  // Flanking suit crests
  drawSuitCrest(ctx, 'solar', bannerX + 68, 93, 22);
  drawSuitCrest(ctx, 'briar', bannerX + 120, 93, 18);
  drawSuitCrest(ctx, 'tide', bannerX + bannerW - 120, 93, 18);
  drawSuitCrest(ctx, 'ember', bannerX + bannerW - 68, 93, 22);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#4B2809';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('HEARTHCROWN', TABLE_W / 2, 98);
  ctx.fillStyle = '#18673F';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('3-LANE SUNLIT GUILD CARD DUEL  ·  SOLSTICE DIAL & SYNERGIES', TABLE_W / 2, 130);

  // 4 huge fanned hero showcase cards across center-top stage
  const heroIds = ['sunblade', 'silver_crane', 'hearth_stag', 'hearth_drake'];
  const angles = [-0.14, -0.045, 0.045, 0.14];
  const liftY = [194, 174, 174, 194];
  for (let i = 0; i < 4; i++) {
    const card = CARD_BY_ID[heroIds[i]];
    const cx = 640 + (i - 1.5) * 164;
    drawCard(ctx, card, cx - 72, liftY[i], 144, 202, {
      rot: angles[i],
      glowColor: 'rgba(255, 229, 130, 0.72)',
    });
  }

  // Crisp feature ribbon beneath hero cards
  ctx.fillStyle = 'rgba(255, 249, 228, 0.94)';
  ctx.strokeStyle = '#C99632';
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, 182, 404, 916, 32, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3B250C';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('36 Illustrated Cards  ·  4 Color+Shape Suits  ·  4 Cross-Lane Combos  ·  12 Guild Charms  ·  Choose Your Rival Below', TABLE_W / 2, 425);

  // 5 Rival Storybook Portrait Cards
  for (const rRect of getTitleRivalRects()) {
    const isSel = state.rivalIndex === rRect.index;
    const hovered = state.hoveredButton === `rival_${rRect.index}`;
    const cardGrad = ctx.createLinearGradient(rRect.x, rRect.y, rRect.x, rRect.y + rRect.h);
    cardGrad.addColorStop(0, isSel ? '#FFF9DF' : '#F3E8C8');
    cardGrad.addColorStop(1, isSel ? '#F6DFA0' : '#DECBA1');

    ctx.fillStyle = cardGrad;
    ctx.strokeStyle = isSel ? '#E89A10' : hovered ? '#FFE175' : '#8A6427';
    ctx.lineWidth = isSel ? 3.5 : 2;
    roundRectPath(ctx, rRect.x, rRect.y, rRect.w, rRect.h, 14);
    ctx.fill();
    ctx.stroke();

    drawPortrait(ctx, rRect.rival.id, rRect.x + rRect.w / 2, rRect.y + 46, 34, isSel ? 'smug' : 'calm');

    ctx.textAlign = 'center';
    ctx.fillStyle = '#2B1808';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(rRect.rival.name, rRect.x + rRect.w / 2, rRect.y + 102);

    ctx.fillStyle = '#5B3E1D';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(rRect.rival.title, rRect.x + rRect.w / 2, rRect.y + 120);

    // HP & Suit Pill
    ctx.fillStyle = rRect.rival.badgeColor;
    roundRectPath(ctx, rRect.x + 24, rRect.y + 130, rRect.w - 48, 20, 9);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(`HP ${rRect.rival.hp} · ${rRect.rival.favoredSuits.map((s) => s.toUpperCase()).join('/')}`, rRect.x + rRect.w / 2, rRect.y + 144);
  }

  // Gleaming Play & Codex CTA buttons
  drawActionButton(ctx, TITLE_BUTTONS.play, 'PLAY CAMPAIGN [ENTER]', state.hoveredButton === 'play', '#1C8A50', '#115B34', '#FFE58A');
  drawActionButton(ctx, TITLE_BUTTONS.codex, 'CODEX [H]', state.hoveredButton === 'codex', '#266EA8', '#154772', '#E2F3FF');
}

/** Radiant cream-ivory & emerald-gold Victory card over visible victorious tabletop. */
export function renderVictoryScreen(ctx, state) {
  renderTabletop(ctx, state);

  // Subtle translucent backdrop dim so background cards drop into clean visual depth
  ctx.fillStyle = 'rgba(10, 34, 24, 0.36)';
  ctx.fillRect(0, 0, TABLE_W, TABLE_H);

  drawConfetti(ctx, state.anim);

  const cardW = 556;
  const cardH = 428;
  const cx = (TABLE_W - cardW) / 2;
  const cy = 144;

  // Unclipped flanking hero cards cleanly outside modal edges
  drawCard(ctx, CARD_BY_ID.sunblade, 255 - 58, cy + 122, 116, 164, { rot: -0.09, glowColor: '#FFE066' });
  drawCard(ctx, CARD_BY_ID.hearth_stag, 1025 - 58, cy + 122, 116, 164, { rot: 0.09, glowColor: '#3FE088' });

  // Warm cream-ivory & emerald-gold parchment card
  ctx.save();
  ctx.shadowColor = 'rgba(14, 48, 28, 0.5)';
  ctx.shadowBlur = 28;
  const pGrad = ctx.createLinearGradient(cx, cy, cx, cy + cardH);
  pGrad.addColorStop(0, '#FFFDF5');
  pGrad.addColorStop(1, '#F6EBC8');
  ctx.fillStyle = pGrad;
  ctx.strokeStyle = '#E2AF34';
  ctx.lineWidth = 4;
  roundRectPath(ctx, cx, cy, cardW, cardH, 24);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  ctx.strokeStyle = '#1CA05E';
  ctx.lineWidth = 2;
  roundRectPath(ctx, cx + 10, cy + 10, cardW - 20, cardH - 20, 17);
  ctx.stroke();

  // Radiant Emerald-Gold VICTORY Ribbon
  const ribGrad = ctx.createLinearGradient(cx + 80, cy - 20, cx + cardW - 80, cy + 48);
  ribGrad.addColorStop(0, '#1B8C52');
  ribGrad.addColorStop(0.5, '#25B66B');
  ribGrad.addColorStop(1, '#1B8C52');
  ctx.fillStyle = ribGrad;
  ctx.strokeStyle = '#FFE488';
  ctx.lineWidth = 3;
  roundRectPath(ctx, cx + 92, cy - 22, cardW - 184, 68, 18);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFDF4';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('VICTORY', TABLE_W / 2, cy + 24);

  // Portraits header neatly spaced outside center headline
  drawPortrait(ctx, 'player', cx + 64, cy + 106, 34, 'triumphant');
  drawPortrait(ctx, state.rivalProfile.id, cx + cardW - 64, cy + 106, 34, 'hurt');

  ctx.fillStyle = '#1D5E38';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`Dealt Final Blow to ${state.rivalProfile.name}!`, TABLE_W / 2, cy + 98, cardW - 224);
  ctx.fillStyle = '#6B4817';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Rival Hearth 0/${state.rival.maxHp}  ·  Your Hearth ${state.player.hp}/${state.player.maxHp}`, TABLE_W / 2, cy + 124);

  // Crisp 4-Cell Match Ledger
  const charmEarned = CHARM_BY_ID[state.earnedCharm];
  drawLedgerGrid(ctx, cx + 34, cy + 160, cardW - 68, [
    { label: 'FINAL SCORE', value: String(state.score), color: '#1B663E' },
    { label: 'LANES WON', value: `${state.lastTurnLanesWon || 3}/3`, color: '#1B663E' },
    { label: 'BEST COMBO', value: state.bestCombo, color: '#B06C09' },
    { label: 'CHARM EARNED', value: charmEarned ? charmEarned.name : 'Guild Crown', color: '#1B663E' },
  ], '#DCF4E5', '#279B5E');

  // Charm wax seal badge
  if (charmEarned) {
    ctx.fillStyle = charmEarned.color;
    ctx.strokeStyle = '#E8AF36';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(TABLE_W / 2, cy + 322, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawCharmGlyph(ctx, charmEarned.id, TABLE_W / 2, cy + 322, 15);
  }

  drawActionButton(ctx, VICTORY_BUTTONS.next, 'NEXT RIVAL [ENTER]', state.hoveredButton === 'next', '#1C8A50', '#115B34', '#FFE58A');
  drawActionButton(ctx, VICTORY_BUTTONS.replay, 'PLAY AGAIN [R]', state.hoveredButton === 'replay', '#D69422', '#9A6209', '#FFF4C8');
  ctx.restore();
}

/** Warm cream-parchment & unmistakable ruby-crimson Defeat card over clear tabletop. */
export function renderDefeatScreen(ctx, state) {
  renderTabletop(ctx, state);

  ctx.fillStyle = 'rgba(36, 12, 16, 0.42)';
  ctx.fillRect(0, 0, TABLE_W, TABLE_H);

  const cardW = 556;
  const cardH = 428;
  const cx = (TABLE_W - cardW) / 2;
  const cy = 144;

  // Unclipped flanking ember rival showcase cards outside modal edges
  drawCard(ctx, CARD_BY_ID.hearth_drake, 255 - 58, cy + 122, 116, 164, { rot: -0.09, glowColor: '#FF6B78' });
  drawCard(ctx, CARD_BY_ID.kiln_titan, 1025 - 58, cy + 122, 116, 164, { rot: 0.09, glowColor: '#FF6B78' });

  ctx.save();
  ctx.shadowColor = 'rgba(56, 10, 14, 0.5)';
  ctx.shadowBlur = 28;
  const pGrad = ctx.createLinearGradient(cx, cy, cx, cy + cardH);
  pGrad.addColorStop(0, '#FFFBF5');
  pGrad.addColorStop(1, '#F5DFD6');
  ctx.fillStyle = pGrad;
  ctx.strokeStyle = '#C9444B';
  ctx.lineWidth = 4;
  roundRectPath(ctx, cx, cy, cardW, cardH, 24);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  ctx.strokeStyle = '#D99E30';
  ctx.lineWidth = 2;
  roundRectPath(ctx, cx + 10, cy + 10, cardW - 20, cardH - 20, 17);
  ctx.stroke();

  // Unmistakable Ruby-Crimson DEFEAT Wax-Seal Ribbon
  const ribGrad = ctx.createLinearGradient(cx + 80, cy - 20, cx + cardW - 80, cy + 48);
  ribGrad.addColorStop(0, '#A61D28');
  ribGrad.addColorStop(0.5, '#DC3744');
  ribGrad.addColorStop(1, '#A61D28');
  ctx.fillStyle = ribGrad;
  ctx.strokeStyle = '#FFE299';
  ctx.lineWidth = 3;
  roundRectPath(ctx, cx + 92, cy - 22, cardW - 184, 68, 18);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFDF8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('DEFEAT', TABLE_W / 2, cy + 24);

  // Triumphant Rival portrait vs fallen Player neatly spaced
  drawPortrait(ctx, state.rivalProfile.id, cx + 64, cy + 106, 34, 'triumphant');
  drawPortrait(ctx, 'player', cx + cardW - 64, cy + 106, 34, 'hurt');

  ctx.fillStyle = '#8F1924';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`Hearth Breached by ${state.rivalProfile.name}`, TABLE_W / 2, cy + 98, cardW - 224);
  ctx.fillStyle = '#5E3824';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Rival Hearth ${state.rival.hp}/${state.rival.maxHp}  ·  Your Hearth 0/${state.player.maxHp}`, TABLE_W / 2, cy + 124);

  drawLedgerGrid(ctx, cx + 34, cy + 160, cardW - 68, [
    { label: 'FINAL SCORE', value: String(state.score), color: '#8C1D27' },
    { label: 'TURN REACHED', value: `Turn ${state.turn}`, color: '#7A3E1D' },
    { label: 'BEST COMBO', value: state.bestCombo, color: '#9C5C08' },
    { label: 'FELL TO', value: state.rivalProfile.name, color: '#8C1D27' },
  ], '#FBE7E4', '#C94750');

  drawActionButton(ctx, DEFEAT_BUTTONS.rematch, 'REMATCH [ENTER]', state.hoveredButton === 'rematch', '#C42D39', '#8A1721', '#FFE499');
  drawActionButton(ctx, DEFEAT_BUTTONS.title, 'TITLE SCREEN [T]', state.hoveredButton === 'title', '#3C6B94', '#224768', '#E5F2FF');
  ctx.restore();
}

function drawLedgerGrid(ctx, x, y, w, items, bgCol, borderCol) {
  const cellW = (w - 16) / 2;
  const cellH = 60;
  for (let i = 0; i < items.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const rx = x + col * (cellW + 16);
    const ry = y + row * (cellH + 12);

    ctx.fillStyle = bgCol;
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.4;
    roundRectPath(ctx, rx, ry, cellW, cellH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#5B4527';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(items[i].label, rx + cellW / 2, ry + 22);
    ctx.fillStyle = items[i].color;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(items[i].value, rx + cellW / 2, ry + 45, cellW - 18);
  }
}

function drawActionButton(ctx, rect, label, hovered, topCol, botCol, rimCol) {
  const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  g.addColorStop(0, hovered ? '#F5C447' : topCol);
  g.addColorStop(1, hovered ? '#B97810' : botCol);
  ctx.fillStyle = g;
  ctx.strokeStyle = rimCol;
  ctx.lineWidth = 2.4;
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFDF5';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + 32);
}

/** Sunlit Guild Codex browsing all 36 illustrated cards, 4 synergies, and 12 charms. */
export function renderCodexScreen(ctx, state) {
  drawParlourBackground(ctx, state.anim.time);

  ctx.fillStyle = 'rgba(255, 250, 232, 0.96)';
  ctx.strokeStyle = '#D99F2B';
  ctx.lineWidth = 3;
  roundRectPath(ctx, 38, 28, TABLE_W - 76, TABLE_H - 56, 20);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#4B2809';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('GUILD CODEX · 36 CARDS & 4 SYNERGIES', 68, 70);

  // Suit filter tabs
  const filters = ['all', ...SUITS];
  filters.forEach((f, idx) => {
    const tx = 70 + idx * 102;
    const ty = 86;
    const active = state.codexSuit === f;
    ctx.fillStyle = active ? (f === 'all' ? '#1C8A50' : SUIT_META[f].color) : '#E5D7B4';
    roundRectPath(ctx, tx, ty, 92, 30, 9);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = active ? '#FFFFFF' : '#422B10';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(f.toUpperCase(), tx + 46, ty + 20);
  });

  // Back button
  drawActionButton(ctx, { x: 1054, y: 44, w: 158, h: 42 }, 'BACK [ESC/H]', state.hoveredButton === 'codex_back', '#1D5E8F', '#113B5E', '#FFE58A');

  const list = state.codexSuit === 'all' ? CARDS.slice(0, 12) : CARDS.filter((c) => c.suit === state.codexSuit);
  for (let i = 0; i < Math.min(12, list.length); i++) {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = 68 + col * 144;
    const y = 132 + row * 194;
    drawCard(ctx, list[i], x, y, 128, 178, { compact: false });
  }

  // Right-side Cross-Lane Synergies & Charms Panel
  ctx.fillStyle = '#EFE3C1';
  ctx.strokeStyle = '#C99632';
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, 944, 132, 268, 386, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#4B2809';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('CROSS-LANE SYNERGIES', 1078, 158);
  SYNERGIES.forEach((syn, idx) => {
    const sy = 176 + idx * 54;
    ctx.fillStyle = '#FFFDF5';
    roundRectPath(ctx, 958, sy, 240, 44, 9);
    ctx.fill();
    ctx.fillStyle = syn.color;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(syn.name, 1078, sy + 18);
    ctx.fillStyle = '#4B371C';
    ctx.font = '10px Georgia, serif';
    ctx.fillText(syn.desc, 1078, sy + 34, 224);
  });

  ctx.fillStyle = '#4B2809';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`UNLOCKED CHARMS (${state.unlockedCharms.length}/12)`, 1078, 412);
  CHARMS.slice(0, 6).forEach((ch, idx) => {
    const cx = 982 + (idx % 3) * 96;
    const cy = 448 + Math.floor(idx / 3) * 44;
    ctx.fillStyle = ch.color;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fill();
    drawCharmGlyph(ctx, ch.id, cx, cy, 12);
  });

  // Footer note
  ctx.fillStyle = '#5B401B';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Click suit tabs above to inspect all 36 illustrated cards (9 Solar, 9 Tide, 9 Briar, 9 Ember).', TABLE_W / 2, 670);
}
