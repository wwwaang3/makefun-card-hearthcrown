// Deterministic PRNG, deck construction, shuffling, and draw/discard cycling.

import { CARDS, createCardInstance } from './cards.js';

export function createRng(seed) {
  let s = (seed >>> 0) || 1;
  return function nextFloat() {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/** Build a balanced 20-card player guild deck containing all 4 suits and synergy openers. */
export function buildPlayerDeck(rng, uidCounter) {
  const picks = [
    'sunblade', 'dawn_herald', 'gilded_hawk', 'suncrown', 'solstice_prism',
    'harbor_aegis', 'silver_crane', 'tideglass', 'foam_piercer', 'mistweaver',
    'hearth_stag', 'thornbuckler', 'bramble_snare', 'petal_archer', 'rootbridge',
    'hearth_drake', 'forge_hammer', 'cinder_fox', 'ash_phoenix', 'ember_bell',
  ];
  const deck = picks.map((id) => createCardInstance(id, uidCounter.next()));
  return shuffleInPlace(deck, rng);
}

/** Build a 20-card rival deck tailored to the rival's preferred suits. */
export function buildRivalDeck(favoredSuits, rng, uidCounter) {
  const pool = [];
  for (const card of CARDS) {
    if (favoredSuits.includes(card.suit)) {
      pool.push(card.id, card.id);
    } else {
      pool.push(card.id);
    }
  }
  shuffleInPlace(pool, rng);
  const chosen = pool.slice(0, 20);
  return chosen.map((id) => createCardInstance(id, uidCounter.next()));
}

/** Draw `count` cards from pile.draw into pile.hand (up to maxHand), recycling discard if needed. */
export function drawCards(pile, count, rng, maxHand = 6) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (pile.hand.length >= maxHand) break;
    if (pile.draw.length === 0 && pile.discard.length > 0) {
      pile.draw = shuffleInPlace(pile.discard.splice(0), rng);
    }
    if (pile.draw.length === 0) break;
    pile.hand.push(pile.draw.pop());
    drawn++;
  }
  return drawn;
}
