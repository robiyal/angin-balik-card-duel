// Wind compass: the suit pointing up is trump. Playing a card spins the
// compass by that card's spin, so trump changes in plain sight each turn.
import { SUITS, WIND_PATTERNS } from './catalog-data.js';

export function trumpSuit(compassIndex) {
  return SUITS[((compassIndex % 4) + 4) % 4].id;
}
export function compassAfter(compassIndex, card) {
  return (((compassIndex + card.spin) % 4) + 4) % 4;
}
export function windPattern(turn) {
  return WIND_PATTERNS[((turn % WIND_PATTERNS.length) + WIND_PATTERNS.length) % WIND_PATTERNS.length];
}
export function compassDegrees(compassIndex) {
  return (((compassIndex % 4) + 4) % 4) * 90;
}
