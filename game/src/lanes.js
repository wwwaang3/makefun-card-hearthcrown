// Three tactical tabletop clash lanes & shared layout geometry.

export const LANES = [
  {
    id: 'sunspire',
    index: 0,
    name: 'SUNSPIRE',
    keyHint: 'A',
    subtitle: '+2 ATK Solar/Ember',
    accent: '#E89A10',
    tint: 'rgba(232, 154, 16, 0.12)',
  },
  {
    id: 'grand_bridge',
    index: 1,
    name: 'GRAND BRIDGE',
    keyHint: 'S',
    subtitle: 'Crown +15 & Relay',
    accent: '#E6BD53',
    tint: 'rgba(230, 189, 83, 0.13)',
  },
  {
    id: 'hearthgate',
    index: 2,
    name: 'HEARTHGATE',
    keyHint: 'D',
    subtitle: '+2 WRD · Briar +1 HP',
    accent: '#1CA05E',
    tint: 'rgba(28, 160, 94, 0.12)',
  },
];

export const TABLE_W = 1280;
export const TABLE_H = 720;

/** Canonical rects for the 3 lanes and surrounding tabletop rails in 1280x720 space. */
export function getTableLayout() {
  const laneW = 248;
  const laneH = 384;
  const gap = 22;
  const totalW = laneW * 3 + gap * 2;
  const startX = Math.round((TABLE_W - totalW) / 2);
  const startY = 122;

  const lanes = LANES.map((lane, i) => {
    const x = startX + i * (laneW + gap);
    const y = startY;
    return {
      ...lane,
      x,
      y,
      w: laneW,
      h: laneH,
      cx: x + laneW / 2,
      cy: y + laneH / 2,
      rivalY: y + 36,
      clashY: y + 178,
      playerY: y + 206,
    };
  });

  return {
    lanes,
    leftRail: { x: 26, y: 128, w: 204, h: 420 },
    rightRail: { x: 1050, y: 128, w: 204, h: 420 },
    dialCenter: { x: 128, y: 238, r: 66 },
    endTurnBtn: { x: 1068, y: 452, w: 168, h: 54 },
    drawDeckPos: { x: 1106, y: 184, w: 92, h: 124 },
    discardPos: { x: 1106, y: 322, w: 88, h: 110 },
    codexBtn: { x: 1056, y: 22, w: 92, h: 34 },
    muteBtn: { x: 1156, y: 22, w: 92, h: 34 },
    handZone: { cx: 640, y: 632 },
  };
}

/** Compute player card slot coordinates inside a lane (up to 3 slotted cards neatly overlapped). */
export function getLaneCardAnchor(laneRect, isPlayer, slotIndex, totalInSide) {
  const count = Math.max(1, totalInSide);
  const cardW = 100;
  const cardH = 132;
  const spread = count === 1 ? 0 : count === 2 ? 78 : 54;
  const offset = (slotIndex - (count - 1) / 2) * spread;
  const x = laneRect.cx + offset - cardW / 2;
  const y = isPlayer ? laneRect.playerY + 4 : laneRect.rivalY + 4;
  return { x, y, w: cardW, h: cardH, cx: x + cardW / 2, cy: y + cardH / 2 };
}
