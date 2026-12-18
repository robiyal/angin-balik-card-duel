// Gust combo tracking: streaks of one suit, trump chains, ribbon dances.
export function streakOf(history, suit) {
  let streak = 0;
  for (let i = history.length - 1; i >= 0; i -= 1) {
    if (history[i] === suit) streak += 1; else break;
  }
  return streak;
}
export function gustBonus(history, card, boons) {
  const streak = streakOf(history, card.suit) + 1;
  if (streak >= 3) return { streak, bonus: 6 + (boons.gust || 0), fires: true };
  return { streak, bonus: 0, fires: false };
}
export function trumpChainBonus(trumpHistory, card, trump) {
  const last = trumpHistory[trumpHistory.length - 1];
  if (card.suit === trump && last === trump) return 4;
  return 0;
}
export function ribbonDance(history, card) {
  const last4 = [...history.slice(-3), card.suit];
  return last4.length === 4 && new Set(last4).size === 4;
}
