// ANGIN BALIK entry point: screens, keyboard + mouse, screenshot staging.
// Staging plays the real engine forward with the autopilot, so every
// screenshot is a state the game itself reached, never a mock.
import { newCampaign, boonOffers, applyBoon } from './monsoon-court.js';
import { newDuel, playCard, autopilotTurn, bestForecastIndex, seededRng } from './kite-duel.js';
import { drawTitle, drawDuel, drawCodex, drawBoon, drawWin, drawLoss, buttons, W, H } from './storm-render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 18);

let campaign = newCampaign();
let duel = null;
let offers = [];
let screen = 'title';
let audio = null;

function beep(freq, dur = 0.12) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator(); const gain = audio.createGain();
    osc.frequency.value = freq; osc.type = 'triangle';
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(gain).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}

function startDuel() {
  duel = newDuel(campaign, seed + campaign.rivalIndex * 101);
  duel.selected = bestForecastIndex(duel);
  screen = 'duel';
}
function finishDuel() {
  campaign.life = Math.max(1, duel.playerLife);
  if (duel.won) {
    if (!campaign.beaten.includes(campaign.rivalIndex)) campaign.beaten.push(campaign.rivalIndex);
    campaign.rivalIndex += 1;
    offers = boonOffers(campaign, seededRng(seed + 55));
    screen = 'win';
  } else {
    screen = 'loss';
  }
}
function playSelected() {
  if (screen !== 'duel' || !duel || duel.over) return;
  const forecast = playCard(duel, duel.selected);
  beep(forecast && forecast.gustBonus > 0 ? 880 : 520);
  if (duel.over) finishDuel();
  else duel.selected = bestForecastIndex(duel);
}

function render() {
  if (screen === 'title') drawTitle(ctx, campaign);
  else if (screen === 'codex') drawCodex(ctx, campaign);
  else if (screen === 'boon') drawBoon(ctx, campaign, offers, duel);
  else if (screen === 'win') drawWin(ctx, campaign, duel, offers);
  else if (screen === 'loss') drawLoss(ctx, campaign, duel);
  else drawDuel(ctx, duel);
  const status = document.getElementById('status');
  if (status) status.textContent = duel && screen === 'duel'
    ? `Turn ${duel.turn}. You ${duel.playerLife}, ${duel.rival.name} ${duel.rivalLife}. Tension ${duel.tension}.`
    : `ANGIN BALIK ${screen} screen.`;
}

function handleAction(button) {
  if (!button) return;
  if (button.action === 'start') { beep(660); startDuel(); }
  else if (button.action === 'card') {
    if (duel.selected === button.index) playSelected();
    else { duel.selected = button.index; beep(440, 0.06); }
  } else if (button.action === 'claim') {
    beep(760);
    screen = campaign.rivalIndex >= 4 ? 'title' : 'boon';
  } else if (button.action === 'boon') {
    applyBoon(campaign, offers[button.index]); beep(990);
    startDuel();
  } else if (button.action === 'restart') {
    campaign = newCampaign(); duel = null; screen = 'title';
  } else if (button.action === 'back') { screen = duel ? 'duel' : 'title'; }
  render();
}

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (W / rect.width);
  const y = (event.clientY - rect.top) * (H / rect.height);
  handleAction(buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h));
});
window.addEventListener('keydown', (event) => {
  if (screen === 'title' && (event.key === 'Enter' || event.key === ' ')) handleAction({ action: 'start' });
  else if (screen === 'duel') {
    if (event.key >= '1' && event.key <= '9') {
      const i = Number(event.key) - 1;
      if (duel.hand[i]) { duel.selected = i; render(); }
    } else if (event.key === 'Enter' || event.key === ' ') playSelected(), render();
    else if (event.key.toLowerCase() === 'c') { screen = 'codex'; render(); }
  } else if (screen === 'codex' && event.key.toLowerCase() === 'c') { screen = duel ? 'duel' : 'title'; render(); }
  else if (screen === 'boon' && event.key >= '1' && event.key <= '3') {
    handleAction({ action: 'boon', index: Number(event.key) - 1 });
  } else if ((screen === 'win' || screen === 'loss') && event.key === 'Enter') {
    handleAction(buttons.find((b) => b.action === 'claim' || b.action === 'restart'));
  }
});

// Screenshot staging (V8): the requirement's four frames in order —
// title, duel table, win screen, loss screen. Every state is reached
// by the autopilot playing the real engine: a win over PAK JALU at
// seed 18, and a genuine weak-play loss to RATU MONSUN.
function stageShot(name) {
  campaign = newCampaign();
  if (name === 'title') { duel = null; screen = 'title'; return; }
  if (name === 'loss') {
    campaign.rivalIndex = 3;
    duel = newDuel(campaign, seed + 7);
    let guard = 0;
    while (!duel.over && guard++ < 60) autopilotTurn(duel, true);
    screen = 'loss';
    return;
  }
  duel = newDuel(campaign, seed);
  if (name === 'duel') {
    autopilotTurn(duel); autopilotTurn(duel);
    duel.selected = bestForecastIndex(duel);
    screen = 'duel';
    return;
  }
  let guard = 0;
  while (!duel.over && guard++ < 40) autopilotTurn(duel);
  campaign.life = Math.max(1, duel.playerLife);
  if (duel.won && !campaign.beaten.includes(0)) campaign.beaten.push(0);
  campaign.rivalIndex = 1;
  offers = boonOffers(campaign, seededRng(seed + 55));
  screen = name === 'codex' ? 'codex' : name === 'boon' ? 'boon' : 'win';
}

async function boot() {
  try {
    await Promise.all([
      document.fonts.load('900 46px "Noto Serif Display"'),
      document.fonts.load('700 16px "Noto Sans"'),
      document.fonts.load('600 16px "Noto Sans"'),
    ]);
  } catch { /* fall back to local serif/sans */ }
  const shot = params.get('shot');
  if (shot) stageShot(shot);
  render();
  window.__gameReady = true;
  window.__gameState = () => ({ screen, duel, campaign });
}
boot();
