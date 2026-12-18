// Rival memory: the rival reads the suits you play most and locks one of
// them, so repeating a favourite suit gets weaker until you change lanes.
export function favouriteSuit(history) {
  const counts = {};
  for (const suit of history) counts[suit] = (counts[suit] || 0) + 1;
  let best = null; let bestCount = 0;
  for (const [suit, count] of Object.entries(counts)) {
    if (count > bestCount) { best = suit; bestCount = count; }
  }
  return { suit: best, count: bestCount, counts };
}
export function rivalLock(rival, history) {
  const recent = history.slice(-3);
  const fav = favouriteSuit(recent);
  if (fav.count >= 2) return { lockedSuit: rival.lockSuit, readSuit: fav.suit, readCount: fav.count };
  return { lockedSuit: null, readSuit: fav.suit, readCount: fav.count };
}
export function lockPenalty(card, lock, difficulty, boons) {
  if (!lock.lockedSuit || card.suit !== lock.lockedSuit) return 0;
  return Math.max(0, difficulty.lockPenalty - (boons.lockResist || 0));
}
