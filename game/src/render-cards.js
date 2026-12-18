// High-legibility parchment card renderer, geometric suit crests, and embossed card backs.

import { drawCardArt } from './art-cards.js';
import { SUIT_META } from './cards.js';

export function roundPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Distinct color + geometric crest per suit so suits never rely on text alone. */
export function drawSuitCrest(ctx, suit, cx, cy, r) {
  const meta = SUIT_META[suit] || SUIT_META.solar;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = meta.color;
  ctx.strokeStyle = '#FFFDF5';
  ctx.lineWidth = Math.max(1.2, r * 0.14);

  if (meta.shape === 'sunburst') {
    // 8-point Sunburst
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const rad = i % 2 === 0 ? r : r * 0.52;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (meta.shape === 'wave') {
    // Crescent Wave crest
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.moveTo(-r * 0.56, r * 0.15);
    ctx.quadraticCurveTo(-r * 0.1, -r * 0.52, r * 0.52, -r * 0.08);
    ctx.quadraticCurveTo(r * 0.1, -r * 0.1, -r * 0.32, r * 0.36);
    ctx.closePath();
    ctx.fill();
  } else if (meta.shape === 'leaf') {
    // Three-Leaf Crown crest
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.rotate(i * 0.62);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.42, r * 0.28, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Twin-Flame crest
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.85, -r * 0.15, r * 0.46, r * 0.78);
    ctx.lineTo(0, r * 0.45);
    ctx.lineTo(-r * 0.46, r * 0.78);
    ctx.quadraticCurveTo(-r * 0.85, -r * 0.15, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/** Render an embossed emerald-and-gold Hearthcrown card back. */
export function drawCardBack(ctx, x, y, w, h, rot = 0) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rot);
  const bx = -w / 2;
  const by = -h / 2;
  const rad = Math.max(6, w * 0.09);

  // Soft shadow & thick parchment edge
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  roundPath(ctx, bx + 2, by + 4, w, h, rad);
  ctx.fill();
  ctx.fillStyle = '#E8D9B5';
  roundPath(ctx, bx, by + 2.5, w, h, rad);
  ctx.fill();

  const backGrad = ctx.createLinearGradient(bx, by, bx + w, by + h);
  backGrad.addColorStop(0, '#185437');
  backGrad.addColorStop(1, '#0C301E');
  ctx.fillStyle = backGrad;
  ctx.strokeStyle = '#E5BD59';
  ctx.lineWidth = 2;
  roundPath(ctx, bx, by, w, h, rad);
  ctx.fill();
  ctx.stroke();

  // Inner filigree diamond border
  ctx.strokeStyle = 'rgba(245, 207, 107, 0.55)';
  ctx.lineWidth = 1.2;
  roundPath(ctx, bx + 6, by + 6, w - 12, h - 12, Math.max(4, rad - 3));
  ctx.stroke();

  // Center Hearthcrown emblem
  ctx.fillStyle = '#EFC75E';
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.16);
  ctx.lineTo(w * 0.18, 0);
  ctx.lineTo(0, h * 0.16);
  ctx.lineTo(-w * 0.18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Render a full-face HEARTHCROWN card with:
 * - layered 3px paper bottom cardstock
 * - oversized Cost Gem (top-left)
 * - geometric Suit Crest (top-right)
 * - unique painted art window
 * - crisp bold bottom ATK / WRD badges & 1-word trait with >= 8px bottom border clearance.
 */
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const {
    rot = 0,
    selected = false,
    playable = true,
    glowColor = null,
    compact = false,
  } = opts;

  const meta = SUIT_META[card.suit] || SUIT_META.solar;
  const rad = Math.max(7, w * 0.085);

  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rot);
  const bx = -w / 2;
  const by = -h / 2;

  // Drop shadow / selection glow
  if (selected || glowColor) {
    ctx.shadowColor = glowColor || '#FFE175';
    ctx.shadowBlur = selected ? 18 : 12;
  } else {
    ctx.shadowColor = 'rgba(5, 18, 10, 0.42)';
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 5;
  }

  // Thick 3px layered bottom cardstock paper edge
  ctx.fillStyle = '#CAB993';
  roundPath(ctx, bx, by + 3, w, h, rad);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Cream parchment body + suit-colored beveled frame
  ctx.fillStyle = '#FFF9EA';
  ctx.strokeStyle = selected ? '#FFE37A' : meta.color;
  ctx.lineWidth = selected ? 3.2 : 2.5;
  roundPath(ctx, bx, by, w, h, rad);
  ctx.fill();
  ctx.stroke();

  // Inner suit accent tint band
  ctx.fillStyle = meta.light;
  roundPath(ctx, bx + 4, by + 4, w - 8, h - 8, Math.max(4, rad - 3));
  ctx.fill();

  // Art window
  const artPadX = Math.max(6, w * 0.065);
  const artY = by + h * 0.155;
  const artW = w - artPadX * 2;
  const artH = h * 0.39;
  drawCardArt(ctx, card.artKey || card.id, bx + artPadX, artY, artW, artH, card.suit);
  ctx.strokeStyle = meta.deep;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(bx + artPadX, artY, artW, artH);

  // Card Name banner right beneath art window
  const nameY = artY + artH + Math.max(3, h * 0.02);
  const nameH = Math.max(15, h * 0.115);
  ctx.fillStyle = '#FFFDF5';
  ctx.strokeStyle = 'rgba(92, 68, 28, 0.25)';
  ctx.lineWidth = 1;
  roundPath(ctx, bx + artPadX, nameY, artW, nameH, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#26180B';
  ctx.textAlign = 'center';
  const nameFontPx = Math.max(9, Math.round(w * (compact ? 0.098 : 0.1)));
  ctx.font = `bold ${nameFontPx}px Georgia, serif`;
  ctx.fillText(card.name, 0, nameY + nameH * 0.72, artW - 6);

  // Bottom stat pills with >= 8px bottom border clearance
  const bottomClear = Math.max(8, Math.round(h * 0.055));
  const statH = Math.max(19, Math.round(h * 0.15));
  const statY = by + h - bottomClear - statH;
  const atkVal = card.atk + (card.bonusAtk || 0);
  const wrdVal = card.wrd + (card.bonusWrd || 0);
  const pillW = Math.round((artW - 6) * 0.48);

  // Dedicated 1-word trait ribbon cleanly above stat pills (zero overlap!)
  if (card.trait && card.trait !== 'NONE' && w >= 86) {
    const traitY = nameY + nameH + 2;
    const traitH = Math.max(11, statY - traitY - 3);
    ctx.fillStyle = 'rgba(255, 253, 245, 0.85)';
    roundPath(ctx, bx + artPadX + 4, traitY, artW - 8, traitH, 4);
    ctx.fill();
    ctx.fillStyle = meta.deep;
    ctx.font = `bold ${Math.max(8, Math.round(w * 0.078))}px Georgia, serif`;
    ctx.fillText(card.trait, 0, traitY + traitH * 0.76, artW - 10);
  }

  // ATK pill (left) with crisp vector sword icon
  const atkX = bx + artPadX;
  ctx.fillStyle = '#B82834';
  roundPath(ctx, atkX, statY, pillW, statH, 5);
  ctx.fill();
  drawMiniSword(ctx, atkX + pillW * 0.28, statY + statH * 0.5, statH * 0.34);
  ctx.fillStyle = '#FFFFFF';
  const statFontPx = Math.max(11, Math.round(w * 0.11));
  ctx.font = `bold ${statFontPx}px Georgia, serif`;
  ctx.fillText(String(atkVal), atkX + pillW * 0.68, statY + statH * 0.72);

  // WRD pill (right) with crisp vector shield icon
  const wrdX = bx + artPadX + artW - pillW;
  ctx.fillStyle = '#1B66B8';
  roundPath(ctx, wrdX, statY, pillW, statH, 5);
  ctx.fill();
  drawMiniShield(ctx, wrdX + pillW * 0.28, statY + statH * 0.5, statH * 0.34);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(String(wrdVal), wrdX + pillW * 0.68, statY + statH * 0.72);

  // Top-left oversized Cost Gem (>= 26px at standard hand size)
  const gemR = Math.max(13, Math.round(w * 0.135));
  const gemX = bx + gemR * 0.88 + 2;
  const gemY = by + gemR * 0.88 + 2;
  ctx.fillStyle = playable ? '#1D6DC2' : '#6A7178';
  ctx.strokeStyle = '#FFE48C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gemX, gemY - gemR);
  ctx.lineTo(gemX + gemR * 0.92, gemY);
  ctx.lineTo(gemX, gemY + gemR);
  ctx.lineTo(gemX - gemR * 0.92, gemY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.max(13, Math.round(gemR * 1.1))}px Georgia, serif`;
  ctx.fillText(String(card.cost), gemX, gemY + gemR * 0.38);

  // Top-right Suit Crest (Color + Geometric Shape)
  const crestR = Math.max(10, Math.round(w * 0.105));
  drawSuitCrest(ctx, card.suit, bx + w - crestR - 6, by + crestR + 5, crestR);

  // Dim subtly if unpayable in hand
  if (!playable) {
    ctx.fillStyle = 'rgba(20, 32, 24, 0.28)';
    roundPath(ctx, bx, by, w, h, rad);
    ctx.fill();
  }

  ctx.restore();
}

function drawMiniSword(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.6);
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(-r * 0.22, -r * 1.1, r * 0.44, r * 1.5);
  ctx.fillRect(-r * 0.65, r * 0.25, r * 1.3, r * 0.28);
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.45);
  ctx.lineTo(r * 0.34, -r * 1.05);
  ctx.lineTo(-r * 0.34, -r * 1.05);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMiniShield(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#FFFDF5';
  ctx.beginPath();
  ctx.moveTo(-r * 0.85, -r * 0.95);
  ctx.lineTo(r * 0.85, -r * 0.95);
  ctx.lineTo(r * 0.78, r * 0.15);
  ctx.quadraticCurveTo(0, r * 1.25, 0, r * 1.25);
  ctx.quadraticCurveTo(0, r * 1.25, -r * 0.78, r * 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
