// Multi-layer painted storybook portraits for all 5 Rivals and the Guild Player Champion.

function drawFaceAndEyes(ctx, r, skinTop, skinBot, eyeCol, mood, browTilt = 0) {
  const faceGrad = ctx.createLinearGradient(0, -r * 0.45, 0, r * 0.45);
  faceGrad.addColorStop(0, skinTop);
  faceGrad.addColorStop(1, skinBot);
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.04, r * 0.36, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm cheek tint
  ctx.fillStyle = 'rgba(220, 105, 85, 0.26)';
  ctx.beginPath();
  ctx.arc(-r * 0.18, r * 0.13, r * 0.09, 0, Math.PI * 2);
  ctx.arc(r * 0.18, r * 0.13, r * 0.09, 0, Math.PI * 2);
  ctx.fill();

  // Eyes with iris & catchlight
  for (const dir of [-1, 1]) {
    const ex = dir * r * 0.14;
    const ey = -r * 0.01;
    ctx.fillStyle = '#FFFDF8';
    ctx.beginPath();
    ctx.ellipse(ex, ey, r * 0.075, r * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = eyeCol;
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1B1410';
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.022, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex - r * 0.015, ey - r * 0.015, r * 0.014, 0, Math.PI * 2);
    ctx.fill();

    // Expressive brows
    ctx.strokeStyle = '#3B2314';
    ctx.lineWidth = Math.max(1.5, r * 0.045);
    ctx.beginPath();
    const tilt = mood === 'hurt' ? -0.14 : mood === 'smug' ? 0.12 : browTilt;
    ctx.moveTo(ex - r * 0.08, ey - r * 0.1 + dir * tilt * r);
    ctx.lineTo(ex + r * 0.08, ey - r * 0.1 - dir * tilt * r);
    ctx.stroke();
  }

  // Mouth expression
  ctx.strokeStyle = '#5A2B1D';
  ctx.lineWidth = Math.max(1.4, r * 0.04);
  ctx.beginPath();
  if (mood === 'hurt') {
    ctx.arc(0, r * 0.28, r * 0.09, Math.PI * 1.15, Math.PI * 1.85);
  } else if (mood === 'triumphant' || mood === 'smug') {
    ctx.arc(0, r * 0.19, r * 0.11, 0.15, Math.PI - 0.15);
  } else {
    ctx.moveTo(-r * 0.08, r * 0.23);
    ctx.quadraticCurveTo(0, r * 0.27, r * 0.08, r * 0.23);
  }
  ctx.stroke();
}

/** Draw a circular framed storybook portrait (`id`: 'pip' | 'maren' | 'orin' | 'rowan' | 'alder' | 'player'). */
export function drawPortrait(ctx, id, cx, cy, r, mood = 'calm') {
  ctx.save();
  ctx.translate(cx, cy);

  // Brass medallion border + inner clip
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();

  const bgColors = {
    pip: ['#283B66', '#E59B42'],
    maren: ['#1A3E69', '#5EB4DE'],
    orin: ['#18374E', '#B54B34'],
    rowan: ['#18472E', '#62BF74'],
    alder: ['#3B2142', '#D1873D'],
    player: ['#145435', '#E8B84B'],
  };
  const [c1, c2] = bgColors[id] || bgColors.player;
  const bg = ctx.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.1, 0, 0, r);
  bg.addColorStop(0, c2);
  bg.addColorStop(1, c1);
  ctx.fillStyle = bg;
  ctx.fillRect(-r, -r, r * 2, r * 2);

  // Draped shoulders/cloak
  const cloakColors = {
    pip: '#B84A24',
    maren: '#25609E',
    orin: '#244A63',
    rowan: '#1E6E43',
    alder: '#613322',
    player: '#1E7A4A',
  };
  ctx.fillStyle = cloakColors[id] || '#1E7A4A';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.78, r * 0.78, r * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#F5CF6B';
  ctx.lineWidth = Math.max(1.4, r * 0.045);
  ctx.stroke();

  if (id === 'pip') {
    // Fox ears + russet crest + quill collar
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#D96426';
      ctx.beginPath();
      ctx.moveTo(dir * r * 0.14, -r * 0.24);
      ctx.lineTo(dir * r * 0.48, -r * 0.74);
      ctx.lineTo(dir * r * 0.44, -r * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFE3BF';
      ctx.beginPath();
      ctx.moveTo(dir * r * 0.22, -r * 0.26);
      ctx.lineTo(dir * r * 0.42, -r * 0.6);
      ctx.lineTo(dir * r * 0.39, -r * 0.18);
      ctx.closePath();
      ctx.fill();
    }
    drawFaceAndEyes(ctx, r, '#F59342', '#D46224', '#2A7A4C', mood, 0.05);
    ctx.fillStyle = '#FFF5DF';
    ctx.beginPath();
    ctx.arc(0, r * 0.15, r * 0.06, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'maren') {
    // Silken silver braids & sapphire circlet
    ctx.fillStyle = '#D6E6F5';
    ctx.beginPath();
    ctx.arc(0, -r * 0.06, r * 0.45, Math.PI, 0);
    ctx.fill();
    drawFaceAndEyes(ctx, r, '#FCE2D4', '#E5BBA8', '#1B76D4', mood, 0.02);
    ctx.strokeStyle = '#F7CD62';
    ctx.lineWidth = Math.max(2, r * 0.06);
    ctx.beginPath();
    ctx.arc(0, -r * 0.04, r * 0.38, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.fillStyle = '#4AB5F7';
    ctx.beginPath();
    ctx.arc(0, -r * 0.41, r * 0.075, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'orin') {
    // Stormwake beard & brass-rimmed tricorn hat
    drawFaceAndEyes(ctx, r, '#F0C7A8', '#D19D7A', '#1B5E8C', mood, 0.12);
    ctx.fillStyle = '#423026';
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, r * 0.16);
    ctx.quadraticCurveTo(0, r * 0.65, r * 0.3, r * 0.16);
    ctx.lineTo(r * 0.22, r * 0.48);
    ctx.lineTo(-r * 0.22, r * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1E384D';
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, -r * 0.22);
    ctx.lineTo(0, -r * 0.72);
    ctx.lineTo(r * 0.62, -r * 0.22);
    ctx.quadraticCurveTo(0, -r * 0.12, -r * 0.62, -r * 0.22);
    ctx.fill();
    ctx.strokeStyle = '#E8B84B';
    ctx.lineWidth = Math.max(1.5, r * 0.04);
    ctx.stroke();
  } else if (id === 'rowan') {
    // Antlered emerald woodland hood
    ctx.fillStyle = '#1B663D';
    ctx.beginPath();
    ctx.arc(0, -r * 0.02, r * 0.52, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
    drawFaceAndEyes(ctx, r, '#F7D8C2', '#DCA98F', '#1CA05E', mood, 0.02);
    ctx.strokeStyle = '#C99B42';
    ctx.lineWidth = Math.max(2, r * 0.06);
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * r * 0.22, -r * 0.38);
      ctx.quadraticCurveTo(dir * r * 0.45, -r * 0.55, dir * r * 0.48, -r * 0.78);
      ctx.stroke();
    }
  } else if (id === 'alder') {
    // Owl Archivist feathered crest + golden brow tufts + round brass spectacles
    ctx.fillStyle = '#7A5434';
    ctx.beginPath();
    ctx.arc(0, -r * 0.06, r * 0.48, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#C9985A';
      ctx.beginPath();
      ctx.moveTo(dir * r * 0.1, -r * 0.25);
      ctx.lineTo(dir * r * 0.48, -r * 0.62);
      ctx.lineTo(dir * r * 0.42, -r * 0.18);
      ctx.closePath();
      ctx.fill();
    }
    drawFaceAndEyes(ctx, r, '#F2DFC4', '#D1B38E', '#E89A10', mood, 0.08);
    ctx.strokeStyle = '#FFE078';
    ctx.lineWidth = Math.max(2.2, r * 0.06);
    ctx.beginPath();
    ctx.arc(-r * 0.14, -r * 0.01, r * 0.115, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.14, -r * 0.01, r * 0.115, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.025, -r * 0.01);
    ctx.lineTo(r * 0.025, -r * 0.01);
    ctx.stroke();
  } else {
    // Guild Player Champion: swept sunlit hair, brass cloak clasp & golden Hearthcrown circlet
    ctx.fillStyle = '#C97E24';
    ctx.beginPath();
    ctx.arc(0, -r * 0.08, r * 0.48, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
    drawFaceAndEyes(ctx, r, '#FCE2CE', '#E2B698', '#1CA05E', mood, 0);
    // Swept sunlit bangs framing brow
    ctx.fillStyle = '#D99132';
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, -r * 0.16);
    ctx.quadraticCurveTo(-r * 0.12, -r * 0.36, r * 0.08, -r * 0.22);
    ctx.quadraticCurveTo(r * 0.26, -r * 0.34, r * 0.4, -r * 0.16);
    ctx.quadraticCurveTo(0, -r * 0.48, -r * 0.4, -r * 0.16);
    ctx.fill();
    // Brass guild cloak clasp
    ctx.fillStyle = '#F7CD62';
    ctx.beginPath();
    ctx.arc(0, r * 0.56, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
    // Golden Hearthcrown circlet
    ctx.beginPath();
    ctx.moveTo(-r * 0.26, -r * 0.32);
    ctx.lineTo(-r * 0.16, -r * 0.56);
    ctx.lineTo(0, -r * 0.4);
    ctx.lineTo(r * 0.16, -r * 0.56);
    ctx.lineTo(r * 0.26, -r * 0.32);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Outer gilded medallion rim
  ctx.save();
  ctx.strokeStyle = '#F5CF6B';
  ctx.lineWidth = Math.max(2.5, r * 0.09);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#6A410B';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r + Math.max(1.5, r * 0.05), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
