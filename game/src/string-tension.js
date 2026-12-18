// String tension is life and resource in one meter: strong cards pull the
// string tighter, gentle cards slacken it. At the cap the string snaps.
export function tensionGain(card, boons) {
  let gain = card.value + card.cost * 2 + (card.spin > 0 && !boons.freeSpin ? card.spin * 2 : 0);
  gain -= boons.slack || 0;
  return Math.max(0, gain);
}
export function tensionAfter(tension, card, boons) {
  let next = tension + tensionGain(card, boons);
  if (card.abilityKind === 'slack') next -= card.abilityAmount;
  return Math.max(0, next);
}
export function tensionCap(boons) { return 100 + (boons.cap || 0); }
export function tensionZone(tension, boons) {
  const cap = tensionCap(boons);
  if (tension >= cap) return 'SNAPPED';
  if (tension >= cap * 0.8) return 'CRESCENT RISK';
  if (tension >= cap * 0.55) return 'TAUT';
  return 'CALM';
}
