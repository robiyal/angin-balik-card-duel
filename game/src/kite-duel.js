// Kite duel engine: one duel against one rival. Pure state transitions;
// the renderer only reads state, the preview only reads state.
import { CARDS, DIFFICULTIES } from './catalog-data.js';
import { trumpSuit, compassAfter, windPattern } from './wind-compass.js';
import { tensionCap } from './string-tension.js';
import { rivalLock } from './rival-memory.js';
import { ribbonDance } from './gust-combo.js';
import { previewCard } from './consequence-preview.js';
import { currentRival } from './monsoon-court.js';

export function seededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffledDeck(rng, favSuit) {
  const deck = [...CARDS];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (favSuit) deck.sort((a, b) => (b.suit === favSuit) - (a.suit === favSuit) || rng() - 0.5);
  return deck;
}

export function newDuel(campaign, seed, difficultyIndex = 1) {
  const rival = currentRival(campaign);
  const difficulty = DIFFICULTIES[difficultyIndex];
  const rng = seededRng(seed);
  const deck = shuffledDeck(rng, null);
  const rivalDeck = shuffledDeck(rng, rival.favSuit);
  const handSize = 5 + (campaign.boonState.draw || 0);
  const state = {
    campaign, rival, difficulty, rng, seed,
    deck, rivalDeck,
    hand: deck.splice(0, handSize),
    rivalHand: rivalDeck.splice(0, 5),
    discard: [], rivalDiscard: [],
    playerLife: campaign.life, playerMaxLife: campaign.maxLife,
    rivalLife: Math.round(rival.life * difficulty.rivalLifeScale),
    rivalMaxLife: Math.round(rival.life * difficulty.rivalLifeScale),
    tension: 34, shield: campaign.boonState.shield || 0,
    compass: 0, turn: 1, selected: 0,
    suitHistory: [], trumpHistory: [], lock: { lockedSuit: null, readSuit: null, readCount: 0 },
    boons: campaign.boonState,
    log: [`${rival.name} ${rival.tell}. Trump is ${trumpSuit(0)}.`],
    stats: { damageDealt: 0, damageTaken: 0, gusts: 0, lanesWon: 0, turns: 0,
      counterPlays: 0, snaps: 0, peakTension: 34, bestPlay: null, turningPoint: null },
    over: false, won: false,
  };
  state.rivalIntent = pickRivalIntent(state);
  for (const c of state.hand) campaign.seenCards.add(c.id);
  return state;
}

function pickRivalIntent(state) {
  // Rival plays toward its favourite suit and the current trump.
  const trump = trumpSuit(state.compass);
  let best = state.rivalHand[0]; let bestScore = -1;
  for (const card of state.rivalHand) {
    const score = card.value + (card.suit === trump ? 3 : 0)
      + (card.suit === state.rival.favSuit ? state.rival.skill : 0);
    if (score > bestScore) { bestScore = score; best = card; }
  }
  return best;
}

export function playCard(state, handIndex) {
  if (state.over) return null;
  const card = state.hand[handIndex];
  if (!card) return null;
  const forecast = previewCard(state, card);
  const trumpBefore = trumpSuit(state.compass);
  state.hand.splice(handIndex, 1);
  state.discard.push(card);
  state.rivalLife = Math.max(0, state.rivalLife - forecast.damage);
  state.stats.damageDealt += forecast.damage;
  if (forecast.gustBonus > 0) state.stats.gusts += 1;
  if (forecast.counterBonus > 0) state.stats.counterPlays += 1;
  if (forecast.damage >= forecast.rivalReply) state.stats.lanesWon += 1;
  if (!state.stats.bestPlay || forecast.damage > state.stats.bestPlay.damage) {
    state.stats.bestPlay = { name: card.name, damage: forecast.damage, turn: state.turn };
  }
  const laneSwing = forecast.damage - forecast.rivalReply;
  if (!state.stats.turningPoint || Math.abs(laneSwing) > Math.abs(state.stats.turningPoint.swing)) {
    state.stats.turningPoint = { turn: state.turn, card: card.name, swing: laneSwing,
      trumpBefore, trumpAfter: forecast.trumpAfter, tension: forecast.tensionAfter };
  }
  state.playerLife = Math.min(state.playerMaxLife, state.playerLife + forecast.heal);
  if (card.abilityKind === 'shield') state.shield += card.abilityAmount;
  if (card.abilityKind === 'draw' && state.deck.length) state.hand.push(state.deck.pop());
  if (ribbonDance(state.suitHistory, card)) {
    for (let i = 0; i < 2 && state.deck.length; i += 1) state.hand.push(state.deck.pop());
    state.log.push('RIBBON DANCE: 4 suits in a row, draw 2.');
  }
  state.suitHistory.push(card.suit);
  state.trumpHistory.push(trumpBefore);
  state.compass = compassAfter(state.compass, card);
  state.tension = forecast.tensionAfter;
  state.stats.peakTension = Math.max(state.stats.peakTension, state.tension);
  if (forecast.snapDamage > 0) {
    state.stats.snaps += 1;
    state.playerLife = Math.max(0, state.playerLife - forecast.snapDamage);
    state.tension = 40;
    state.log.push(`STRING SNAPPED at ${forecast.tensionCap}: -${forecast.snapDamage} life, tension reset 40.`);
  }
  // Rival reply with the telegraphed intent card.
  const reply = state.rivalIntent;
  state.rivalHand = state.rivalHand.filter((c) => c !== reply);
  state.rivalDiscard.push(reply);
  state.playerLife = Math.max(0, state.playerLife - forecast.rivalReply);
  state.stats.damageTaken += forecast.rivalReply;
  state.shield = 0;
  state.log.push(`T${state.turn} ${card.name} ${forecast.damage} dmg -> ${state.rival.name} ${state.rivalLife}; `
    + `reply ${reply.name} ${forecast.rivalReply} -> you ${state.playerLife}. Trump ${forecast.trumpAfter}.`);
  state.stats.turns += 1;
  state.turn += 1;
  // Draw back up; reshuffle visibly when the deck runs out.
  while (state.hand.length < 5) {
    if (!state.deck.length) {
      state.deck = shuffledDeck(state.rng, null);
      state.discard = [];
      state.log.push('Deck reshuffled: 36 cards back in the sky.');
    }
    state.hand.push(state.deck.pop());
  }
  while (state.rivalHand.length < 5 && state.rivalDeck.length) {
    state.rivalHand.push(state.rivalDeck.pop());
  }
  for (const c of state.hand) state.campaign.seenCards.add(c.id);
  state.lock = rivalLock(state.rival, state.suitHistory);
  state.rivalIntent = pickRivalIntent(state);
  state.selected = Math.min(state.selected, state.hand.length - 1);
  if (state.rivalLife <= 0) { state.over = true; state.won = true; }
  if (state.playerLife <= 0) { state.over = true; state.won = false; }
  return forecast;
}

// Autopilot used by screenshot staging and the smoke test: always plays
// the card whose forecast wins the lane by the widest margin.
export function autopilotTurn(state, weak = false) {
  let bestIndex = 0; let bestScore = weak ? Infinity : -Infinity;
  state.hand.forEach((card, i) => {
    const f = previewCard(state, card);
    const score = f.damage - f.rivalReply - (f.tensionAfter > 85 ? 6 : 0);
    if (weak ? score < bestScore : score > bestScore) { bestScore = score; bestIndex = i; }
  });
  state.selected = bestIndex;
  return playCard(state, bestIndex);
}
export function bestForecastIndex(state) {
  let bestIndex = 0; let bestScore = -Infinity;
  state.hand.forEach((card, i) => {
    const f = previewCard(state, card);
    const score = f.damage - f.rivalReply;
    if (score > bestScore) { bestScore = score; bestIndex = i; }
  });
  return bestIndex;
}
export function duelWind(state) { return windPattern(state.turn); }
export { tensionCap };
