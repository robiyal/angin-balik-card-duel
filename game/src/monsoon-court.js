// Monsoon Court campaign: a 4-rival ladder, boon drafts between duels,
// and the graded audit that closes every run, win or lose.
import { RIVALS, BOONS } from './catalog-data.js';

export function newCampaign() {
  return {
    rivalIndex: 0, beaten: [], boonsOwned: [], boonState: {},
    maxLife: 30, life: 30, bestScore: 0, seenCards: new Set(),
  };
}
export function currentRival(campaign) { return RIVALS[campaign.rivalIndex]; }
export function nextRival(campaign) { return RIVALS[campaign.rivalIndex + 1] || null; }
export function ladderStatus(campaign, index) {
  if (campaign.beaten.includes(index)) return 'BEATEN';
  if (index === campaign.rivalIndex) return 'NEXT DUEL';
  return 'LOCKED';
}
export function boonOffers(campaign, rng) {
  const pool = BOONS.filter((b) => !campaign.boonsOwned.includes(b.name));
  const offers = [];
  const copy = [...pool];
  while (offers.length < 3 && copy.length > 0) {
    offers.push(copy.splice(Math.floor(rng() * copy.length), 1)[0]);
  }
  return offers;
}
export function applyBoon(campaign, boon) {
  campaign.boonsOwned.push(boon.name);
  const s = campaign.boonState;
  if (boon.kind === 'life') { campaign.maxLife += boon.amount; campaign.life += boon.amount; }
  else s[boon.kind] = (s[boon.kind] || 0) + boon.amount;
}
// Audit components are summed from duel stats; the total is their sum,
// computed here once so no printed component can drift from the score.
export function auditScore(stats, won) {
  const parts = [
    { label: 'Lane damage dealt', points: stats.damageDealt * 20 },
    { label: `GUST combos x${stats.gusts}`, points: stats.gusts * 120 },
    { label: `Forecast lanes won ${stats.lanesWon}/${stats.turns}`, points: stats.lanesWon * 60 },
    { label: 'Tension control', points: Math.max(0, 300 - stats.snaps * 150 - Math.max(0, stats.peakTension - 80) * 4) },
    { label: 'Rival read countered', points: stats.counterPlays * 50 },
  ];
  if (won) parts.push({ label: 'Duel won bonus', points: 400 });
  const total = parts.reduce((sum, p) => sum + p.points, 0);
  const grade = total >= 2150 ? 'S' : total >= 1750 ? 'A' : total >= 1350 ? 'B' : total >= 900 ? 'C' : 'D';
  return { parts, total, grade };
}
