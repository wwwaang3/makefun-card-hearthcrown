// 5 Guild Campaign Rivals with distinct AI profiles, decks, and charm unlocks.

import { SUIT_BRIAR, SUIT_EMBER, SUIT_SOLAR, SUIT_TIDE } from './cards.js';

export const RIVALS = [
  {
    id: 'pip',
    name: 'Pip the Fox Scribe',
    title: 'Amber Quill Duelist',
    hp: 26,
    energy: 4,
    favoredSuits: [SUIT_SOLAR, SUIT_TIDE],
    aggression: 0.55,
    unlockCharm: 'mirror_lens',
    quote: 'Every margin note hides a sunbeam strike!',
    badgeColor: '#D97B24',
  },
  {
    id: 'maren',
    name: 'Lady Maren',
    title: 'Weaver of the Tide Loom',
    hp: 28,
    energy: 4,
    favoredSuits: [SUIT_TIDE, SUIT_BRIAR],
    aggression: 0.45,
    unlockCharm: 'bridge_crown',
    quote: 'Patience weaves the strongest bridge ward.',
    badgeColor: '#2B79C8',
  },
  {
    id: 'orin',
    name: 'Captain Orin',
    title: 'Stormwake Corsair',
    hp: 30,
    energy: 5,
    favoredSuits: [SUIT_TIDE, SUIT_EMBER],
    aggression: 0.72,
    unlockCharm: 'cinder_seal',
    quote: 'Steam and cannon-spark shatter slow shields!',
    badgeColor: '#2D6B8E',
  },
  {
    id: 'rowan',
    name: 'Warden Rowan',
    title: 'Keeper of Hearthgate',
    hp: 32,
    energy: 5,
    favoredSuits: [SUIT_BRIAR, SUIT_SOLAR],
    aggression: 0.58,
    unlockCharm: 'thorn_buckle',
    quote: 'Where Briar meets Dawn, the gate blooms eternal.',
    badgeColor: '#1E8A52',
  },
  {
    id: 'alder',
    name: 'Archivist Alder',
    title: 'Grand Solstice Master',
    hp: 34,
    energy: 5,
    favoredSuits: [SUIT_SOLAR, SUIT_EMBER],
    aggression: 0.80,
    unlockCharm: 'hearth_key',
    quote: 'Witness four solstices turned in gold and flame.',
    badgeColor: '#8B4F24',
  },
];

export function getRival(index) {
  const idx = Math.max(0, Math.min(RIVALS.length - 1, index | 0));
  return RIVALS[idx];
}
