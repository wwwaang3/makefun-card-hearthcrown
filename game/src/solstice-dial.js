// Shifting Solstice Dial: rotates clockwise each turn with active phase + next forecast.

import { SUIT_BRIAR, SUIT_EMBER, SUIT_META, SUIT_SOLAR, SUIT_TIDE } from './cards.js';
import { roundPath } from './render-cards.js';

export const SOLSTICE_PHASES = [
  {
    id: 'solar_flare',
    name: 'Solar Flare',
    suit: SUIT_SOLAR,
    bonusText: 'Solar +2 PWR',
    short: '+2 ATK',
    color: SUIT_META[SUIT_SOLAR].color,
    angle: -Math.PI / 2,
  },
  {
    id: 'tide_surge',
    name: 'Tide Surge',
    suit: SUIT_TIDE,
    bonusText: 'Tide +2 WRD',
    short: '+2 WRD',
    color: SUIT_META[SUIT_TIDE].color,
    angle: 0,
  },
  {
    id: 'briar_bloom',
    name: 'Briar Bloom',
    suit: SUIT_BRIAR,
    bonusText: 'Briar +1 ENG',
    short: '+1 ENG',
    color: SUIT_META[SUIT_BRIAR].color,
    angle: Math.PI / 2,
  },
  {
    id: 'ember_forge',
    name: 'Ember Forge',
    suit: SUIT_EMBER,
    bonusText: 'Ember PIERCE',
    short: 'PIERCE',
    color: SUIT_META[SUIT_EMBER].color,
    angle: Math.PI,
  },
];

export function getActivePhase(phaseIndex) {
  const idx = ((phaseIndex % SOLSTICE_PHASES.length) + SOLSTICE_PHASES.length) % SOLSTICE_PHASES.length;
  return SOLSTICE_PHASES[idx];
}

export function getNextPhase(phaseIndex) {
  return getActivePhase(phaseIndex + 1);
}

/** Render ornate clockwork-brass Solstice Dial with rotating needle and active/next readouts. */
export function drawSolsticeDial(ctx, cx, cy, r, phaseIndex, needleAngle, hovered = false) {
  const active = getActivePhase(phaseIndex);
  const next = getNextPhase(phaseIndex);

  ctx.save();
  // Soft panel card backing behind dial
  const panelX = cx - 98;
  const panelY = cy - r - 38;
  const panelW = 196;
  const panelH = r * 2 + 126;

  ctx.fillStyle = 'rgba(13, 46, 29, 0.84)';
  ctx.strokeStyle = hovered ? '#F6D16B' : '#C69738';
  ctx.lineWidth = hovered ? 2.5 : 1.8;
  roundPath(ctx, panelX, panelY, panelW, panelH, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F6DFA0';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SOLSTICE DIAL', cx, panelY + 20);

  // Outer brass gear rim
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = '#B88424';
    ctx.fillRect(-3.5, -r - 5, 7, 8);
    ctx.restore();
  }

  const brassGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
  brassGrad.addColorStop(0, '#FBE294');
  brassGrad.addColorStop(0.68, '#C8922E');
  brassGrad.addColorStop(1, '#754E10');
  ctx.fillStyle = brassGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Four colored quadrants
  for (let i = 0; i < 4; i++) {
    const ph = SOLSTICE_PHASES[i];
    const startA = ph.angle - Math.PI / 4;
    const endA = ph.angle + Math.PI / 4;
    const isCurrent = ph.id === active.id;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r * 0.82, startA, endA);
    ctx.closePath();
    ctx.fillStyle = ph.color;
    ctx.globalAlpha = isCurrent ? 0.96 : 0.42;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#3B2508';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Quadrant emblem dot
    const mx = Math.cos(ph.angle) * r * 0.56;
    const my = Math.sin(ph.angle) * r * 0.56;
    ctx.fillStyle = isCurrent ? '#FFFDF2' : 'rgba(255,250,235,0.78)';
    ctx.beginPath();
    ctx.arc(mx, my, isCurrent ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Inner clockwork ring
  ctx.fillStyle = '#2A1D0D';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#F7D372';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Rotating brass pointer needle
  ctx.save();
  ctx.rotate(needleAngle);
  ctx.fillStyle = '#FFF6D6';
  ctx.strokeStyle = '#3D2506';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(r * 0.72, 0);
  ctx.lineTo(-r * 0.16, -7);
  ctx.lineTo(-r * 0.26, 0);
  ctx.lineTo(-r * 0.16, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Center jewel cap
  ctx.fillStyle = active.color;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFF6D2';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Active & Next pills
  const activeY = cy + r + 16;
  ctx.fillStyle = active.color;
  roundPath(ctx, cx - 84, activeY, 168, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(`${active.name}: ${active.bonusText}`, cx, activeY + 18);

  ctx.fillStyle = 'rgba(255, 246, 214, 0.9)';
  ctx.font = '11px Georgia, serif';
  ctx.fillText(`Next -> ${next.name} (${next.short})`, cx, activeY + 44);
  ctx.restore();
}
