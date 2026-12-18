// 12 collectible brass Guild Charms providing passive bonuses across lanes and combos.

export const CHARMS = [
  { id: 'sun_astrolabe', name: 'Sun Astrolabe', suit: 'solar', color: '#E89A10', short: '+1 ATK Solar in Sunspire', desc: 'Solar cards played in Sunspire gain +1 extra ATK.' },
  { id: 'coral_coin', name: 'Coral Coin', suit: 'tide', color: '#1B76D4', short: '+1 ENG on Counter-Parry', desc: 'Triggering a Counter-Parry refunds +1 Energy this turn.' },
  { id: 'briar_signet', name: 'Briar Signet', suit: 'briar', color: '#1CA05E', short: '+1 HP per Briar card', desc: 'Each Briar card played restores +1 Hearth HP.' },
  { id: 'cinder_seal', name: 'Cinder Seal', suit: 'ember', color: '#DC3744', short: '+1 SHATTER dmg', desc: 'SHATTER effects strip 1 additional Rival Ward.' },
  { id: 'mirror_lens', name: 'Mirror Lens', suit: 'solar', color: '#D7A436', short: '+2 Cross-Lane ATK', desc: 'Cross-Lane Synergies grant +2 extra lane power.' },
  { id: 'bridge_crown', name: 'Bridge Crown', suit: 'solar', color: '#E0AC2B', short: '+1 WRD Grand Bridge', desc: 'Cards played in Grand Bridge gain +1 WRD and +10 score.' },
  { id: 'solstice_chime', name: 'Solstice Chime', suit: 'tide', color: '#3989DE', short: '+1 Solstice bonus', desc: 'Cards matching the active Solstice Dial gain +1 ATK.' },
  { id: 'harbor_compass', name: 'Harbor Compass', suit: 'tide', color: '#1B76D4', short: '+1 WRD on Tide play', desc: 'Tide cards enter play with +1 bonus Ward.' },
  { id: 'thorn_buckle', name: 'Thorn Buckle', suit: 'briar', color: '#1CA05E', short: '+1 PRY all cards', desc: 'Increases every card\'s Parry value by +1.' },
  { id: 'forge_bellows', name: 'Forge Bellows', suit: 'ember', color: '#DC3744', short: '+1 ATK on Resonance', desc: 'Suit Resonance adds +1 additional ATK.' },
  { id: 'guild_ledger', name: 'Guild Ledger', suit: 'briar', color: '#299666', short: '+15 Score per combo', desc: 'Every named combo awards +15 bonus Score.' },
  { id: 'hearth_key', name: 'Hearth Key', suit: 'ember', color: '#C97B2B', short: 'Start with +3 WRD', desc: 'Hearthgate begins Turn 1 with +3 Ward shield.' },
];

export const CHARM_BY_ID = Object.fromEntries(CHARMS.map((c) => [c.id, c]));

export function hasCharm(charms, id) {
  return Array.isArray(charms) && charms.includes(id);
}

/** Paint a distinct miniature icon inside a brass charm medallion. */
export function drawCharmGlyph(ctx, charmId, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#FFFDF4';
  ctx.fillStyle = '#FFFDF4';
  ctx.lineWidth = Math.max(1.5, r * 0.14);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (charmId === 'sun_astrolabe' || charmId === 'solstice_chime') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3);
      ctx.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
      ctx.stroke();
    }
  } else if (charmId === 'coral_coin' || charmId === 'harbor_compass') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, r * 0.1);
    ctx.quadraticCurveTo(-r * 0.2, -r * 0.45, r * 0.15, r * 0.05);
    ctx.quadraticCurveTo(r * 0.38, r * 0.32, r * 0.58, -r * 0.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -r * 0.35, r * 0.15, 0, Math.PI * 2);
    ctx.fill();
  } else if (charmId === 'briar_signet' || charmId === 'thorn_buckle' || charmId === 'guild_ledger') {
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.rotate(i * 0.55);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.34, r * 0.2, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (charmId === 'bridge_crown') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.56, r * 0.35);
    ctx.lineTo(-r * 0.56, -r * 0.2);
    ctx.lineTo(-r * 0.22, r * 0.08);
    ctx.lineTo(0, -r * 0.45);
    ctx.lineTo(r * 0.22, r * 0.08);
    ctx.lineTo(r * 0.56, -r * 0.2);
    ctx.lineTo(r * 0.56, r * 0.35);
    ctx.closePath();
    ctx.fill();
  } else if (charmId === 'mirror_lens') {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.62);
    ctx.lineTo(r * 0.48, 0);
    ctx.lineTo(0, r * 0.62);
    ctx.lineTo(-r * 0.48, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.2, -r * 0.18);
    ctx.lineTo(r * 0.18, r * 0.18);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.62);
    ctx.quadraticCurveTo(r * 0.52, -r * 0.05, r * 0.24, r * 0.5);
    ctx.lineTo(0, r * 0.26);
    ctx.lineTo(-r * 0.24, r * 0.5);
    ctx.quadraticCurveTo(-r * 0.52, -r * 0.05, 0, -r * 0.62);
    ctx.fill();
  }
  ctx.restore();
}
