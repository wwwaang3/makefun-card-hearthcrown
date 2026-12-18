// 36 original illustrated guild cards across 4 color + geometric suits (9 per suit).

export const SUIT_SOLAR = 'solar';
export const SUIT_TIDE = 'tide';
export const SUIT_BRIAR = 'briar';
export const SUIT_EMBER = 'ember';
export const SUITS = [SUIT_SOLAR, SUIT_TIDE, SUIT_BRIAR, SUIT_EMBER];

export const SUIT_META = {
  [SUIT_SOLAR]: {
    name: 'Solar',
    color: '#E89A10',
    deep: '#874D02',
    light: '#FFF3C9',
    frame: '#F4BE49',
    shape: 'sunburst',
  },
  [SUIT_TIDE]: {
    name: 'Tide',
    color: '#1B76D4',
    deep: '#0C3E7A',
    light: '#DCEFFF',
    frame: '#4AA1F2',
    shape: 'wave',
  },
  [SUIT_BRIAR]: {
    name: 'Briar',
    color: '#1CA05E',
    deep: '#0D5732',
    light: '#DAF8E7',
    frame: '#3FC480',
    shape: 'leaf',
  },
  [SUIT_EMBER]: {
    name: 'Ember',
    color: '#DC3744',
    deep: '#7E131D',
    light: '#FFE2E5',
    frame: '#EE626E',
    shape: 'flame',
  },
};

export const CARDS = [
  // SOLAR (9 cards)
  { id: 'sunblade', name: 'Sunblade', suit: SUIT_SOLAR, cost: 2, atk: 5, wrd: 2, pry: 1, trait: 'SURGE' },
  { id: 'dawn_herald', name: 'Dawn Herald', suit: SUIT_SOLAR, cost: 1, atk: 3, wrd: 1, pry: 1, trait: 'DRAW 1' },
  { id: 'gilded_hawk', name: 'Gilded Hawk', suit: SUIT_SOLAR, cost: 2, atk: 4, wrd: 1, pry: 2, trait: 'PIERCE' },
  { id: 'suncrown', name: 'Suncrown', suit: SUIT_SOLAR, cost: 3, atk: 6, wrd: 4, pry: 1, trait: 'WARD +2' },
  { id: 'bellwarden', name: 'Bellwarden', suit: SUIT_SOLAR, cost: 2, atk: 3, wrd: 4, pry: 2, trait: 'PARRY' },
  { id: 'solstice_prism', name: 'Solstice Prism', suit: SUIT_SOLAR, cost: 1, atk: 2, wrd: 2, pry: 1, trait: 'DRAW 1' },
  { id: 'amber_chariot', name: 'Amber Chariot', suit: SUIT_SOLAR, cost: 3, atk: 7, wrd: 2, pry: 0, trait: 'SURGE' },
  { id: 'daybreak_lantern', name: 'Daybreak Lantern', suit: SUIT_SOLAR, cost: 1, atk: 2, wrd: 3, pry: 1, trait: 'HEAL 2' },
  { id: 'radiant_scepter', name: 'Radiant Scepter', suit: SUIT_SOLAR, cost: 4, atk: 8, wrd: 4, pry: 2, trait: 'PIERCE' },

  // TIDE (9 cards)
  { id: 'harbor_aegis', name: 'Harbor Aegis', suit: SUIT_TIDE, cost: 2, atk: 2, wrd: 6, pry: 2, trait: 'PARRY' },
  { id: 'silver_crane', name: 'Silver Crane', suit: SUIT_TIDE, cost: 2, atk: 4, wrd: 3, pry: 2, trait: 'DRAW 1' },
  { id: 'tideglass', name: 'Tideglass', suit: SUIT_TIDE, cost: 1, atk: 2, wrd: 3, pry: 1, trait: 'DRAW 1' },
  { id: 'sea_astrolabe', name: 'Sea Astrolabe', suit: SUIT_TIDE, cost: 2, atk: 3, wrd: 4, pry: 1, trait: 'WARD +2' },
  { id: 'mistweaver', name: 'Mistweaver', suit: SUIT_TIDE, cost: 3, atk: 5, wrd: 5, pry: 2, trait: 'PARRY' },
  { id: 'reef_sentinel', name: 'Reef Sentinel', suit: SUIT_TIDE, cost: 3, atk: 4, wrd: 7, pry: 2, trait: 'WARD +2' },
  { id: 'foam_piercer', name: 'Foam Piercer', suit: SUIT_TIDE, cost: 2, atk: 5, wrd: 2, pry: 1, trait: 'PIERCE' },
  { id: 'moon_anchor', name: 'Moon Anchor', suit: SUIT_TIDE, cost: 1, atk: 1, wrd: 5, pry: 2, trait: 'PARRY' },
  { id: 'gale_sloop', name: 'Gale Sloop', suit: SUIT_TIDE, cost: 4, atk: 7, wrd: 5, pry: 2, trait: 'SHATTER' },

  // BRIAR (9 cards)
  { id: 'hearth_stag', name: 'Hearth Stag', suit: SUIT_BRIAR, cost: 2, atk: 4, wrd: 4, pry: 1, trait: 'HEAL 2' },
  { id: 'elder_oak', name: 'Elder Oak', suit: SUIT_BRIAR, cost: 3, atk: 4, wrd: 7, pry: 1, trait: 'WARD +2' },
  { id: 'thornbuckler', name: 'Thornbuckler', suit: SUIT_BRIAR, cost: 2, atk: 3, wrd: 5, pry: 3, trait: 'PARRY' },
  { id: 'bramble_snare', name: 'Bramble Snare', suit: SUIT_BRIAR, cost: 1, atk: 2, wrd: 3, pry: 2, trait: 'PARRY' },
  { id: 'dew_chalice', name: 'Dew Chalice', suit: SUIT_BRIAR, cost: 1, atk: 2, wrd: 2, pry: 1, trait: 'HEAL 2' },
  { id: 'moss_golem', name: 'Moss Golem', suit: SUIT_BRIAR, cost: 4, atk: 6, wrd: 7, pry: 1, trait: 'WARD +2' },
  { id: 'petal_archer', name: 'Petal Archer', suit: SUIT_BRIAR, cost: 2, atk: 5, wrd: 2, pry: 1, trait: 'PIERCE' },
  { id: 'rootbridge', name: 'Rootbridge', suit: SUIT_BRIAR, cost: 2, atk: 3, wrd: 4, pry: 1, trait: 'DRAW 1' },
  { id: 'verdant_crown', name: 'Verdant Crown', suit: SUIT_BRIAR, cost: 3, atk: 5, wrd: 5, pry: 2, trait: 'HEAL 2' },

  // EMBER (9 cards)
  { id: 'hearth_drake', name: 'Hearth Drake', suit: SUIT_EMBER, cost: 3, atk: 7, wrd: 2, pry: 1, trait: 'SHATTER' },
  { id: 'forge_hammer', name: 'Forge Hammer', suit: SUIT_EMBER, cost: 2, atk: 6, wrd: 1, pry: 1, trait: 'SHATTER' },
  { id: 'cinder_fox', name: 'Cinder Fox', suit: SUIT_EMBER, cost: 1, atk: 4, wrd: 1, pry: 1, trait: 'SURGE' },
  { id: 'pyre_brazier', name: 'Pyre Brazier', suit: SUIT_EMBER, cost: 2, atk: 5, wrd: 2, pry: 0, trait: 'SURGE' },
  { id: 'kiln_titan', name: 'Kiln Titan', suit: SUIT_EMBER, cost: 4, atk: 9, wrd: 3, pry: 1, trait: 'SHATTER' },
  { id: 'spark_javelin', name: 'Spark Javelin', suit: SUIT_EMBER, cost: 1, atk: 4, wrd: 0, pry: 0, trait: 'PIERCE' },
  { id: 'ash_phoenix', name: 'Ash Phoenix', suit: SUIT_EMBER, cost: 3, atk: 6, wrd: 3, pry: 1, trait: 'DRAW 1' },
  { id: 'molten_seal', name: 'Molten Seal', suit: SUIT_EMBER, cost: 2, atk: 4, wrd: 3, pry: 1, trait: 'PIERCE' },
  { id: 'ember_bell', name: 'Ember Bell', suit: SUIT_EMBER, cost: 2, atk: 5, wrd: 2, pry: 2, trait: 'PARRY' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((card) => [card.id, card]));

export function createCardInstance(cardId, uid) {
  const base = CARD_BY_ID[cardId] || CARDS[0];
  return {
    ...base,
    uid,
    bonusAtk: 0,
    bonusWrd: 0,
    tilt: 0,
    snapTime: 0,
    synergyTag: '',
  };
}
