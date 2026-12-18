// 36 unique miniature canvas paintings (one bespoke artwork per card, zero repeated silhouettes).

function skyBg(ctx, x, y, w, h, topCol, midCol, botCol) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, topCol);
  g.addColorStop(0.55, midCol);
  g.addColorStop(1, botCol);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function glowOrb(ctx, cx, cy, r, innerCol, outerCol) {
  const g = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
  g.addColorStop(0, innerCol);
  g.addColorStop(1, outerCol);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

function circ(ctx, x, y, r, fill, stroke, lw = 1.5) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function poly(ctx, pts, fill, stroke, lw = 1.5) {
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function hillBand(ctx, x, y, w, h, yR, amp, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h * yR);
  ctx.quadraticCurveTo(x + w * 0.28, y + h * (yR - amp), x + w * 0.52, y + h * yR);
  ctx.quadraticCurveTo(x + w * 0.78, y + h * (yR + amp * 0.7), x + w, y + h * (yR - amp * 0.4));
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
}

function starDots(ctx, x, y, w, h, seed, col, count = 8) {
  ctx.fillStyle = col;
  for (let i = 0; i < count; i++) {
    const px = x + (((seed * 37 + i * 73) % 89) / 100 + 0.05) * w;
    const py = y + (((seed * 53 + i * 41) % 72) / 100 + 0.05) * h;
    ctx.beginPath();
    ctx.arc(px, py, 1.1 + ((i + seed) % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sunRays(ctx, cx, cy, r1, r2, n, col) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n;
    poly(ctx, [
      [cx + Math.cos(a - 0.09) * r1, cy + Math.sin(a - 0.09) * r1],
      [cx + Math.cos(a) * r2, cy + Math.sin(a) * r2],
      [cx + Math.cos(a + 0.09) * r1, cy + Math.sin(a + 0.09) * r1],
    ], col);
  }
}

function drawSolarArt(ctx, key, x, y, w, h) {
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  if (key === 'sunblade') {
    skyBg(ctx, x, y, w, h, '#283668', '#D8722B', '#FFE28A');
    glowOrb(ctx, cx, y + h * 0.62, w * 0.45, 'rgba(255,244,185,0.9)', 'rgba(255,190,60,0)');
    sunRays(ctx, cx, y + h * 0.64, w * 0.14, w * 0.48, 9, 'rgba(255,235,140,0.42)');
    hillBand(ctx, x, y, w, h, 0.8, 0.14, '#512B14');
    ctx.save();
    ctx.translate(cx, cy + h * 0.04);
    ctx.rotate(-0.18);
    const blade = ctx.createLinearGradient(-8, -h * 0.4, 8, h * 0.25);
    blade.addColorStop(0, '#FFFBE2'); blade.addColorStop(0.5, '#F6C445'); blade.addColorStop(1, '#B86E10');
    poly(ctx, [[0, -h * 0.42], [w * 0.065, -h * 0.26], [w * 0.05, h * 0.14], [-w * 0.05, h * 0.14], [-w * 0.065, -h * 0.26]], blade, '#5B3302', 1.3);
    ctx.fillStyle = '#E89A10'; ctx.fillRect(-w * 0.17, h * 0.13, w * 0.34, h * 0.07);
    ctx.fillStyle = '#733D0A'; ctx.fillRect(-w * 0.03, h * 0.2, w * 0.06, h * 0.16);
    ctx.restore();
  } else if (key === 'dawn_herald') {
    skyBg(ctx, x, y, w, h, '#465896', '#EB904C', '#FFF0B0');
    glowOrb(ctx, x + w * 0.78, y + h * 0.28, w * 0.32, '#FFF7CC', 'rgba(255,215,90,0)');
    hillBand(ctx, x, y, w, h, 0.78, 0.16, '#5D4029');
    poly(ctx, [[x + w * 0.34, cy], [x + w * 0.72, y + h * 0.64], [x + w * 0.56, y + h * 0.76], [x + w * 0.28, y + h * 0.62]], '#D93B43');
    poly(ctx, [[x + w * 0.18, y + h * 0.55], [x + w * 0.66, y + h * 0.35], [x + w * 0.76, y + h * 0.22], [x + w * 0.82, y + h * 0.44], [x + w * 0.68, y + h * 0.42], [x + w * 0.22, y + h * 0.61]], '#F7C74B', '#5B2B03', 1.2);
    ctx.strokeStyle = 'rgba(255,250,210,0.82)'; ctx.lineWidth = 1.6;
    for (let i = 1; i <= 2; i++) { ctx.beginPath(); ctx.arc(x + w * 0.79, y + h * 0.32, w * 0.08 * i, -0.8, 0.8); ctx.stroke(); }
  } else if (key === 'gilded_hawk') {
    skyBg(ctx, x, y, w, h, '#1C487A', '#62A0D4', '#FCE097');
    glowOrb(ctx, x + w * 0.24, y + h * 0.26, w * 0.28, '#FFF7CC', 'rgba(255,230,130,0)');
    ctx.fillStyle = '#6E4C28'; ctx.fillRect(x + w * 0.72, y + h * 0.54, w * 0.14, h * 0.46);
    poly(ctx, [[x + w * 0.7, y + h * 0.54], [x + w * 0.79, y + h * 0.34], [x + w * 0.88, y + h * 0.54]], '#6E4C28');
    ctx.fillStyle = '#F7BE3C'; ctx.strokeStyle = '#5B3203'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.36, y + h * 0.36);
    ctx.quadraticCurveTo(cx - w * 0.08, y + h * 0.2, cx + w * 0.06, y + h * 0.42);
    ctx.quadraticCurveTo(cx + w * 0.25, y + h * 0.16, cx + w * 0.38, y + h * 0.32);
    ctx.quadraticCurveTo(cx + w * 0.16, y + h * 0.52, cx + w * 0.04, y + h * 0.56);
    ctx.lineTo(cx - w * 0.04, y + h * 0.74); ctx.lineTo(cx - w * 0.14, y + h * 0.58);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    circ(ctx, cx + w * 0.04, y + h * 0.44, w * 0.055, '#FFF3C4');
  } else if (key === 'suncrown') {
    skyBg(ctx, x, y, w, h, '#3E1C4A', '#91384B', '#F0B654');
    sunRays(ctx, cx, y + h * 0.45, w * 0.1, w * 0.46, 10, 'rgba(255,220,120,0.28)');
    ctx.fillStyle = '#6A162C'; ctx.beginPath(); ctx.ellipse(cx, y + h * 0.78, w * 0.34, h * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[cx - w * 0.28, y + h * 0.72], [cx - w * 0.32, y + h * 0.38], [cx - w * 0.15, y + h * 0.52], [cx, y + h * 0.24], [cx + w * 0.15, y + h * 0.52], [cx + w * 0.32, y + h * 0.38], [cx + w * 0.28, y + h * 0.72]], '#F7C23C', '#5E3404', 1.5);
    circ(ctx, cx, y + h * 0.56, w * 0.055, '#DC3744');
    circ(ctx, cx - w * 0.16, y + h * 0.6, w * 0.04, '#1B76D4');
    circ(ctx, cx + w * 0.16, y + h * 0.6, w * 0.04, '#1B76D4');
  } else if (key === 'bellwarden') {
    skyBg(ctx, x, y, w, h, '#2E4F7D', '#DF9955', '#FFE5A3');
    ctx.fillStyle = '#6A5643'; ctx.fillRect(x + w * 0.16, y + h * 0.2, w * 0.68, h * 0.8);
    ctx.fillStyle = '#F7C96B'; ctx.beginPath(); ctx.arc(cx, y + h * 0.45, w * 0.22, Math.PI, 0);
    ctx.lineTo(cx + w * 0.22, y + h * 0.88); ctx.lineTo(cx - w * 0.22, y + h * 0.88); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#C98A28'; ctx.strokeStyle = '#4A2B04'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx - w * 0.09, y + h * 0.36);
    ctx.quadraticCurveTo(cx - w * 0.11, y + h * 0.64, cx - w * 0.17, y + h * 0.72);
    ctx.lineTo(cx + w * 0.17, y + h * 0.72);
    ctx.quadraticCurveTo(cx + w * 0.11, y + h * 0.64, cx + w * 0.09, y + h * 0.36);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    circ(ctx, cx, y + h * 0.75, w * 0.045, '#FFE896');
  } else if (key === 'solstice_prism') {
    skyBg(ctx, x, y, w, h, '#24234E', '#574C8C', '#C48A5A');
    ['rgba(255,95,95,0.55)', 'rgba(255,210,80,0.6)', 'rgba(70,220,145,0.55)', 'rgba(75,165,255,0.55)'].forEach((col, i) => {
      poly(ctx, [[cx, cy], [x + w, y + h * (0.24 + i * 0.18)], [x + w, y + h * (0.36 + i * 0.18)]], col);
    });
    ctx.strokeStyle = '#FFF8DC'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.38); ctx.lineTo(cx - w * 0.08, cy); ctx.stroke();
    poly(ctx, [[cx, y + h * 0.16], [cx + w * 0.18, cy], [cx, y + h * 0.84], [cx - w * 0.18, cy]], '#FFF4C8', '#E89A10', 2);
  } else if (key === 'amber_chariot') {
    skyBg(ctx, x, y, w, h, '#48347A', '#D6703C', '#FFDC7A');
    ctx.fillStyle = 'rgba(255,248,220,0.5)'; ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
    poly(ctx, [[x + w * 0.22, y + h * 0.42], [x + w * 0.62, y + h * 0.38], [x + w * 0.74, y + h * 0.66], [x + w * 0.26, y + h * 0.66]], '#E89A10', '#5B3103', 1.6);
    circ(ctx, x + w * 0.46, y + h * 0.68, w * 0.15, '#FFF0AE', '#5B3103', 1.6);
    poly(ctx, [[x + w * 0.64, y + h * 0.48], [x + w * 0.9, y + h * 0.36], [x + w * 0.78, y + h * 0.58]], '#FFE480');
  } else if (key === 'daybreak_lantern') {
    skyBg(ctx, x, y, w, h, '#1C2E4A', '#445C7A', '#AE7F4C');
    glowOrb(ctx, cx, cy + h * 0.05, w * 0.42, 'rgba(255,232,145,0.9)', 'rgba(255,180,60,0)');
    ctx.strokeStyle = '#332415'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y + h * 0.26); ctx.stroke();
    poly(ctx, [[cx - w * 0.14, y + h * 0.28], [cx + w * 0.14, y + h * 0.28], [cx + w * 0.18, y + h * 0.68], [cx - w * 0.18, y + h * 0.68]], '#FFE993', '#73420A', 2);
    ctx.fillStyle = '#73420A'; ctx.fillRect(cx - w * 0.18, y + h * 0.24, w * 0.36, h * 0.06);
    ctx.fillRect(cx - w * 0.15, y + h * 0.68, w * 0.3, h * 0.07);
  } else {
    skyBg(ctx, x, y, w, h, '#3B1E54', '#C66628', '#FFE490');
    glowOrb(ctx, cx, y + h * 0.32, w * 0.38, '#FFFBE0', 'rgba(255,205,70,0)');
    sunRays(ctx, cx, y + h * 0.32, w * 0.1, w * 0.38, 12, 'rgba(255,244,170,0.65)');
    ctx.fillStyle = '#F7C648'; ctx.strokeStyle = '#6A3D08'; ctx.lineWidth = 1.6;
    ctx.fillRect(cx - w * 0.035, y + h * 0.34, w * 0.07, h * 0.56);
    ctx.strokeRect(cx - w * 0.035, y + h * 0.34, w * 0.07, h * 0.56);
    circ(ctx, cx, y + h * 0.32, w * 0.13, '#F7C648', '#6A3D08', 1.6);
    circ(ctx, cx, y + h * 0.32, w * 0.055, '#DC3744');
  }
}

function drawTideArt(ctx, key, x, y, w, h) {
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  if (key === 'harbor_aegis') {
    skyBg(ctx, x, y, w, h, '#10315E', '#2570B8', '#8FD1F6');
    ctx.fillStyle = '#E8EEF5'; ctx.fillRect(x + w * 0.72, y + h * 0.34, w * 0.09, h * 0.34);
    glowOrb(ctx, x + w * 0.76, y + h * 0.34, w * 0.16, '#FFF7BA', 'rgba(255,247,186,0)');
    hillBand(ctx, x, y, w, h, 0.76, 0.1, '#124678');
    ctx.fillStyle = '#2B83DB'; ctx.strokeStyle = '#DCEFFF'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - w * 0.22, y + h * 0.22); ctx.lineTo(cx + w * 0.22, y + h * 0.22);
    ctx.lineTo(cx + w * 0.2, y + h * 0.6); ctx.quadraticCurveTo(cx, y + h * 0.86, cx - w * 0.2, y + h * 0.6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    circ(ctx, cx, y + h * 0.48, w * 0.08, '#FFE38E');
  } else if (key === 'silver_crane') {
    skyBg(ctx, x, y, w, h, '#173761', '#3876A8', '#A7DDF5');
    glowOrb(ctx, x + w * 0.25, y + h * 0.26, w * 0.22, '#FFFBE8', 'rgba(255,255,255,0)');
    ctx.fillStyle = '#195484'; ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
    ctx.fillStyle = '#F7FBFF'; ctx.strokeStyle = '#14385D'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(cx - w * 0.05, y + h * 0.56, w * 0.16, h * 0.1, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + w * 0.06, y + h * 0.52);
    ctx.quadraticCurveTo(cx + w * 0.16, y + h * 0.28, cx + w * 0.06, y + h * 0.24);
    ctx.lineTo(cx + w * 0.24, y + h * 0.28); ctx.lineTo(cx + w * 0.08, y + h * 0.34); ctx.stroke();
    ctx.fillStyle = '#DFEEFC'; ctx.beginPath(); ctx.moveTo(cx - w * 0.04, y + h * 0.5);
    ctx.quadraticCurveTo(cx - w * 0.3, y + h * 0.22, cx - w * 0.34, y + h * 0.48); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - w * 0.04, y + h * 0.64); ctx.lineTo(cx - w * 0.06, y + h * 0.88);
    ctx.moveTo(cx + w * 0.04, y + h * 0.64); ctx.lineTo(cx + w * 0.1, y + h * 0.88); ctx.stroke();
  } else if (key === 'tideglass') {
    skyBg(ctx, x, y, w, h, '#0E2D52', '#1D5E96', '#5BA8D6');
    starDots(ctx, x, y, w, h, 3, 'rgba(225,245,255,0.75)', 7);
    poly(ctx, [[cx - w * 0.2, y + h * 0.2], [cx + w * 0.2, y + h * 0.2], [cx + w * 0.03, cy], [cx + w * 0.2, y + h * 0.8], [cx - w * 0.2, y + h * 0.8], [cx - w * 0.03, cy]], '#CFEFFF', '#E5B24C', 2.2);
    poly(ctx, [[cx - w * 0.15, y + h * 0.77], [cx + w * 0.15, y + h * 0.77], [cx, y + h * 0.56]], '#1B76D4');
    ctx.fillStyle = '#A86E18'; ctx.fillRect(cx - w * 0.24, y + h * 0.16, w * 0.48, h * 0.06);
    ctx.fillRect(cx - w * 0.24, y + h * 0.78, w * 0.48, h * 0.06);
  } else if (key === 'sea_astrolabe') {
    skyBg(ctx, x, y, w, h, '#0C2142', '#174878', '#2C82B5');
    starDots(ctx, x, y, w, h, 9, '#FFF5CC', 10);
    circ(ctx, cx, cy, w * 0.28, null, '#F2C14E', 2.4);
    circ(ctx, cx, cy, w * 0.19, null, '#F2C14E', 1.6);
    ctx.beginPath(); ctx.moveTo(cx - w * 0.26, cy + h * 0.18); ctx.lineTo(cx + w * 0.26, cy - h * 0.18); ctx.stroke();
    circ(ctx, cx, cy, w * 0.06, '#7CE2FF');
  } else if (key === 'mistweaver') {
    skyBg(ctx, x, y, w, h, '#173A5E', '#2A769E', '#AEE4F0');
    ctx.strokeStyle = 'rgba(240,252,255,0.85)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + w * 0.08, y + h * 0.72);
    ctx.bezierCurveTo(x + w * 0.35, y + h * 0.3, x + w * 0.65, y + h * 0.78, x + w * 0.92, y + h * 0.32); ctx.stroke();
    poly(ctx, [[cx, y + h * 0.24], [cx + w * 0.18, y + h * 0.85], [cx - w * 0.18, y + h * 0.85]], '#123D66');
    glowOrb(ctx, cx + w * 0.18, y + h * 0.44, w * 0.12, '#FFFFFF', 'rgba(130,225,255,0)');
  } else if (key === 'reef_sentinel') {
    skyBg(ctx, x, y, w, h, '#0B3F52', '#17798A', '#43C2BA');
    ctx.strokeStyle = '#FF7E6B'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + w * 0.2, y + h * 0.9); ctx.lineTo(x + w * 0.14, y + h * 0.46);
    ctx.moveTo(x + w * 0.8, y + h * 0.9); ctx.lineTo(x + w * 0.86, y + h * 0.42); ctx.stroke();
    poly(ctx, [[cx - w * 0.24, y + h * 0.86], [cx - w * 0.2, y + h * 0.46], [cx, y + h * 0.24], [cx + w * 0.2, y + h * 0.46], [cx + w * 0.24, y + h * 0.86]], '#1F6EB5', '#B8F6FF', 1.6);
    ctx.fillStyle = '#7CEEFF'; ctx.fillRect(cx - w * 0.08, y + h * 0.42, w * 0.16, h * 0.07);
  } else if (key === 'foam_piercer') {
    skyBg(ctx, x, y, w, h, '#10355E', '#1F73BA', '#82D2F5');
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(x, y + h * 0.78);
    ctx.quadraticCurveTo(cx, y + h * 0.36, x + w * 0.86, y + h * 0.62);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.55);
    ctx.strokeStyle = '#F3C754'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, h * 0.4); ctx.lineTo(0, -h * 0.35);
    ctx.moveTo(-w * 0.12, -h * 0.18); ctx.lineTo(-w * 0.12, -h * 0.32);
    ctx.moveTo(w * 0.12, -h * 0.18); ctx.lineTo(w * 0.12, -h * 0.32);
    ctx.moveTo(-w * 0.12, -h * 0.18); ctx.lineTo(w * 0.12, -h * 0.18); ctx.stroke();
    ctx.restore();
  } else if (key === 'moon_anchor') {
    skyBg(ctx, x, y, w, h, '#0B1D3B', '#183C6E', '#3A70A6');
    glowOrb(ctx, x + w * 0.76, y + h * 0.24, w * 0.16, '#FFF7D4', 'rgba(255,247,212,0)');
    ctx.strokeStyle = '#D9EEFF'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, y + h * 0.26, w * 0.06, 0, Math.PI * 2);
    ctx.moveTo(cx, y + h * 0.32); ctx.lineTo(cx, y + h * 0.78);
    ctx.moveTo(cx - w * 0.14, y + h * 0.42); ctx.lineTo(cx + w * 0.14, y + h * 0.42); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, y + h * 0.58, w * 0.22, 0.25, Math.PI - 0.25); ctx.stroke();
  } else {
    skyBg(ctx, x, y, w, h, '#17406D', '#3282BD', '#9BE0FA');
    ctx.fillStyle = '#0F4B7E'; ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
    poly(ctx, [[x + w * 0.2, y + h * 0.72], [x + w * 0.82, y + h * 0.72], [x + w * 0.68, y + h * 0.84], [x + w * 0.28, y + h * 0.84]], '#5C3A1E');
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath(); ctx.moveTo(cx - w * 0.02, y + h * 0.18); ctx.quadraticCurveTo(cx + w * 0.24, y + h * 0.42, cx - w * 0.02, y + h * 0.68); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - w * 0.06, y + h * 0.26); ctx.quadraticCurveTo(cx - w * 0.26, y + h * 0.45, cx - w * 0.06, y + h * 0.66); ctx.closePath(); ctx.fill();
  }
}

function drawBriarArt(ctx, key, x, y, w, h) {
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  if (key === 'hearth_stag') {
    skyBg(ctx, x, y, w, h, '#16452C', '#2B834D', '#B6E8A4');
    glowOrb(ctx, x + w * 0.28, y + h * 0.24, w * 0.34, 'rgba(255,248,185,0.85)', 'rgba(255,248,185,0)');
    hillBand(ctx, x, y, w, h, 0.78, 0.12, '#1B5E33');
    ctx.fillStyle = '#734B26';
    ctx.beginPath(); ctx.ellipse(cx, y + h * 0.68, w * 0.15, h * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, y + h * 0.48, w * 0.09, h * 0.11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#F7CD5B'; ctx.lineWidth = 2.6;
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(cx + d * w * 0.04, y + h * 0.4);
      ctx.quadraticCurveTo(cx + d * w * 0.22, y + h * 0.28, cx + d * w * 0.24, y + h * 0.14);
      ctx.moveTo(cx + d * w * 0.15, y + h * 0.28); ctx.lineTo(cx + d * w * 0.09, y + h * 0.16); ctx.stroke();
    }
  } else if (key === 'elder_oak') {
    skyBg(ctx, x, y, w, h, '#244A2C', '#4A8C4E', '#CBEB9F');
    ctx.fillStyle = '#5B3B1E'; ctx.fillRect(cx - w * 0.12, y + h * 0.46, w * 0.24, h * 0.54);
    circ(ctx, cx, y + h * 0.36, w * 0.26, '#197542');
    circ(ctx, cx - w * 0.18, y + h * 0.44, w * 0.18, '#197542');
    circ(ctx, cx + w * 0.18, y + h * 0.44, w * 0.18, '#197542');
    glowOrb(ctx, cx, y + h * 0.66, w * 0.08, '#FFE588', 'rgba(255,229,136,0)');
  } else if (key === 'thornbuckler') {
    skyBg(ctx, x, y, w, h, '#143E26', '#217548', '#7AD190');
    circ(ctx, cx, cy, w * 0.27, '#6A441F', '#38C978', 4);
    circ(ctx, cx, cy, w * 0.08, '#F7C95C');
    [[cx - w * 0.22, cy - h * 0.16], [cx + w * 0.24, cy + h * 0.12], [cx - w * 0.1, cy + h * 0.25]].forEach(([rx, ry]) => {
      circ(ctx, rx, ry, w * 0.055, '#EB5B72');
    });
  } else if (key === 'bramble_snare') {
    skyBg(ctx, x, y, w, h, '#102C22', '#1B5E42', '#3FA66C');
    ctx.strokeStyle = '#7FE89E'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(cx, cy, w * (0.14 + i * 0.1), i * 0.7, Math.PI * 1.6 + i * 0.7); ctx.stroke();
    }
    starDots(ctx, x, y, w, h, 11, '#FFF18A', 9);
  } else if (key === 'dew_chalice') {
    skyBg(ctx, x, y, w, h, '#1A4B38', '#339468', '#B8F2C4');
    glowOrb(ctx, cx, y + h * 0.36, w * 0.28, '#E6FFFA', 'rgba(230,255,250,0)');
    ctx.fillStyle = '#25B874'; ctx.strokeStyle = '#F3D26C'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - w * 0.22, y + h * 0.28); ctx.lineTo(cx + w * 0.22, y + h * 0.28);
    ctx.quadraticCurveTo(cx + w * 0.14, y + h * 0.58, cx, y + h * 0.6);
    ctx.quadraticCurveTo(cx - w * 0.14, y + h * 0.58, cx - w * 0.22, y + h * 0.28); ctx.fill(); ctx.stroke();
    ctx.fillRect(cx - w * 0.04, y + h * 0.6, w * 0.08, h * 0.18);
    ctx.fillRect(cx - w * 0.16, y + h * 0.78, w * 0.32, h * 0.06);
  } else if (key === 'moss_golem') {
    skyBg(ctx, x, y, w, h, '#1D3E2E', '#3A6B52', '#8BB592');
    poly(ctx, [[cx - w * 0.32, y + h * 0.88], [cx - w * 0.26, y + h * 0.38], [cx, y + h * 0.22], [cx + w * 0.26, y + h * 0.38], [cx + w * 0.32, y + h * 0.88]], '#6C7A72');
    ctx.fillStyle = '#2DB36B'; ctx.fillRect(cx - w * 0.24, y + h * 0.36, w * 0.48, h * 0.1);
    ctx.fillStyle = '#FFD75E'; ctx.fillRect(cx - w * 0.09, y + h * 0.3, w * 0.05, h * 0.05);
    ctx.fillRect(cx + w * 0.04, y + h * 0.3, w * 0.05, h * 0.05);
  } else if (key === 'petal_archer') {
    skyBg(ctx, x, y, w, h, '#1E4C34', '#398A54', '#C6EFA4');
    ctx.strokeStyle = '#6D421B'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx - w * 0.04, cy, w * 0.26, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
    ctx.strokeStyle = '#E8FAF0'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx + w * 0.03, cy - h * 0.34); ctx.lineTo(cx - w * 0.18, cy); ctx.lineTo(cx + w * 0.03, cy + h * 0.34); ctx.stroke();
    ctx.strokeStyle = '#FFE46E'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(cx - w * 0.18, cy); ctx.lineTo(cx + w * 0.34, cy); ctx.stroke();
    circ(ctx, cx + w * 0.34, cy, w * 0.06, '#FF7DA8');
  } else if (key === 'rootbridge') {
    skyBg(ctx, x, y, w, h, '#1B4930', '#318456', '#9DE2AF');
    ctx.fillStyle = '#3392C7'; ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
    ctx.strokeStyle = '#6D4420'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, y + h * 0.78, w * 0.36, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = '#3BD17E'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, y + h * 0.78, w * 0.39, Math.PI, 0); ctx.stroke();
  } else {
    skyBg(ctx, x, y, w, h, '#17422A', '#267A4B', '#9CE6AC');
    glowOrb(ctx, cx, cy, w * 0.36, 'rgba(218,255,205,0.6)', 'rgba(218,255,205,0)');
    ctx.strokeStyle = '#3FE088'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy + h * 0.06, w * 0.24, Math.PI * 0.2, Math.PI * 0.8, true); ctx.stroke();
    for (let i = -2; i <= 2; i++) circ(ctx, cx + i * w * 0.09, cy - h * 0.14 + Math.abs(i) * h * 0.04, w * 0.04, '#F7C648');
  }
}

function drawEmberArt(ctx, key, x, y, w, h) {
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  if (key === 'hearth_drake') {
    skyBg(ctx, x, y, w, h, '#3B111C', '#9E232B', '#F59342');
    glowOrb(ctx, x + w * 0.72, cy, w * 0.28, '#FFF3A8', 'rgba(255,140,40,0)');
    ctx.fillStyle = '#DC3744'; ctx.strokeStyle = '#FFE294'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x + w * 0.22, y + h * 0.84);
    ctx.quadraticCurveTo(x + w * 0.14, y + h * 0.42, x + w * 0.42, y + h * 0.28);
    ctx.lineTo(x + w * 0.62, y + h * 0.36); ctx.lineTo(x + w * 0.48, y + h * 0.48);
    ctx.quadraticCurveTo(x + w * 0.52, y + h * 0.76, x + w * 0.32, y + h * 0.84);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    poly(ctx, [[x + w * 0.36, y + h * 0.48], [x + w * 0.14, y + h * 0.2], [x + w * 0.28, y + h * 0.58]], '#A81C2A');
    starDots(ctx, x + w * 0.5, y + h * 0.2, w * 0.46, h * 0.5, 5, '#FFE88A', 7);
  } else if (key === 'forge_hammer') {
    skyBg(ctx, x, y, w, h, '#2E1114', '#7A1F24', '#EB7334');
    ctx.fillStyle = '#42383A'; ctx.fillRect(cx - w * 0.22, y + h * 0.66, w * 0.44, h * 0.18);
    ctx.save(); ctx.translate(cx, cy - h * 0.06); ctx.rotate(-0.45);
    ctx.fillStyle = '#8C5B32'; ctx.fillRect(-w * 0.03, -h * 0.08, w * 0.06, h * 0.45);
    ctx.fillStyle = '#D9643A'; ctx.strokeStyle = '#FFD98E'; ctx.lineWidth = 1.6;
    ctx.fillRect(-w * 0.18, -h * 0.24, w * 0.36, h * 0.18); ctx.strokeRect(-w * 0.18, -h * 0.24, w * 0.36, h * 0.18);
    ctx.restore();
    starDots(ctx, x, y + h * 0.35, w, h * 0.45, 7, '#FFF29C', 10);
  } else if (key === 'cinder_fox') {
    skyBg(ctx, x, y, w, h, '#2B1324', '#852431', '#E8823A');
    hillBand(ctx, x, y, w, h, 0.8, 0.12, '#3D1D22');
    ctx.fillStyle = '#FF6A38';
    ctx.beginPath(); ctx.ellipse(cx + w * 0.04, cy + h * 0.06, w * 0.16, h * 0.1, -0.3, 0, Math.PI * 2); ctx.fill();
    circ(ctx, cx + w * 0.18, cy - h * 0.05, w * 0.08, '#FF6A38');
    ctx.fillStyle = '#FFDE73';
    ctx.beginPath(); ctx.moveTo(cx - w * 0.1, cy + h * 0.08);
    ctx.quadraticCurveTo(cx - w * 0.38, cy - h * 0.15, cx - w * 0.3, cy - h * 0.3);
    ctx.quadraticCurveTo(cx - w * 0.12, cy - h * 0.14, cx - w * 0.06, cy + h * 0.05); ctx.fill();
  } else if (key === 'pyre_brazier') {
    skyBg(ctx, x, y, w, h, '#2C0F18', '#781D24', '#BD4C28');
    glowOrb(ctx, cx, cy - h * 0.05, w * 0.38, 'rgba(255,215,100,0.85)', 'rgba(255,90,30,0)');
    poly(ctx, [[cx - w * 0.24, y + h * 0.56], [cx + w * 0.24, y + h * 0.56], [cx + w * 0.14, y + h * 0.78], [cx - w * 0.14, y + h * 0.78]], '#382B2B');
    ctx.fillStyle = '#FF4D42'; ctx.beginPath(); ctx.moveTo(cx - w * 0.16, y + h * 0.56); ctx.quadraticCurveTo(cx, y + h * 0.1, cx + w * 0.16, y + h * 0.56); ctx.fill();
    ctx.fillStyle = '#FFE47A'; ctx.beginPath(); ctx.moveTo(cx - w * 0.08, y + h * 0.56); ctx.quadraticCurveTo(cx, y + h * 0.26, cx + w * 0.08, y + h * 0.56); ctx.fill();
  } else if (key === 'kiln_titan') {
    skyBg(ctx, x, y, w, h, '#281116', '#691E1E', '#D15B2E');
    poly(ctx, [[cx - w * 0.3, y + h * 0.9], [cx - w * 0.28, y + h * 0.36], [cx, y + h * 0.2], [cx + w * 0.28, y + h * 0.36], [cx + w * 0.3, y + h * 0.9]], '#3A2E31');
    glowOrb(ctx, cx, cy + h * 0.06, w * 0.16, '#FFF5A3', '#F04E23');
    ctx.fillStyle = '#FFE06E'; ctx.fillRect(cx - w * 0.08, y + h * 0.3, w * 0.16, h * 0.05);
  } else if (key === 'spark_javelin') {
    skyBg(ctx, x, y, w, h, '#260E1B', '#7B1A2B', '#E55B37');
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.65);
    ctx.fillStyle = '#FFE894'; ctx.fillRect(-w * 0.36, -3, w * 0.64, 6);
    poly(ctx, [[w * 0.38, 0], [w * 0.18, -h * 0.1], [w * 0.18, h * 0.1]], '#FF3D47');
    ctx.restore();
    starDots(ctx, x, y, w, h, 2, '#FFE89C', 10);
  } else if (key === 'ash_phoenix') {
    skyBg(ctx, x, y, w, h, '#301428', '#962834', '#FA9C48');
    glowOrb(ctx, cx, cy, w * 0.34, 'rgba(255,235,140,0.8)', 'rgba(255,110,40,0)');
    ctx.fillStyle = '#F24D3A'; ctx.beginPath(); ctx.moveTo(cx, y + h * 0.68);
    ctx.quadraticCurveTo(cx - w * 0.38, y + h * 0.16, cx - w * 0.32, y + h * 0.48);
    ctx.lineTo(cx, y + h * 0.56); ctx.lineTo(cx + w * 0.32, y + h * 0.48);
    ctx.quadraticCurveTo(cx + w * 0.38, y + h * 0.16, cx, y + h * 0.68); ctx.fill();
    ctx.fillStyle = '#FFE678'; ctx.beginPath(); ctx.ellipse(cx, cy + h * 0.02, w * 0.06, h * 0.16, 0, 0, Math.PI * 2); ctx.fill();
  } else if (key === 'molten_seal') {
    skyBg(ctx, x, y, w, h, '#4B281B', '#9E4D2B', '#E5B26B');
    ctx.fillStyle = '#FFF0CC'; ctx.fillRect(x + w * 0.12, y + h * 0.2, w * 0.76, h * 0.6);
    circ(ctx, cx, cy, w * 0.22, '#DC3744');
    circ(ctx, cx, cy, w * 0.14, null, '#FFE28A', 2);
  } else {
    skyBg(ctx, x, y, w, h, '#2E0F15', '#821D27', '#E86E34');
    ctx.strokeStyle = 'rgba(255,215,110,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.32, -0.5, 0.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.32, Math.PI - 0.5, Math.PI + 0.5); ctx.stroke();
    ctx.fillStyle = '#D9433E'; ctx.strokeStyle = '#FFE394'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx - w * 0.12, y + h * 0.26);
    ctx.quadraticCurveTo(cx - w * 0.14, y + h * 0.62, cx - w * 0.22, y + h * 0.74);
    ctx.lineTo(cx + w * 0.22, y + h * 0.74);
    ctx.quadraticCurveTo(cx + w * 0.14, y + h * 0.62, cx + w * 0.12, y + h * 0.26);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

/** Paint the bespoke miniature illustration for any of the 36 cards inside `(x, y, w, h)`. */
export function drawCardArt(ctx, artKey, x, y, w, h, suit) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (suit === 'solar') drawSolarArt(ctx, artKey, x, y, w, h);
  else if (suit === 'tide') drawTideArt(ctx, artKey, x, y, w, h);
  else if (suit === 'briar') drawBriarArt(ctx, artKey, x, y, w, h);
  else drawEmberArt(ctx, artKey, x, y, w, h);

  const sheen = ctx.createLinearGradient(x, y, x + w * 0.85, y + h * 0.85);
  sheen.addColorStop(0, 'rgba(255, 250, 220, 0.18)');
  sheen.addColorStop(0.45, 'rgba(255, 250, 220, 0)');
  sheen.addColorStop(1, 'rgba(20, 12, 5, 0.22)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}
