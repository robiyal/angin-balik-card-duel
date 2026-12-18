// Consequence preview: the exact forecast shown before a card is played.
// playCard() in kite-duel.js applies these same numbers, so the forecast
// on screen and the result in the audit can never disagree.
import { counters } from './catalog-data.js';
import { trumpSuit, compassAfter } from './wind-compass.js';
import { tensionAfter, tensionCap } from './string-tension.js';
import { lockPenalty } from './rival-memory.js';
import { gustBonus, trumpChainBonus } from './gust-combo.js';

export function previewCard(state, card) {
  const trump = trumpSuit(state.compass);
  const isTrump = card.suit === trump;
  const trumpBonus = isTrump ? 2 + (state.boons.trump || 0) : 0;
  const counterBonus = counters(card.suit, state.rivalIntent.suit)
    ? 2 + (state.boons.counter || 0) : 0;
  const burn = card.abilityKind === 'burn' ? card.abilityAmount : 0;
  const gust = gustBonus(state.suitHistory, card, state.boons);
  const chain = trumpChainBonus(state.trumpHistory, card, trump);
  const locked = lockPenalty(card, state.lock, state.difficulty, state.boons);
  const damage = Math.max(1,
    card.value + trumpBonus + counterBonus + burn + gust.bonus + chain
    + (state.boons.damage || 0) - locked);
  const tension = tensionAfter(state.tension, card, state.boons);
  const cap = tensionCap(state.boons);
  const snapDamage = tension >= cap ? 8 : 0;
  const rivalReply = Math.max(0,
    Math.ceil(state.rivalIntent.value * 0.7) + (state.rivalIntent.suit === trumpSuit(compassAfter(state.compass, card)) ? 2 : 0)
    - state.shield - (card.abilityKind === 'shield' ? card.abilityAmount : 0));
  return {
    card, trump, isTrump, trumpBonus, counterBonus, burn,
    gustStreak: gust.streak, gustBonus: gust.bonus, chainBonus: chain,
    lockPenalty: locked, damage, tensionAfter: Math.min(tension, cap),
    tensionCap: cap, snapDamage, rivalReply,
    trumpAfter: trumpSuit(compassAfter(state.compass, card)),
    heal: card.abilityKind === 'mend' ? card.abilityAmount : 0,
    laneAfter: (state.playerLife - rivalReply - snapDamage) - (state.rivalLife - damage),
  };
}
