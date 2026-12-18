// Tactile tabletop animations: card slide/snap tilt, felt ripples, braided synergy beams, callouts, confetti.

import { roundPath } from './render-cards.js';

export function createAnimSystem() {
  return {
    flights: [],
    ripples: [],
    beams: [],
    callouts: [],
    confetti: [],
    dialAngle: -Math.PI / 2,
    dialTarget: -Math.PI / 2,
    time: 0,
    shake: 0,
  };
}

export function spawnFlight(anim, cardUid, fromX, fromY, toX, toY, duration = 0.28) {
  anim.flights.push({
    cardUid,
    fromX,
    fromY,
    toX,
    toY,
    t: 0,
    duration,
  });
}

export function spawnRipple(anim, x, y, color = '#F6D365', maxR = 76) {
  anim.ripples.push({
    x,
    y,
    color,
    maxR,
    t: 0,
    duration: 0.55,
  });
}

export function spawnSynergyBeam(anim, x1, y1, x2, y2, color = '#F3B634', label = '') {
  anim.beams.push({
    x1,
    y1,
    x2,
    y2,
    color,
    label,
    t: 0,
    duration: 1.4,
    frozen: false,
  });
}

export function spawnCallout(anim, x, y, text, color = '#FFE38A', bg = 'rgba(20, 46, 31, 0.92)') {
  // Stagger vertically if another recent callout sits nearby so badges never overlap
  let adjustedY = y;
  for (const existing of anim.callouts) {
    if (Math.abs(existing.x - x) < 120 && Math.abs(existing.y - adjustedY) < 28) {
      adjustedY -= 30;
    }
  }
  anim.callouts.push({
    x,
    y: adjustedY,
    text,
    color,
    bg,
    t: 0,
    duration: 1.45,
    frozen: false,
  });
}

export function spawnConfetti(anim, count = 48) {
  const palette = ['#F7CE4E', '#20B46B', '#4AA1F2', '#FFE894', '#FFF9DC'];
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.25;
    const speed = 190 + Math.random() * 310;
    anim.confetti.push({
      x: 640 + (Math.random() - 0.5) * 520,
      y: 280 + (Math.random() - 0.5) * 140,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 70,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 8,
      size: 7 + Math.random() * 8,
      color: palette[i % palette.length],
      t: 0,
      duration: 2.8 + Math.random() * 1.1,
    });
  }
}

export function stepAnimations(anim, dt) {
  anim.time += dt;
  anim.shake = Math.max(0, anim.shake - dt * 28);

  // Smooth spring rotation on Solstice Dial pointer needle
  let diff = anim.dialTarget - anim.dialAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  anim.dialAngle += diff * Math.min(1, dt * 8);

  anim.flights = anim.flights.filter((f) => {
    f.t += dt;
    return f.t < f.duration;
  });
  anim.ripples = anim.ripples.filter((r) => {
    r.t += dt;
    return r.t < r.duration;
  });
  anim.beams = anim.beams.filter((b) => {
    if (!b.frozen) b.t += dt;
    return b.t < b.duration;
  });
  anim.callouts = anim.callouts.filter((c) => {
    if (!c.frozen) c.t += dt;
    return c.t < c.duration;
  });
  anim.confetti = anim.confetti.filter((p) => {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
    p.rot += p.vrot * dt;
    return p.t < p.duration;
  });
}

/** Draw expanding felt snap-ripples underneath lane cards so card artwork stays unobstructed. */
export function drawTableRipples(ctx, anim) {
  for (const r of anim.ripples) {
    const p = Math.min(1, r.t / r.duration);
    const rad = 28 + p * r.maxR;
    ctx.save();
    ctx.strokeStyle = r.color;
    ctx.globalAlpha = (1 - p * 0.55) * 0.9;
    ctx.lineWidth = 3.5 * (1 - p * 0.4);
    ctx.beginPath();
    ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r.x, r.y, rad * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/** Draw braided golden synergy beams and floating non-overlapping callouts. */
export function drawTableEffects(ctx, anim) {

  // 2. Braided golden cross-lane synergy beams
  for (const b of anim.beams) {
    const p = b.frozen ? 0.32 : Math.min(1, b.t / b.duration);
    const alpha = b.frozen ? 0.92 : p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
    const midX = (b.x1 + b.x2) / 2;
    const midY = Math.min(b.y1, b.y2) - 48;

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.quadraticCurveTo(midX, midY, b.x2, b.y2);
    ctx.stroke();

    // Inner bright braided filament
    ctx.strokeStyle = '#FFF9D8';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -anim.time * 42;
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.quadraticCurveTo(midX, midY + 6, b.x2, b.y2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (b.label) {
      ctx.font = 'bold 12px Georgia, serif';
      const tw = ctx.measureText(b.label).width + 20;
      ctx.fillStyle = 'rgba(25, 19, 8, 0.9)';
      ctx.strokeStyle = '#F7D26A';
      ctx.lineWidth = 1.6;
      roundPath(ctx, midX - tw / 2, midY - 4, tw, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFE999';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, midX, midY + 12);
    }
    ctx.restore();
  }

  // 3. Floating damage & combo pills
  for (const c of anim.callouts) {
    const p = c.frozen ? 0.25 : Math.min(1, c.t / c.duration);
    const alpha = c.frozen ? 0.97 : p < 0.15 ? p / 0.15 : 1 - Math.max(0, (p - 0.55) / 0.45);
    const rise = c.frozen ? 0 : p * 22;

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = 'bold 13px Georgia, serif';
    const tw = ctx.measureText(c.text).width + 22;
    const bx = Math.max(250, Math.min(1030 - tw, c.x - tw / 2));
    const by = c.y - rise;

    ctx.fillStyle = c.bg;
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 1.8;
    roundPath(ctx, bx, by, tw, 25, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = c.color;
    ctx.textAlign = 'center';
    ctx.fillText(c.text, bx + tw / 2, by + 17);
    ctx.restore();
  }
}

export function drawConfetti(ctx, anim) {
  for (const p of anim.confetti) {
    const alpha = Math.max(0, 1 - Math.pow(p.t / p.duration, 2));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
    ctx.restore();
  }
}
