// ANGIN BALIK catalog: every number printed in a footer is counted from
// the arrays in this file by catalogCounts(), never typed by hand twice.

export const SUITS = [
  { id: 'API', label: 'API', english: 'Fire', color: '#d63a2f', deep: '#7e1d16', icon: 'flame' },
  { id: 'LAUT', label: 'LAUT', english: 'Sea', color: '#1b7f9e', deep: '#0d4356', icon: 'wave' },
  { id: 'BADAI', label: 'BADAI', english: 'Storm', color: '#6c4ab0', deep: '#38225f', icon: 'spiral' },
  { id: 'BUMI', label: 'BUMI', english: 'Earth', color: '#4d8a3a', deep: '#274a1e', icon: 'peak' },
];

// Counter wheel: each suit counters the next one around the wheel.
// API melts BADAI, BADAI scatters BUMI, BUMI dams LAUT, LAUT quenches API.
export const COUNTER_WHEEL = ['API', 'BADAI', 'BUMI', 'LAUT'];
export function counters(attacker, defender) {
  const i = COUNTER_WHEEL.indexOf(attacker);
  return COUNTER_WHEEL[(i + 1) % COUNTER_WHEEL.length] === defender;
}
export function suitById(id) { return SUITS.find((s) => s.id === id); }

// 36 named kite cards: 4 suits x values 1..9. Abilities are hand-authored
// per card (kind + amount), not a value-minus-one formula.
// kind: burn = extra damage, mend = heal, slack = tension down,
//       shield = block next rival hit, draw = draw a card, spin = extra turn.
const ABILITIES = {
  API: [
    ['burn', 2, 'Burn +2'], ['slack', 6, 'Slack -6 tension'], ['burn', 3, 'Burn +3'],
    ['shield', 4, 'Shield 4'], ['spin', 1, 'Spin compass +1'], ['burn', 5, 'Burn +5'],
    ['draw', 1, 'Draw 1 card'], ['mend', 4, 'Mend +4 life'], ['burn', 7, 'Burn +7'],
  ],
  LAUT: [
    ['mend', 3, 'Mend +3 life'], ['slack', 8, 'Slack -8 tension'], ['shield', 5, 'Shield 5'],
    ['draw', 1, 'Draw 1 card'], ['mend', 5, 'Mend +5 life'], ['spin', 1, 'Spin compass +1'],
    ['shield', 7, 'Shield 7'], ['slack', 14, 'Slack -14 tension'], ['mend', 8, 'Mend +8 life'],
  ],
  BADAI: [
    ['spin', 1, 'Spin compass +1'], ['burn', 3, 'Burn +3'], ['draw', 1, 'Draw 1 card'],
    ['spin', 2, 'Spin compass +2'], ['burn', 4, 'Burn +4'], ['slack', 10, 'Slack -10 tension'],
    ['burn', 6, 'Burn +6'], ['shield', 6, 'Shield 6'], ['spin', 2, 'Spin compass +2'],
  ],
  BUMI: [
    ['shield', 4, 'Shield 4'], ['mend', 3, 'Mend +3 life'], ['slack', 7, 'Slack -7 tension'],
    ['shield', 6, 'Shield 6'], ['burn', 3, 'Burn +3'], ['mend', 6, 'Mend +6 life'],
    ['draw', 1, 'Draw 1 card'], ['shield', 9, 'Shield 9'], ['mend', 7, 'Mend +7 life'],
  ],
};
const NAMES = {
  API: ['Ember Pin', 'Cinder Sail', 'Kiln Spark', 'Flame Ribbon', 'Garuda Gust',
    'Phoenix Loop', 'Volcano Kite', 'Solar Crescent', 'Monsoon Pyre'],
  LAUT: ['Coral Drift', 'Tide Needle', 'Pearl Current', 'Wave Veil', 'Lagoon Bow',
    'Tsunami Thread', 'Abyss Pearl', 'Storm Harbour', 'Moon Tide Crown'],
  BADAI: ['Gust Thread', 'Cyclone Pin', 'Thunder Sail', 'Rain Hammer', 'Vortex Ribbon',
    'Lightning Loop', 'Hurricane Bow', 'Eye of Storm', 'Sky Maelstrom'],
  BUMI: ['Bamboo Dart', 'Clay Anchor', 'Palm Shield', 'Stone Ribbon', 'Terra Bow',
    'Root Snare', 'Mountain Kite', 'Ironwood Sail', 'Earth Crown'],
};
// Spin each card gives the wind compass, in quarter turns, hand varied.
const SPINS = {
  API: [1, 0, 1, 1, 2, 1, 0, 2, 1],
  LAUT: [0, 1, 0, 1, 1, 2, 0, 1, 2],
  BADAI: [2, 1, 1, 2, 1, 2, 1, 0, 2],
  BUMI: [0, 0, 1, 0, 1, 1, 2, 0, 1],
};

export const CARDS = [];
for (const suit of SUITS) {
  for (let v = 1; v <= 9; v += 1) {
    const [kind, amount, text] = ABILITIES[suit.id][v - 1];
    CARDS.push({
      id: `${suit.id}-${v}`, suit: suit.id, value: v,
      name: NAMES[suit.id][v - 1],
      cost: Math.max(1, Math.ceil(v / 3)),
      spin: SPINS[suit.id][v - 1],
      abilityKind: kind, abilityAmount: amount, abilityText: text,
    });
  }
}
export function cardById(id) { return CARDS.find((c) => c.id === id); }

// 4 rival kite masters on the Monsoon Court ladder, in duel order.
export const RIVALS = [
  { name: 'PAK JALU', title: 'Harbour Kite Elder', life: 38, favSuit: 'API',
    tell: 'reads API, locks LAUT', lockSuit: 'LAUT', skill: 1 },
  { name: 'NYAI LARAS', title: 'Monsoon Court Dancer', life: 44, favSuit: 'LAUT',
    tell: 'reads LAUT, locks API', lockSuit: 'API', skill: 2 },
  { name: 'KAPTEN RIBUT', title: 'Storm Fleet Captain', life: 50, favSuit: 'BADAI',
    tell: 'storm-locks BUMI', lockSuit: 'BUMI', skill: 3 },
  { name: 'RATU MONSUN', title: 'Queen of the Final Sky', life: 58, favSuit: 'BADAI',
    tell: 'final sky: locks your favourite', lockSuit: 'BADAI', skill: 4 },
];

// 12 boons drafted between duels; every effect is applied by the engine.
export const BOONS = [
  { name: 'SENAR EMAS', icon: 'string', text: 'Tension cap 100 -> 120', kind: 'cap', amount: 20 },
  { name: 'MATA ANGIN', icon: 'eye', text: 'See rival intent +1 turn', kind: 'foresight', amount: 1 },
  { name: 'SAYAP GARUDA', icon: 'wing', text: 'GUST combo +4 damage', kind: 'gust', amount: 4 },
  { name: 'BULAN SABIT', icon: 'crescent', text: 'Trump bonus +2 damage', kind: 'trump', amount: 2 },
  { name: 'KULIT BAMBU', icon: 'shield', text: 'Start each duel Shield 8', kind: 'shield', amount: 8 },
  { name: 'BENANG SUTRA', icon: 'thread', text: 'Draw +1 card each duel', kind: 'draw', amount: 1 },
  { name: 'JANGKAR KARANG', icon: 'anchor', text: 'Rival lock weakens by 2', kind: 'lockResist', amount: 2 },
  { name: 'API KECIL', icon: 'flame', text: 'Every card +1 damage', kind: 'damage', amount: 1 },
  { name: 'HUJAN RINGAN', icon: 'rain', text: 'Tension gain -3 per card', kind: 'slack', amount: 3 },
  { name: 'JANTUNG LAYANGAN', icon: 'heart', text: 'Max life +8, heal 8', kind: 'life', amount: 8 },
  { name: 'PUSARAN BEBAS', icon: 'spiral', text: 'Compass spin costs no tension', kind: 'freeSpin', amount: 1 },
  { name: 'CINCIN LAWAN', icon: 'ring', text: 'Counter bonus +3 damage', kind: 'counter', amount: 3 },
];

// 8 named wind patterns the compass can fall into.
export const WIND_PATTERNS = [
  { name: 'Trade Wind', spin: 1 }, { name: 'Monsoon Turn', spin: 2 },
  { name: 'Harbour Calm', spin: 0 }, { name: 'Cyclone Eye', spin: 2 },
  { name: 'Land Breeze', spin: 1 }, { name: 'Sea Breeze', spin: 1 },
  { name: 'Storm Front', spin: 2 }, { name: 'Golden Hour', spin: 0 },
];

// 6 combos the engine tracks and the audit can credit.
export const COMBOS = [
  { name: 'GUST', text: '3 cards of one suit in a row: +6 damage' },
  { name: 'COUNTERBREAK', text: 'Counter the rival suit: +2 damage' },
  { name: 'TRUMP CHAIN', text: 'Play trump twice in a row: +4 damage' },
  { name: 'CRESCENT EYE', text: 'Win a lane at tension 80+: heal 6' },
  { name: 'RIBBON DANCE', text: '4 different suits in a row: draw 2' },
  { name: 'SNAP SAVE', text: 'Drop tension from 90+ to under 60: Shield 8' },
];

export const DIFFICULTIES = [
  { name: 'BREEZE', rivalLifeScale: 0.85, lockPenalty: 2 },
  { name: 'MONSOON', rivalLifeScale: 1, lockPenalty: 3 },
  { name: 'TYPHOON', rivalLifeScale: 1.15, lockPenalty: 4 },
];

export function catalogCounts() {
  return {
    cards: CARDS.length, rivals: RIVALS.length, boons: BOONS.length,
    winds: WIND_PATTERNS.length, combos: COMBOS.length,
    suits: SUITS.length, difficulties: DIFFICULTIES.length,
  };
}
export function footerText() {
  const c = catalogCounts();
  return `${c.cards} named cards · ${c.rivals} rivals · ${c.boons} boons · ${c.winds} wind patterns · ${c.combos} combos · ${c.suits} suits · ${c.difficulties} difficulties · forecast engine`;
}
