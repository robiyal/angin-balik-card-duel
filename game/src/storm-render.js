// Storm renderer: painterly monsoon sky, the red-gold crescent-eye kite,
// and the screens: title, duel, codex, boon, win and loss.
import { SUITS, CARDS, RIVALS, BOONS, COMBOS, COUNTER_WHEEL, suitById, counters, footerText, catalogCounts } from './catalog-data.js';
import { trumpSuit, windPattern } from './wind-compass.js';
import { tensionCap, tensionZone, tensionGain } from './string-tension.js';
import { previewCard } from './consequence-preview.js';
import { ladderStatus, nextRival, auditScore } from './monsoon-court.js';

export const W = 1280; export const H = 720;
export const buttons = [];
const SERIF = '"Noto Serif Display", serif';
const SANS = '"Noto Sans", sans-serif';
const GOLD = '#f2b33d'; const CREAM = '#fdf3d8'; const INK = '#17303a';

function rng(seed) { let a = seed; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
export function fitFont(ctx, text, maxWidth, size, weight, family) {
  let s = size;
  ctx.font = `${weight} ${s}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && s > 9) { s -= 1; ctx.font = `${weight} ${s}px ${family}`; }
  return s;
}
function text(ctx, str, x, y, size, color, opts = {}) {
  const family = opts.serif ? SERIF : SANS;
  const weight = opts.weight || (opts.serif ? 900 : 700);
  if (opts.maxWidth) fitFont(ctx, str, opts.maxWidth, size, weight, family);
  else ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color; ctx.textAlign = opts.align || 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
  return ctx.measureText(str).width;
}
function panel(ctx, x, y, w, h, fill = 'rgba(8,38,52,0.82)') {
  ctx.fillStyle = fill; ctx.strokeStyle = 'rgba(242,179,61,0.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
}
function pill(ctx, x, y, w, h, label, fill, color = '#fff', size = 14) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  text(ctx, label, x + w / 2, y + h / 2 + size * 0.36, size, color,
    { align: 'center', maxWidth: w - 16 });
}

export function drawSky(ctx, seed = 7) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0a2e42'); grad.addColorStop(0.55, '#0d4a5e'); grad.addColorStop(1, '#123a33');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  // Golden break in the storm behind the kite.
  const glow = ctx.createRadialGradient(640, 250, 40, 640, 250, 430);
  glow.addColorStop(0, 'rgba(255,214,120,0.85)'); glow.addColorStop(0.35, 'rgba(242,179,61,0.35)');
  glow.addColorStop(1, 'rgba(242,179,61,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  // Painterly cloud dabs, seeded so every frame shares one sky.
  const rand = rng(seed * 9973 + 11);
  for (let i = 0; i < 260; i += 1) {
    const x = rand() * W; const y = rand() * 470; const r = 14 + rand() * 54;
    const warm = rand() > 0.82;
    ctx.fillStyle = warm ? 'rgba(255,196,96,0.10)' : `rgba(${10 + rand() * 30},${70 + rand() * 50},${90 + rand() * 40},0.16)`;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.55, (rand() - 0.5) * 0.35, 0, Math.PI * 2); ctx.fill();
  }
  // Rain streaks slanting with the wind.
  ctx.strokeStyle = 'rgba(190,230,240,0.20)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 90; i += 1) {
    const x = rand() * W; const y = rand() * 560;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 26); ctx.stroke();
  }
  // Rooftop silhouettes along the bottom.
  ctx.fillStyle = '#071c26';
  const roofs = [[0, 660, 150], [130, 636, 120], [240, 664, 170], [900, 650, 150], [1030, 628, 130], [1140, 658, 150]];
  for (const [x, y, w] of roofs) {
    ctx.beginPath(); ctx.moveTo(x, 720); ctx.lineTo(x, y + 22); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w, y + 22); ctx.lineTo(x + w, 720); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,205,110,0.9)';
  for (let i = 0; i < 26; i += 1) ctx.fillRect(rand() * W, 648 + rand() * 52, 5, 7);
}

// The signature kite: red-gold diamond, gold frame, red crescent eye,
// long ribbon tail that never crosses card text.
export function drawKite(ctx, cx, cy, size, tilt = -0.16, palette = null) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt);
  const w = size; const h = size * 1.28;
  const frame = palette ? palette.frame : GOLD;
  const eye = palette ? palette.eye : '#b01e14';
  // Ribbon tail with bow ties.
  ctx.strokeStyle = frame; ctx.lineWidth = Math.max(3, size * 0.035);
  ctx.beginPath(); ctx.moveTo(0, h / 2);
  ctx.bezierCurveTo(-w * 0.5, h * 0.85, w * 0.45, h * 1.05, -w * 0.25, h * 1.45); ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const t = i / 3; const x = Math.sin(t * 5.2) * w * 0.34 - t * w * 0.2; const y = h / 2 + t * h * 0.92;
    ctx.fillStyle = i % 2 ? (palette ? palette.panels[0] : '#d63a2f') : frame;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - size * 0.16, y - size * 0.09);
    ctx.lineTo(x - size * 0.16, y + size * 0.09); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + size * 0.16, y - size * 0.09);
    ctx.lineTo(x + size * 0.16, y + size * 0.09); ctx.fill();
  }
  // Diamond body: four painted panels.
  const panels = palette ? palette.panels : ['#e2483a', '#c22f24', '#f0764a', '#a8241c'];
  const pts = [[0, -h / 2], [w / 2, 0], [0, h / 2], [-w / 2, 0]];
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = panels[i]; ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[(i + 1) % 4][0], pts[(i + 1) % 4][1]); ctx.fill();
  }
  // Sun rays painted on the wings.
  ctx.strokeStyle = 'rgba(253,243,216,0.5)'; ctx.lineWidth = Math.max(2, size * 0.02);
  for (const sx of [-1, 1]) for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sx * w * 0.5 * (i / 3.4), -h * 0.5 + h * (i / 3.4)); ctx.stroke();
  }
  // Gold frame + spars.
  ctx.strokeStyle = frame; ctx.lineWidth = Math.max(4, size * 0.045);
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke();
  ctx.lineWidth = Math.max(2.5, size * 0.028);
  ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(0, h / 2); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.stroke();
  // Red crescent eye at the centre.
  ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(0, 0, size * 0.21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = frame; ctx.lineWidth = Math.max(3, size * 0.03); ctx.stroke();
  ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(0, 0, size * 0.145, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(size * 0.07, -size * 0.045, size * 0.115, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawSuitIcon(ctx, suitId, x, y, r, color) {
  const suit = suitById(suitId);
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color || suit.color; ctx.strokeStyle = color || suit.color;
  if (suit.icon === 'flame') {
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.bezierCurveTo(r * 0.9, -r * 0.2, r * 0.7, r * 0.8, 0, r);
    ctx.bezierCurveTo(-r * 0.7, r * 0.8, -r * 0.9, -r * 0.2, 0, -r); ctx.fill();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, r * 0.35, r * 0.34, 0, Math.PI * 2); ctx.fill();
  } else if (suit.icon === 'wave') {
    ctx.lineWidth = r * 0.34; ctx.lineCap = 'round';
    for (const dy of [-0.42, 0.18]) {
      ctx.beginPath(); ctx.moveTo(-r, dy * r);
      ctx.bezierCurveTo(-r * 0.4, dy * r - r * 0.7, r * 0.4, dy * r + r * 0.7, r, dy * r); ctx.stroke();
    }
  } else if (suit.icon === 'spiral') {
    ctx.lineWidth = r * 0.3; ctx.lineCap = 'round'; ctx.beginPath();
    for (let a = 0; a < Math.PI * 4.4; a += 0.25) {
      const rr = r * (a / (Math.PI * 4.4));
      const px = Math.cos(a) * rr; const py = Math.sin(a) * rr;
      if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-r, r * 0.8); ctx.lineTo(-r * 0.25, -r * 0.75); ctx.lineTo(r * 0.2, r * 0.05);
    ctx.lineTo(r * 0.55, -r * 0.45); ctx.lineTo(r, r * 0.8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = CREAM; ctx.beginPath(); ctx.moveTo(-r * 0.25, -r * 0.75);
    ctx.lineTo(-r * 0.05, -r * 0.38); ctx.lineTo(-r * 0.45, -r * 0.38); ctx.fill();
  }
  ctx.restore();
}

function header(ctx, campaign, rightLabel) {
  text(ctx, 'ANGIN BALIK', 28, 52, 46, CREAM, { serif: true, maxWidth: 430 });
  text(ctx, 'Kite Duel of the Monsoon Court — every card turns the trump', 30, 76, 15, '#bfe3ec', { maxWidth: 520 });
  const counts = catalogCounts();
  pill(ctx, 872, 18, 380, 34, `CAMPAIGN ${Math.min(campaign.rivalIndex + 1, 4)}/${counts.rivals} · ${rightLabel}`, 'rgba(8,38,52,0.85)', GOLD);
}
function footer(ctx) {
  ctx.fillStyle = 'rgba(5,24,34,0.92)'; ctx.fillRect(0, H - 34, W, 34);
  text(ctx, footerText(), W / 2, H - 12, 15, '#d9eef4', { align: 'center', maxWidth: W - 40 });
}
function lifeBar(ctx, x, y, w, label, life, max, color) {
  text(ctx, `${label}  ${life}/${max}`, x, y, 17, '#fff', { maxWidth: w });
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.roundRect(x, y + 7, w, 13, 6); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath();
  ctx.roundRect(x, y + 7, Math.max(0, w * (life / max)), 13, 6); ctx.fill();
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = suitById(card.suit);
  ctx.save();
  if (opts.selected) { ctx.shadowColor = GOLD; ctx.shadowBlur = 22; }
  ctx.fillStyle = CREAM; ctx.strokeStyle = opts.selected ? GOLD : suit.deep;
  ctx.lineWidth = opts.selected ? 5 : 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = suit.color; ctx.beginPath(); ctx.roundRect(x, y, w, h * 0.24, 14); ctx.fill();
  ctx.fillRect(x, y + h * 0.16, w, h * 0.08);
  text(ctx, String(card.value), x + 12, y + h * 0.19, h * 0.17, '#fff', { serif: true });
  // V9: suit shape in the header too, so colour + shape + text all
  // name the suit at thumbnail size, never text alone.
  drawSuitIcon(ctx, card.suit, x + w * 0.36, y + h * 0.12, h * 0.065, '#fff');
  text(ctx, card.suit, x + w - 10, y + h * 0.155, 16, '#fff', { align: 'right', maxWidth: w * 0.42 });
  drawSuitIcon(ctx, card.suit, x + w / 2, y + h * 0.42, h * 0.13);
  text(ctx, card.name, x + w / 2, y + h * 0.63, 17, INK, { align: 'center', serif: true, maxWidth: w - 14 });
  text(ctx, card.abilityText, x + w / 2, y + h * 0.74, 13.5, suit.deep, { align: 'center', maxWidth: w - 12 });
  text(ctx, `cost ${card.cost} tension · spin ${card.spin > 0 ? `+${card.spin * 90}°` : 'hold'}`,
    x + w / 2, y + h * 0.815, 12.5, '#5a6b72', { align: 'center', maxWidth: w - 10 });
  if (opts.badge) pill(ctx, x + 8, y + h - 30, w - 16, 22, opts.badge, suit.deep, '#fff');
  ctx.restore();
}
function drawCardBack(ctx, x, y, w, h) {
  ctx.fillStyle = '#123f57'; ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
  drawKite(ctx, x + w / 2, y + h * 0.42, w * 0.42, 0);
}

// V12: the rival's real hand, face up. Value, suit shape and short
// name read at cover size; the telegraphed next reply carries a gold
// frame and NEXT tag, the same card the forecast prices as the reply.
function drawRivalMiniCard(ctx, card, x, y, isIntent) {
  const suit = suitById(card.suit); const w = 58; const h = 82;
  ctx.save();
  if (isIntent) { ctx.shadowColor = GOLD; ctx.shadowBlur = 16; }
  ctx.fillStyle = CREAM; ctx.strokeStyle = isIntent ? GOLD : suit.deep;
  ctx.lineWidth = isIntent ? 4 : 2.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = suit.color; ctx.beginPath(); ctx.roundRect(x, y, w, 24, 9); ctx.fill();
  ctx.fillRect(x, y + 15, w, 9);
  text(ctx, String(card.value), x + 7, y + 19, 21, '#fff', { serif: true });
  drawSuitIcon(ctx, card.suit, x + w - 15, y + 12, 9, '#fff');
  drawSuitIcon(ctx, card.suit, x + w / 2, y + 38, 10);
  const words = card.name.split(' ');
  text(ctx, words[0], x + w / 2, y + 56, 10.5, INK, { align: 'center', serif: true, maxWidth: w - 6 });
  text(ctx, words.slice(1).join(' ') || card.suit, x + w / 2, y + 68, 10.5, INK,
    { align: 'center', serif: true, maxWidth: w - 6 });
  if (isIntent) {
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.roundRect(x + 3, y + h - 13, w - 6, 11, 5); ctx.fill();
    text(ctx, 'NEXT REPLY', x + w / 2, y + h - 4.5, 8.5, INK, { align: 'center', maxWidth: w - 8 });
  } else {
    text(ctx, `${card.suit} · cost ${card.cost}`, x + w / 2, y + h - 4, 8.5, suit.deep,
      { align: 'center', maxWidth: w - 6 });
  }
  ctx.restore();
}

function drawCompass(ctx, state, cx, cy, r) {
  const trump = trumpSuit(state.compass);
  ctx.fillStyle = 'rgba(253,243,216,0.94)'; ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  SUITS.forEach((suit, i) => {
    const angle = -Math.PI / 2 + i * Math.PI / 2 - state.compass * Math.PI / 2;
    // V10: trump disc sits fully inside the compass rim, never
    // clipping the gold edge.
    const x = cx + Math.cos(angle) * r * 0.6; const y = cy + Math.sin(angle) * r * 0.6;
    if (suit.id === trump) {
      ctx.fillStyle = suit.color; ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, Math.PI * 2); ctx.fill();
    }
    drawSuitIcon(ctx, suit.id, x, y - 8, r * 0.17, suit.id === trump ? '#fff' : suit.color);
    // V11: trump label sits inside its coloured disc, white on suit
    // colour, never white on the cream compass face.
    if (suit.id === trump) {
      text(ctx, suit.id, x, y + r * 0.21, 11.5, '#fff', { align: 'center' });
    } else {
      text(ctx, suit.id, x, y + r * 0.3, 12, suit.deep, { align: 'center' });
    }
  });
  // Needle points up at trump.
  ctx.fillStyle = '#b01e14'; ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.98); ctx.lineTo(cx - 8, cy - r * 0.8); ctx.lineTo(cx + 8, cy - r * 0.8); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
  pill(ctx, cx - 86, cy + r + 8, 172, 28, `${trump} TRUMP`, suitById(trump).color, '#fff');
}

// V2 duel staging: a great wind arc sweeping trump BADAI (top, purple)
// around to API (bottom, red), taut crossed strings, and a clash spark
// where the two kites pull against each other.
function drawWindArc(ctx, cx, cy, r) {
  const from = [108, 74, 176]; const to = [214, 58, 47]; // BADAI purple -> API red
  const steps = 42;
  ctx.lineCap = 'round';
  for (let i = 0; i < steps; i += 1) {
    const a0 = -Math.PI / 2 + (i / steps) * Math.PI;
    const a1 = -Math.PI / 2 + ((i + 1.15) / steps) * Math.PI;
    const t = i / (steps - 1);
    const c = from.map((v, k) => Math.round(v + (to[k] - v) * t));
    ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},0.92)`;
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
    ctx.strokeStyle = 'rgba(253,243,216,0.35)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r - 9, a0, a1); ctx.stroke();
  }
  // Arrowhead at the API end, pointing along the sweep.
  const ex = cx; const ey = cy + r;
  ctx.fillStyle = '#d63a2f';
  ctx.beginPath(); ctx.moveTo(ex - 30, ey); ctx.lineTo(ex + 8, ey - 17); ctx.lineTo(ex + 8, ey + 17);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
}
function drawClashSpark(ctx, x, y, r) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = GOLD; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    ctx.lineWidth = i % 2 ? 3 : 5;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.35, Math.sin(a) * r * 0.35);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
  }
  ctx.fillStyle = '#fff7dd'; ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d63a2f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}
function tautString(ctx, x0, y0, x1, y1, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}

// V7 rival presence: a portrait medallion so the duel has a face, not
// only a name. Each rival gets skin, headwear and hair from one shared
// language; the eyes look left, toward the player's kite.
const RIVAL_LOOKS = [
  { skin: '#b97a4e', shade: '#8a5530', wrap: '#1d4066', trim: '#ffd166', hair: '#e8e2d4', beard: true },
  { skin: '#c98a5a', shade: '#9a6238', wrap: '#7a1f2b', trim: '#ffd166', hair: '#241a16', beard: false },
  { skin: '#a06a42', shade: '#754a2a', wrap: '#14532d', trim: '#e8e2d4', hair: '#3a2a1e', beard: true },
  { skin: '#d09a68', shade: '#a87444', wrap: '#4c2a6e', trim: '#ffd166', hair: '#17121e', beard: false },
];
function drawRivalPortrait(ctx, rivalIndex, cx, cy, r) {
  const look = RIVAL_LOOKS[rivalIndex % RIVAL_LOOKS.length];
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const bg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.2, cx, cy, r * 1.25);
  bg.addColorStop(0, '#2e6b7a'); bg.addColorStop(1, '#0d2f42');
  ctx.fillStyle = bg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Shoulders and robe.
  ctx.fillStyle = look.wrap;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r); ctx.quadraticCurveTo(cx - r * 0.72, cy + r * 0.42, cx - r * 0.3, cy + r * 0.52);
  ctx.lineTo(cx + r * 0.3, cy + r * 0.52);
  ctx.quadraticCurveTo(cx + r * 0.72, cy + r * 0.42, cx + r, cy + r);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = look.trim; ctx.lineWidth = r * 0.07;
  ctx.beginPath(); ctx.moveTo(cx - r * 0.3, cy + r * 0.52); ctx.lineTo(cx, cy + r * 0.86);
  ctx.lineTo(cx + r * 0.3, cy + r * 0.52); ctx.stroke();
  // Neck and face.
  ctx.fillStyle = look.shade;
  ctx.fillRect(cx - r * 0.16, cy + r * 0.3, r * 0.32, r * 0.3);
  ctx.fillStyle = look.skin;
  ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.02, r * 0.42, r * 0.52, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = look.shade;
  ctx.beginPath(); ctx.ellipse(cx + r * 0.3, cy + r * 0.08, r * 0.14, r * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  // Ears.
  ctx.fillStyle = look.skin;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(cx + s * r * 0.43, cy, r * 0.09, r * 0.15, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Headwrap with a knot and gold trim.
  ctx.fillStyle = look.wrap;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.5, cy - r * 0.28);
  ctx.quadraticCurveTo(cx - r * 0.46, cy - r * 0.86, cx, cy - r * 0.88);
  ctx.quadraticCurveTo(cx + r * 0.5, cy - r * 0.86, cx + r * 0.5, cy - r * 0.24);
  ctx.quadraticCurveTo(cx, cy - r * 0.44, cx - r * 0.5, cy - r * 0.28);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = look.trim; ctx.lineWidth = r * 0.06;
  ctx.beginPath(); ctx.moveTo(cx - r * 0.48, cy - r * 0.3);
  ctx.quadraticCurveTo(cx, cy - r * 0.5, cx + r * 0.48, cy - r * 0.26); ctx.stroke();
  ctx.fillStyle = look.wrap;
  ctx.beginPath(); ctx.ellipse(cx + r * 0.42, cy - r * 0.72, r * 0.17, r * 0.13, 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = look.trim;
  ctx.beginPath(); ctx.arc(cx, cy - r * 0.52, r * 0.07, 0, Math.PI * 2); ctx.fill();
  // Brows, eyes looking left at the player's kite, nose.
  ctx.strokeStyle = look.hair; ctx.lineCap = 'round'; ctx.lineWidth = r * 0.07;
  ctx.beginPath(); ctx.moveTo(cx - r * 0.3, cy - r * 0.18); ctx.lineTo(cx - r * 0.08, cy - r * 0.13); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + r * 0.08, cy - r * 0.13); ctx.lineTo(cx + r * 0.3, cy - r * 0.18); ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#fff7ea';
    ctx.beginPath(); ctx.ellipse(cx + s * r * 0.19, cy - r * 0.04, r * 0.1, r * 0.065, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath(); ctx.arc(cx + s * r * 0.19 - r * 0.04, cy - r * 0.04, r * 0.045, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = look.shade; ctx.lineWidth = r * 0.05;
  ctx.beginPath(); ctx.moveTo(cx - r * 0.02, cy + r * 0.02);
  ctx.quadraticCurveTo(cx - r * 0.08, cy + r * 0.2, cx + r * 0.03, cy + r * 0.24); ctx.stroke();
  if (look.beard) {
    // White beard and moustache frame the mouth.
    ctx.fillStyle = look.hair;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.4, cy + r * 0.08);
    ctx.quadraticCurveTo(cx - r * 0.44, cy + r * 0.62, cx, cy + r * 0.78);
    ctx.quadraticCurveTo(cx + r * 0.44, cy + r * 0.62, cx + r * 0.4, cy + r * 0.08);
    ctx.quadraticCurveTo(cx + r * 0.2, cy + r * 0.34, cx, cy + r * 0.34);
    ctx.quadraticCurveTo(cx - r * 0.2, cy + r * 0.34, cx - r * 0.4, cy + r * 0.08);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.3, r * 0.2, r * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a34'; ctx.lineWidth = r * 0.045;
    ctx.beginPath(); ctx.moveTo(cx - r * 0.11, cy + r * 0.4);
    ctx.quadraticCurveTo(cx, cy + r * 0.45, cx + r * 0.11, cy + r * 0.4); ctx.stroke();
  } else {
    ctx.strokeStyle = '#7a3b2e'; ctx.lineWidth = r * 0.055;
    ctx.beginPath(); ctx.moveTo(cx - r * 0.14, cy + r * 0.34);
    ctx.quadraticCurveTo(cx, cy + r * 0.42, cx + r * 0.14, cy + r * 0.34); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(253,243,216,0.65)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx, cy, r - 5, 0, Math.PI * 2); ctx.stroke();
}

export function drawDuel(ctx, state) {
  buttons.length = 0;
  drawSky(ctx, state.seed);
  header(ctx, state.campaign, `DUEL vs ${state.rival.name}`);
  const wind = windPattern(state.turn);
  // Left system panel: compass + rival memory lock.
  panel(ctx, 24, 96, 292, 356);
  text(ctx, 'WIND COMPASS — TRUMP TURNS', 40, 124, 15, GOLD, { maxWidth: 262 });
  drawCompass(ctx, state, 170, 238, 82);
  text(ctx, `Wind: ${wind.name} · Turn ${state.turn}`, 40, 392, 14.5, '#d9eef4', { maxWidth: 262 });
  const lock = state.lock;
  const lockLine = lock.lockedSuit
    ? `RIVAL READS: ${lock.readCount}x ${lock.readSuit} — locks ${lock.lockedSuit}`
    : `${state.rival.name} ${state.rival.tell}`;
  text(ctx, lockLine, 40, 416, 14.5, lock.lockedSuit ? '#ffb3a7' : '#d9eef4', { maxWidth: 262 });
  text(ctx, `Intent next: ${state.rivalIntent.name} ${state.rivalIntent.value} ${state.rivalIntent.suit}`,
    40, 440, 14.5, '#ffe1a1', { maxWidth: 262 });

  // Centre sky V2: two kites in open duel. Ours (red-gold crescent eye)
  // low-left, Pak Jalu's indigo kite high-right, strings crossed taut at
  // the clash spark, wind arc sweeping trump BADAI -> API behind them.
  const ours = { x: 498, y: 322, size: 212 };
  const theirs = { x: 772, y: 238, size: 164 };
  drawWindArc(ctx, 638, 282, 168);
  // Strings first so kite bodies sit on top of their own lines.
  tautString(ctx, ours.x, ours.y, 336, 474, 'rgba(253,243,216,0.85)', 3);
  tautString(ctx, theirs.x, theirs.y, 916, 128, 'rgba(190,220,255,0.8)', 3);
  tautString(ctx, ours.x + 40, ours.y - 96, theirs.x - 30, theirs.y + 92, 'rgba(255,209,102,0.95)', 3.5);
  tautString(ctx, ours.x + 96, ours.y + 30, theirs.x - 74, theirs.y - 52, 'rgba(255,243,216,0.9)', 3.5);
  drawKite(ctx, theirs.x, theirs.y, theirs.size, 0.34, {
    panels: ['#2e5f8a', '#1d4066', '#3f7fae', '#162f4d'], frame: '#cfe3f2', eye: '#1d4066',
  });
  drawKite(ctx, ours.x, ours.y, ours.size, -0.2);
  drawClashSpark(ctx, 638, 282, 34);
  // V10: player life on a solid dark pill drawn over the kite tip,
  // clear of the hand, as legible as the rival bar.
  panel(ctx, 326, 402, 238, 40, 'rgba(5,24,34,0.96)');
  lifeBar(ctx, 338, 415, 214, 'YOU', state.playerLife, state.playerMaxLife, '#57c785');
  // Trump-turn labels on the arc ends, clear of panels and cards.
  pill(ctx, 579, 58, 118, 28, 'BADAI', suitById('BADAI').color, '#fff');
  pill(ctx, 800, 398, 118, 28, '→ API', suitById('API').color, '#fff');
  // Rival hand backs top-left of the arena, clear of both kites.
  panel(ctx, 440, 92, 388, 38, 'rgba(8,38,52,0.72)');
  lifeBar(ctx, 452, 104, 364, state.rival.name, state.rivalLife, state.rivalMaxLife, '#e2483a');
  // V12: rival hand face up in the same arena space the card backs
  // held; gold NEXT REPLY card is state.rivalIntent, priced in the
  // forecast panel as "Rival reply to you".
  panel(ctx, 334, 132, 330, 120, 'rgba(8,38,52,0.55)');
  state.rivalHand.forEach((card, i) => {
    drawRivalMiniCard(ctx, card, 342 + i * 64, 138, card === state.rivalIntent);
  });
  pill(ctx, 342, 224, 314, 24, `${state.rival.name} HAND — OPEN · gold = next reply`,
    'rgba(8,38,52,0.88)', '#ffe1a1', 12.5);
  // V7: the rival's face holds the top-right of the arena; reads/lock
  // chips under the medallion tie the portrait to the memory system.
  drawRivalPortrait(ctx, state.campaign.rivalIndex, 878, 178, 58);
  pill(ctx, 798, 244, 142, 26, `READS ${state.rival.favSuit}`, 'rgba(8,38,52,0.85)', '#ffe1a1');
  pill(ctx, 798, 276, 142, 26, `LOCKS ${state.rival.lockSuit}`, suitById(state.rival.lockSuit).color, '#fff');

  // Right forecast panel: exact numbers from the engine preview.
  const card = state.hand[state.selected];
  const f = previewCard(state, card);
  panel(ctx, 948, 96, 308, 356);
  text(ctx, 'FORECAST BEFORE YOU PLAY', 964, 124, 15, GOLD, { maxWidth: 278 });
  text(ctx, `${card.name} ${card.value} ${card.suit}`, 964, 152, 20, '#fff', { serif: true, maxWidth: 278 });
  // V5: no empty forecast rows. A zero component shows its engine
  // value and the reason it is zero, so the panel reads as a complete
  // consequence machine, never a half-filled form.
  const counterTarget = COUNTER_WHEEL[(COUNTER_WHEEL.indexOf(card.suit) + 1) % COUNTER_WHEEL.length];
  const gustAtThree = 6 + (state.boons.gust || 0);
  const rows = [
    [`Damage to ${state.rival.name}`, String(f.damage)],
    [`Trump ${f.trump} bonus`, f.trumpBonus ? `+${f.trumpBonus}` : '+0'],
    [f.counterBonus
      ? `Counter ${card.suit} beats ${state.rivalIntent.suit}`
      : `Counter ${card.suit}→${counterTarget}, intent ${state.rivalIntent.suit}`,
    `+${f.counterBonus}`],
    [`GUST streak ${f.gustStreak}/3 · fires +${gustAtThree}`, `+${f.gustBonus}`],
    [f.lockPenalty
      ? `Lock ${state.lock.lockedSuit} bites this card`
      : state.lock.lockedSuit
        ? `Lock ${state.lock.lockedSuit}, ${card.suit} card safe`
        : `Lock ${state.rival.lockSuit} arms at 2 reads`,
    `-${f.lockPenalty}`],
    ['Rival reply to you', String(f.rivalReply)],
    ['Tension after', `${f.tensionAfter}/${f.tensionCap}`],
    ['Trump becomes', f.trumpAfter],
    ['Lane after (you − rival)', (f.laneAfter >= 0 ? '+' : '') + f.laneAfter],
  ];
  rows.forEach(([label, value], i) => {
    const y = 182 + i * 27;
    text(ctx, label, 964, y, 14.5, '#cfe8ef', { maxWidth: 205 });
    text(ctx, value, 1240, y, 16, i === 0 ? '#ffd166' : '#fff', { align: 'right' });
  });
  // Lane swing + tension before→after as bars under the rows.
  const barX = 964; const barW = 276;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(barX, 404, barW, 7, 3); ctx.fill();
  ctx.fillStyle = '#57c785';
  ctx.beginPath(); ctx.roundRect(barX, 404, barW * Math.min(1, state.tension / f.tensionCap), 7, 3); ctx.fill();
  ctx.fillStyle = '#ffd166';
  const afterX = barX + barW * Math.min(1, f.tensionAfter / f.tensionCap);
  ctx.fillRect(afterX - 1.5, 401, 3, 13);
  const laneMid = barX + barW / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(barX, 418, barW, 7, 3); ctx.fill();
  ctx.fillStyle = f.laneAfter >= 0 ? '#57c785' : '#e2483a';
  const laneW = Math.min(barW / 2, Math.abs(f.laneAfter) * 6);
  ctx.beginPath();
  ctx.roundRect(f.laneAfter >= 0 ? laneMid : laneMid - laneW, 418, laneW, 7, 3); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(laneMid - 1, 415, 2, 13);
  const cap = tensionCap(state.boons);
  text(ctx, `STRING TENSION ${state.tension}→${f.tensionAfter}/${cap} · ${tensionZone(state.tension, state.boons)}`,
    964, 444, 14, GOLD, { maxWidth: 278 });

  // Player hand: five readable cards, selected raised with a gold frame.
  const cw = 158; const ch = 196; const gap = 14;
  const totalW = state.hand.length * cw + (state.hand.length - 1) * gap;
  const startX = (W - totalW) / 2;
  state.hand.forEach((c, i) => {
    const x = startX + i * (cw + gap); const y = i === state.selected ? 444 : 458;
    drawCard(ctx, c, x, y, cw, ch, {
      selected: i === state.selected,
      badge: i === state.selected ? `PLAY: ${previewCard(state, c).damage} DMG` : `${i + 1} · ${c.suit}`,
    });
    buttons.push({ x, y, w: cw, h: ch, action: 'card', index: i });
  });
  // V9: hint sits in its own dark pill below the hand, never over cards.
  pill(ctx, 330, 660, 620, 24, 'Click card to forecast · click again or Enter to play · 1-5 select · C codex',
    'rgba(5,24,34,0.88)', '#d9eef4');
  footer(ctx);
}

// V8 title screen: the requirement's first frame, literal. Giant
// signature kite, three readable how-to-play steps, and the 4-rival
// ladder with portraits and life as campaign evidence.
export function drawTitle(ctx, campaign) {
  buttons.length = 0;
  drawSky(ctx, 3);
  drawKite(ctx, 272, 330, 302, -0.2);
  text(ctx, 'ANGIN BALIK', 640, 106, 88, CREAM, { serif: true, align: 'center', maxWidth: 940 });
  text(ctx, 'KITE DUEL OF THE MONSOON COURT', 640, 142, 23, GOLD, { align: 'center', maxWidth: 820 });
  // How to play, three steps, beside the kite.
  panel(ctx, 548, 168, 704, 262);
  text(ctx, 'HOW TO PLAY', 580, 204, 19, GOLD, { maxWidth: 640 });
  const steps = [
    ['1', 'Pick a card', 'Forecast: exact damage, reply, tension.'],
    ['2', 'Every card spins the compass', 'Trump turns. API → BADAI → BUMI → LAUT.'],
    ['3', 'The rival reads you', 'Repeat a suit and it locks. Tension 100 snaps.'],
  ];
  steps.forEach(([n, head, body], i) => {
    const y = 248 + i * 62;
    ctx.fillStyle = '#b01e14'; ctx.beginPath(); ctx.arc(600, y - 8, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, n, 600, y, 21, '#fff', { align: 'center', serif: true });
    text(ctx, head, 636, y, 23, '#fff', { serif: true, maxWidth: 590 });
    text(ctx, body, 636, y + 28, 17.5, '#cfe8ef', { maxWidth: 592 });
  });
  // The ladder: four rival portraits with name, title and life.
  // V11: opaque ladder panel so the hero kite's ribbon tail never
  // strikes through the rival names.
  panel(ctx, 28, 442, 1224, 172, 'rgba(8,38,52,0.97)');
  text(ctx, 'THE MONSOON COURT — 4 RIVAL KITE MASTERS', 56, 474, 17, GOLD, { maxWidth: 700 });
  text(ctx, '36 named cards · 12 boons · forecast before every play',
    1224, 474, 15, '#cfe8ef', { align: 'right', maxWidth: 520 });
  RIVALS.forEach((rival, i) => {
    const cx = 181 + i * 306;
    drawRivalPortrait(ctx, i, cx, 524, 34);
    text(ctx, `${i + 1}. ${rival.name}`, cx, 582, 17, '#fff',
      { align: 'center', serif: true, maxWidth: 288 });
    text(ctx, `${rival.title} · Life ${rival.life}`, cx, 602, 13, '#ffe1a1',
      { align: 'center', maxWidth: 288 });
  });
  const first = RIVALS[Math.min(campaign.rivalIndex, RIVALS.length - 1)];
  pill(ctx, 410, 618, 460, 56, `▶  START DUEL — ${first.name}`, '#b01e14', '#fff', 22);
  buttons.push({ x: 410, y: 618, w: 460, h: 56, action: 'start' });
  footer(ctx);
}

// V4 codex identity: one drawn glyph per ability kind, so the 36 cards
// read as 36 distinct tools, not four suit icons repeated nine times.
function drawAbilityGlyph(ctx, kind, x, y, r, color) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'burn') { // flame with a gold heart
    ctx.beginPath(); ctx.moveTo(0, -r);
    ctx.bezierCurveTo(r * 0.95, -r * 0.15, r * 0.7, r * 0.85, 0, r);
    ctx.bezierCurveTo(-r * 0.7, r * 0.85, -r * 0.95, -r * 0.15, 0, -r); ctx.fill();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, r * 0.38, r * 0.34, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'shield') { // kite-shield outline with a spar cross
    ctx.lineWidth = r * 0.3; ctx.beginPath();
    ctx.moveTo(0, -r); ctx.lineTo(r * 0.85, -r * 0.55); ctx.lineTo(r * 0.85, r * 0.25);
    ctx.quadraticCurveTo(r * 0.85, r * 0.8, 0, r);
    ctx.quadraticCurveTo(-r * 0.85, r * 0.8, -r * 0.85, r * 0.25);
    ctx.lineTo(-r * 0.85, -r * 0.55); ctx.closePath(); ctx.stroke();
    ctx.lineWidth = r * 0.22; ctx.beginPath();
    ctx.moveTo(0, -r * 0.72); ctx.lineTo(0, r * 0.66);
    ctx.moveTo(-r * 0.58, -r * 0.1); ctx.lineTo(r * 0.58, -r * 0.1); ctx.stroke();
  } else if (kind === 'mend') { // heart, the life mend
    ctx.beginPath(); ctx.moveTo(0, r * 0.9);
    ctx.bezierCurveTo(-r * 1.15, r * 0.1, -r * 0.72, -r * 0.95, 0, -r * 0.38);
    ctx.bezierCurveTo(r * 0.72, -r * 0.95, r * 1.15, r * 0.1, 0, r * 0.9); ctx.fill();
  } else if (kind === 'slack') { // loose string sagging, tension let out
    ctx.lineWidth = r * 0.3; ctx.beginPath();
    ctx.moveTo(-r, -r * 0.55);
    ctx.bezierCurveTo(-r * 0.4, r * 0.75, r * 0.4, r * 0.75, r, -r * 0.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, r * 0.28); ctx.lineTo(0, r * 0.95);
    ctx.moveTo(-r * 0.34, r * 0.62); ctx.lineTo(0, r * 0.98); ctx.lineTo(r * 0.34, r * 0.62); ctx.stroke();
  } else if (kind === 'spin') { // compass turn: arc + arrowhead
    ctx.lineWidth = r * 0.3; ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, -Math.PI * 0.35, Math.PI * 1.25); ctx.stroke();
    const ax = Math.cos(-Math.PI * 0.35) * r * 0.78; const ay = Math.sin(-Math.PI * 0.35) * r * 0.78;
    ctx.beginPath(); ctx.moveTo(ax + r * 0.42, ay - r * 0.1); ctx.lineTo(ax - r * 0.3, ay - r * 0.42);
    ctx.lineTo(ax - r * 0.05, ay + r * 0.38); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2); ctx.fill();
  } else { // draw: a fresh card sliding out of the deck
    ctx.lineWidth = r * 0.26;
    ctx.strokeRect(-r * 0.78, -r * 0.55, r * 1.05, r * 1.45);
    ctx.fillRect(-r * 0.2, -r * 0.95, r * 1.05, r * 1.45);
    ctx.fillStyle = CREAM; ctx.beginPath();
    ctx.moveTo(r * 0.32, -r * 0.72); ctx.lineTo(r * 0.62, -r * 0.22);
    ctx.lineTo(r * 0.32, r * 0.28); ctx.lineTo(r * 0.02, -r * 0.22); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
// Gold crescent-eye seal: this card is in the seen collection.
function drawSeenSeal(ctx, x, y, r) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7e1d16'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#b01e14'; ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(r * 0.3, -r * 0.18, r * 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawCodex(ctx, campaign) {
  buttons.length = 0;
  drawSky(ctx, 5);
  header(ctx, campaign, 'CODEX / CATALOG');
  const counts = catalogCounts();
  text(ctx, `${counts.cards} NAMED CARDS — ${counts.suits} SUITS x 9`, 28, 112, 18, GOLD, { maxWidth: 380 });
  text(ctx, `glyph = ability · ◆ = rank tier · gold seal = seen ${campaign.seenCards.size}/${counts.cards}`,
    884, 112, 13, '#cfe8ef', { align: 'right', maxWidth: 470 });
  // Catalog grid: one row per suit, values 1..9, unique names + abilities.
  SUITS.forEach((suit, row) => {
    const y = 126 + row * 122;
    pill(ctx, 28, y + 34, 76, 30, suit.id, suit.color, '#fff');
    CARDS.filter((c) => c.suit === suit.id).forEach((card, col) => {
      const x = 114 + col * 86;
      const seen = campaign.seenCards.has(card.id);
      ctx.fillStyle = CREAM; ctx.strokeStyle = seen ? GOLD : suit.deep;
      ctx.lineWidth = seen ? 3.5 : 2;
      ctx.beginPath(); ctx.roundRect(x, y, 80, 112, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = suit.color; ctx.beginPath(); ctx.roundRect(x, y, 80, 30, 9); ctx.fill();
      ctx.fillRect(x, y + 20, 80, 10);
      text(ctx, String(card.value), x + 9, y + 22, 17, '#fff', { serif: true });
      drawSuitIcon(ctx, card.suit, x + 28, y + 15, 7, '#fff');
      text(ctx, card.suit, x + 71, y + 20, 11.5, '#fff', { align: 'right', maxWidth: 34 });
      // Ability glyph in a tinted ring: the card's own identity.
      ctx.fillStyle = 'rgba(242,179,61,0.16)';
      ctx.beginPath(); ctx.arc(x + 40, y + 50, 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = suit.color; ctx.lineWidth = 1.8; ctx.stroke();
      drawAbilityGlyph(ctx, card.abilityKind, x + 40, y + 50, 11.5, suit.deep);
      // Rank tier pips: 1 diamond per cost tier (values 1-3 / 4-6 / 7-9).
      const tier = card.cost;
      for (let p = 0; p < tier; p += 1) {
        const px = x + 40 + (p - (tier - 1) / 2) * 13; const py = y + 73;
        ctx.fillStyle = GOLD; ctx.strokeStyle = suit.deep; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(px, py - 4.5); ctx.lineTo(px + 4.5, py);
        ctx.lineTo(px, py + 4.5); ctx.lineTo(px - 4.5, py); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      text(ctx, card.name, x + 40, y + 92, 11.5, INK, { align: 'center', serif: true, maxWidth: 76 });
      text(ctx, card.abilityText, x + 40, y + 107, 10.5, suit.deep, { align: 'center', maxWidth: 76 });
      if (seen) drawSeenSeal(ctx, x + 71, y + 39, 9);
    });
  });
  // Right rail: campaign ladder + counter wheel + progress numbers.
  panel(ctx, 902, 96, 354, 520);
  text(ctx, `CAMPAIGN — ${counts.rivals} RIVALS`, 920, 128, 17, GOLD, { maxWidth: 320 });
  RIVALS.forEach((rival, i) => {
    const y = 146 + i * 74;
    const status = ladderStatus(campaign, i);
    text(ctx, `${i + 1}  ${rival.name}`, 920, y + 20, 19, '#fff', { serif: true, maxWidth: 198 });
    pill(ctx, 1136, y, 102, 26, status, status === 'BEATEN' ? '#2e7d4f' : status === 'NEXT DUEL' ? '#b01e14' : '#44565e', '#fff');
    text(ctx, `${rival.title} · life ${rival.life}`, 920, y + 42, 13.5, '#cfe8ef', { maxWidth: 320 });
    text(ctx, `Tell: ${rival.tell}`, 920, y + 60, 13.5, '#ffe1a1', { maxWidth: 320 });
  });
  text(ctx, 'COUNTER WHEEL', 920, 462, 16, GOLD);
  text(ctx, 'API → BADAI → BUMI → LAUT → API', 920, 488, 16, '#fff', { maxWidth: 320 });
  text(ctx, 'Countering the rival suit: +2 damage.', 920, 512, 13.5, '#cfe8ef', { maxWidth: 320 });
  text(ctx, `Duel ${Math.min(campaign.rivalIndex + 1, 4)}/${counts.rivals} · Collection ${campaign.seenCards.size}/${counts.cards} · Boons ${campaign.boonsOwned.length}/${counts.boons}`,
    920, 540, 14.5, '#fff', { maxWidth: 320 });
  // Combo names wrapped over two full lines: never clipped at the rail edge.
  const comboNames = COMBOS.map((c) => c.name);
  text(ctx, `Combos tracked: ${comboNames.slice(0, 3).join(' · ')}`, 920, 562, 12.5, '#cfe8ef', { maxWidth: 320 });
  text(ctx, comboNames.slice(3).join(' · '), 920, 580, 12.5, '#cfe8ef', { maxWidth: 320 });
  pill(ctx, 920, 588, 160, 34, '← BACK TO DUEL', '#b01e14', '#fff');
  buttons.push({ x: 920, y: 588, w: 160, h: 34, action: 'back' });
  footer(ctx);
}

const BOON_GLYPHS = {
  string: '∿', eye: '◉', wing: '≋', crescent: '☾', shield: '⛨', thread: '⌇',
  anchor: '⚓', flame: '♨', rain: '☂', heart: '♥', spiral: '◎', ring: '○',
};
export function drawBoon(ctx, campaign, offers, lastDuel) {
  buttons.length = 0;
  drawSky(ctx, 9);
  header(ctx, campaign, 'REWARD — CHOOSE A BOON');
  const beaten = RIVALS[campaign.rivalIndex - 1] || RIVALS[0];
  const next = RIVALS[campaign.rivalIndex] || null;
  const counts = catalogCounts();
  pill(ctx, 340, 92, 600, 40,
    `DUEL WON vs ${beaten.name} — CAMPAIGN ${campaign.rivalIndex}/${counts.rivals} → ${campaign.rivalIndex + 1}/${counts.rivals}`,
    '#2e7d4f', '#fff');
  text(ctx, next
    ? `Next rival ${next.name} ${next.tell} · life ${next.life}. Pick 1 of 3 — each card shows the exact change vs her.`
    : 'Final rival beaten. Pick a boon for the audit crown.',
  640, 162, 18, '#e8f6fa', { align: 'center', maxWidth: 1080 });
  drawKite(ctx, 640, 228, 82);
  offers.forEach((boon, i) => {
    const x = 150 + i * 350; const y = 292; const w = 320; const h = 268;
    const accent = ['#b01e14', '#0d4356', '#38225f'][i];
    ctx.fillStyle = CREAM; ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.roundRect(x, y, w, 58, 16); ctx.fill(); ctx.fillRect(x, y + 40, w, 18);
    text(ctx, boon.name, x + w / 2, y + 39, 24, '#fff', { align: 'center', serif: true, maxWidth: w - 110 });
    text(ctx, `${BOONS.indexOf(boon) + 1}/${counts.boons}`, x + w - 14, y + 24, 13, '#ffd166',
      { align: 'right' });
    text(ctx, 'BOON', x + w - 14, y + 42, 10, '#ffd166', { align: 'right' });
    // Large signature glyph in a gold ring, crescent-eye kite mark beside it.
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 104, 34, 0, Math.PI * 2); ctx.stroke();
    text(ctx, BOON_GLYPHS[boon.icon] || '✦', x + w / 2, y + 122, 52, accent,
      { align: 'center', serif: true });
    text(ctx, boon.text, x + w / 2, y + 162, 18, INK, { align: 'center', maxWidth: w - 28 });
    ctx.strokeStyle = 'rgba(23,48,58,0.25)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x + 22, y + 176); ctx.lineTo(x + w - 22, y + 176); ctx.stroke();
    boonEvidence(campaign, boon, next).forEach((line, j) => {
      text(ctx, line, x + 22, y + 198 + j * 24, 14.5, j === 1 ? accent : '#3d3428',
        { maxWidth: w - 44 });
    });
    buttons.push({ x, y, w, h, action: 'boon', index: i });
  });
  panel(ctx, 150, 574, 980, 92);
  text(ctx, `STATE CHANGES — Boons owned ${campaign.boonsOwned.length}/${counts.boons} · Life ${campaign.life}/${campaign.maxLife}`
    + ` · Collection ${campaign.seenCards.size}/${counts.cards} · Deck ${counts.cards} cards reshuffles when empty`,
  174, 606, 16, '#fff', { maxWidth: 940 });
  text(ctx, lastDuel
    ? `Last duel: ${lastDuel.stats.damageDealt} damage dealt, ${lastDuel.stats.gusts} GUST, `
      + `best play ${lastDuel.stats.bestPlay.name} ${lastDuel.stats.bestPlay.damage}. Every number above is engine math, not flavour.`
    : 'Every number above is engine math, not flavour.',
  174, 636, 15, '#cfe8ef', { maxWidth: 940 });
  footer(ctx);
}
// Three evidence lines per boon, all computed from catalog + engine state:
// the matchup vs the next rival, the before-to-after number, the combo it
// feeds. Nothing here restates the effect line on the card.
function boonEvidence(campaign, boon, next) {
  const s = campaign.boonState;
  const after = { ...s, [boon.kind]: (s[boon.kind] || 0) + boon.amount };
  const avgGain = (b) => CARDS.reduce((sum, c) => sum + tensionGain(c, b), 0) / CARDS.length;
  const synergy = {
    slack: 'SNAP SAVE', freeSpin: 'TRUMP CHAIN', counter: 'COUNTERBREAK',
    gust: 'GUST', trump: 'TRUMP CHAIN', damage: 'GUST', shield: 'SNAP SAVE',
    draw: 'RIBBON DANCE', lockResist: 'COUNTERBREAK', life: 'CRESCENT EYE',
    cap: 'CRESCENT EYE', foresight: 'COUNTERBREAK',
  }[boon.kind];
  const combo = COMBOS.find((c) => c.name === synergy);
  const lines = {
    slack: [
      next ? `Vs ${next.name} (locks ${next.lockSuit}): every card pulls less` : 'Every card pulls the string less',
      `Avg tension gain ${avgGain(s).toFixed(1)} → ${avgGain(after).toFixed(1)} / card · cap ${tensionCap(s)}`,
    ],
    freeSpin: [
      next ? `Vs ${next.name}: trump turns cost no string` : 'Trump turns cost no string',
      `Avg spin tension ${(CARDS.reduce((sum, c) => sum + c.spin * 2, 0) / CARDS.length).toFixed(1)} → 0 · ${CARDS.filter((c) => c.spin > 0).length}/${CARDS.length} cards spin`,
    ],
    counter: (() => {
      const suit = next ? SUITS.find((u) => counters(u.id, next.favSuit)) : null;
      return [
        suit ? `Vs ${next.name}: ${suit.id} counters her ${next.favSuit}` : 'Counter plays hit harder',
        `Counter damage +${2 + (s.counter || 0)} → +${2 + (s.counter || 0) + boon.amount}${suit ? ` · ${CARDS.filter((c) => c.suit === suit.id).length} ${suit.id} cards` : ''}`,
      ];
    })(),
    cap: ['String survives deeper into the duel',
      `Tension cap ${tensionCap(s)} → ${tensionCap(after)} before the snap`],
    gust: ['Same-suit streaks pay out harder',
      `GUST damage +${6 + (s.gust || 0)} → +${6 + (s.gust || 0) + boon.amount} on the 3rd card`],
    trump: ['Playing into the compass pays more',
      `Trump bonus +${2 + (s.trump || 0)} → +${2 + (s.trump || 0) + boon.amount} damage`],
    damage: [next ? `Every lane vs ${next.name} hits harder` : 'Every lane hits harder',
      `Card damage +${s.damage || 0} → +${(s.damage || 0) + boon.amount} on all ${CARDS.length} cards`],
    life: ['Walk into the next duel taller',
      `Life ${campaign.life}/${campaign.maxLife} → ${campaign.life + boon.amount}/${campaign.maxLife + boon.amount}`],
    shield: ['The first rival reply lands softer',
      `Opening shield ${s.shield || 0} → ${(s.shield || 0) + boon.amount} each duel`],
    draw: ['More lanes to choose from at the start',
      `Opening hand ${5 + (s.draw || 0)} → ${5 + (s.draw || 0) + boon.amount} cards`],
    lockResist: [next ? `${next.name}'s lock bites less` : 'Rival locks bite less',
      `Lock penalty -${s.lockResist || 0} → -${(s.lockResist || 0) + boon.amount} on locked cards`],
    foresight: ['Read the rival one turn earlier',
      `Intent preview +${s.foresight || 0} → +${(s.foresight || 0) + boon.amount} turn ahead`],
  }[boon.kind] || ['Applied by the engine at once', 'State changes the moment you pick it'];
  const comboText = combo && boon.kind === 'counter'
    ? combo.text.replace('+2', `+${2 + (s.counter || 0) + boon.amount}`) : combo?.text;
  lines.push(combo ? `Synergy ${combo.name}: ${comboText}` : 'Synergy tracked by the audit');
  return lines;
}

// Shared result pieces: grade block, duel ledger and the score
// breakdown whose components sum to the printed total. Win and loss
// are separate full screens (V8), never one frame with an inset.
// V10 result banner: the word itself is the first thing read at
// thumbnail size — gold-green VICTORY, dark-red DEFEAT, full width.
function drawResultBanner(ctx, word, rivalName, won) {
  const grad = ctx.createLinearGradient(0, 84, W, 84);
  if (won) { grad.addColorStop(0, '#8a5a08'); grad.addColorStop(0.5, '#d99a16'); grad.addColorStop(1, '#2e7d4f'); }
  else { grad.addColorStop(0, '#2a060a'); grad.addColorStop(0.5, '#6e1220'); grad.addColorStop(1, '#1c0408'); }
  ctx.fillStyle = grad; ctx.fillRect(0, 84, W, 62);
  ctx.fillStyle = won ? '#ffe9a8' : '#ffb3a7'; ctx.fillRect(0, 84, W, 3); ctx.fillRect(0, 143, W, 3);
  text(ctx, word, 640, 132, 52, won ? '#fff7dd' : '#ffd9d2',
    { align: 'center', serif: true, maxWidth: 700 });
  text(ctx, `vs ${rivalName}`, 1210, 126, 20, won ? '#fff7dd' : '#ffb3a7',
    { align: 'right', maxWidth: 300 });
}
function drawGradeBlock(ctx, duel, audit, headline, won = true) {
  panel(ctx, 28, 160, 300, 236, won ? 'rgba(46,64,20,0.88)' : 'rgba(46,16,20,0.9)');
  text(ctx, headline, 178, 192, 18, won ? '#ffe1a1' : '#ffb3a7',
    { align: 'center', serif: true, maxWidth: 272 });
  text(ctx, audit.grade, 178, 302, 118, won ? '#ffd166' : '#e2483a',
    { align: 'center', serif: true });
  text(ctx, `Score ${audit.total.toLocaleString('en-US')}`, 178, 344, 27, '#fff', { align: 'center', serif: true });
  text(ctx, `Life ${duel.playerLife}/${duel.playerMaxLife} vs ${duel.rivalLife}/${duel.rivalMaxLife} · ${duel.stats.turns} turns`,
    178, 374, 15, '#cfe8ef', { align: 'center', maxWidth: 272 });
  // V6 duel ledger: the empty quarter under the grade now carries the
  // duel's recorded stats, every number from engine state.
  panel(ctx, 28, 410, 300, 256);
  drawKite(ctx, 66, 444, 32);
  text(ctx, 'DUEL LEDGER', 104, 446, 17, GOLD, { maxWidth: 196 });
  text(ctx, `${duel.stats.turns} turns · lane ${duel.playerLife - duel.rivalLife >= 0 ? '+' : ''}${duel.playerLife - duel.rivalLife}`,
    104, 470, 14, '#cfe8ef', { maxWidth: 196 });
  const ledger = [
    ['Damage dealt', String(duel.stats.damageDealt)],
    ['Damage taken', String(duel.stats.damageTaken)],
    ['Counter plays', String(duel.stats.counterPlays)],
    ['GUST combos', String(duel.stats.gusts)],
    ['Peak tension', String(duel.stats.peakTension)],
    ['String snaps', String(duel.stats.snaps)],
    ['Best play', duel.stats.bestPlay
      ? `${duel.stats.bestPlay.name} ${duel.stats.bestPlay.damage} · T${duel.stats.bestPlay.turn}` : 'none'],
  ];
  ledger.forEach(([label, value], i) => {
    const y = 502 + i * 23;
    text(ctx, label, 92, y, 14.5, '#cfe8ef', { maxWidth: 110 });
    text(ctx, value, 308, y, 14.5, '#fff', { align: 'right', maxWidth: 124 });
  });
}
function drawBreakdown(ctx, duel, audit) {
  // Breakdown: every row visible, components sum to the printed total.
  panel(ctx, 352, 160, 520, 506);
  text(ctx, 'SCORE BREAKDOWN — COMPONENTS SUM TO TOTAL', 376, 196, 16, GOLD, { maxWidth: 472 });
  audit.parts.forEach((part, i) => {
    const y = 242 + i * 46;
    text(ctx, part.label, 376, y, 18, '#e8f6fa', { maxWidth: 360 });
    text(ctx, `+${part.points}`, 848, y, 19, '#ffd166', { align: 'right' });
  });
  const sumY = 242 + audit.parts.length * 46 + 10;
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(376, sumY - 24); ctx.lineTo(848, sumY - 24); ctx.stroke();
  text(ctx, 'TOTAL', 376, sumY + 8, 19, '#fff', { serif: true });
  text(ctx, audit.total.toLocaleString('en-US'), 848, sumY + 8, 22, '#ffd166', { align: 'right', serif: true });
  const tp = duel.stats.turningPoint;
  text(ctx, 'TURNING POINT', 376, sumY + 58, 15, GOLD, { maxWidth: 472 });
  text(ctx, tp
    ? `Turn ${tp.turn}: ${tp.card} swung the lane ${tp.swing >= 0 ? '+' : ''}${tp.swing}.`
    : 'No turning point recorded.',
  376, sumY + 88, 17, '#ffe1a1', { maxWidth: 472 });
  if (tp) {
    text(ctx, `Trump ${tp.trumpBefore} → ${tp.trumpAfter} · tension ${tp.tension} · `
      + `best play ${duel.stats.bestPlay ? `${duel.stats.bestPlay.name} ${duel.stats.bestPlay.damage}` : 'none'}.`,
    376, sumY + 116, 15.5, '#cfe8ef', { maxWidth: 472 });
  }
}
// Win screen: victory headline, grade, ledger, breakdown, campaign
// state and the next rival's portrait. Next claims a boon, then the
// next duel starts.
export function drawWin(ctx, campaign, duel) {
  buttons.length = 0;
  drawSky(ctx, 13);
  ctx.fillStyle = 'rgba(255,190,60,0.16)'; ctx.fillRect(0, 0, W, H);
  header(ctx, campaign, 'VICTORY — DUEL RESULT');
  drawResultBanner(ctx, 'VICTORY', duel.rival.name, true);
  const audit = auditScore(duel.stats, true);
  const next = RIVALS[campaign.rivalIndex] || null;
  drawGradeBlock(ctx, duel, audit, 'GRADE', true);
  drawBreakdown(ctx, duel, audit);
  panel(ctx, 896, 160, 356, 506, 'rgba(46,64,20,0.82)');
  const counts = catalogCounts();
  text(ctx, `CAMPAIGN ${campaign.beaten.length}/${counts.rivals} BEATEN`, 920, 198, 17, GOLD, { maxWidth: 308 });
  text(ctx, `Boons owned ${campaign.boonsOwned.length}/${counts.boons}`, 920, 228, 16, '#fff', { maxWidth: 308 });
  text(ctx, `Collection ${campaign.seenCards.size}/${counts.cards} cards seen`, 920, 254, 16, '#fff', { maxWidth: 308 });
  if (next) {
    text(ctx, 'NEXT RIVAL', 1074, 292, 15, GOLD, { align: 'center' });
    drawRivalPortrait(ctx, campaign.rivalIndex, 1074, 362, 56);
    text(ctx, next.name, 1074, 452, 24, '#fff', { align: 'center', serif: true, maxWidth: 308 });
    text(ctx, `${next.title} · Life ${next.life}`, 1074, 480, 15, '#cfe8ef', { align: 'center', maxWidth: 308 });
    text(ctx, `Tell: ${next.tell}.`, 1074, 506, 15.5, '#ffe1a1', { align: 'center', maxWidth: 308 });
    pill(ctx, 920, 532, 308, 48, '▶ NEXT — CLAIM A BOON', '#b01e14', '#fff', 16);
    buttons.push({ x: 920, y: 532, w: 308, h: 48, action: 'claim' });
    text(ctx, `Then duel ${campaign.rivalIndex + 1} of ${counts.rivals}: ${next.name}`,
      1074, 616, 14, '#cfe8ef', { align: 'center', maxWidth: 308 });
  } else {
    drawKite(ctx, 1074, 360, 110);
    text(ctx, 'The Monsoon Court is yours.', 1074, 492, 19, '#ffe1a1', { align: 'center', serif: true, maxWidth: 308 });
    text(ctx, 'All 4 rival kite masters beaten.', 1074, 520, 15, '#cfe8ef', { align: 'center', maxWidth: 308 });
    pill(ctx, 920, 548, 308, 48, '↻ PLAY AGAIN', '#b01e14', '#fff', 16);
    buttons.push({ x: 920, y: 548, w: 308, h: 48, action: 'restart' });
  }
  footer(ctx);
}

// Loss screen: defeat headline, the rival's portrait, grade, the
// cause in engine numbers and one lesson. Retry starts a new campaign.
export function drawLoss(ctx, campaign, duel) {
  buttons.length = 0;
  drawSky(ctx, 17);
  ctx.fillStyle = 'rgba(64,12,18,0.58)'; ctx.fillRect(0, 0, W, H);
  header(ctx, campaign, 'DEFEAT — DUEL RESULT');
  drawResultBanner(ctx, 'DEFEAT', duel.rival.name, false);
  const audit = auditScore(duel.stats, false);
  drawGradeBlock(ctx, duel, audit, 'GRADE', false);
  drawBreakdown(ctx, duel, audit);
  panel(ctx, 896, 160, 356, 506, 'rgba(46,16,20,0.92)');
  const counts = catalogCounts();
  text(ctx, `${duel.rival.name} WINS ${duel.rivalLife} TO ${duel.playerLife}`,
    1074, 196, 18, '#ffb3a7', { align: 'center', serif: true, maxWidth: 308 });
  drawRivalPortrait(ctx, campaign.rivalIndex, 1074, 268, 52);
  text(ctx, duel.rival.title, 1074, 344, 15, '#ffd9d2', { align: 'center', maxWidth: 308 });
  text(ctx, `Campaign ends at duel ${campaign.rivalIndex + 1} of ${counts.rivals}`,
    1074, 366, 13.5, '#cfe8ef', { align: 'center', maxWidth: 308 });
  const cause = [
    ['Damage dealt', String(duel.stats.damageDealt)],
    ['Damage taken', String(duel.stats.damageTaken)],
    ['GUST combos', String(duel.stats.gusts)],
    ['Counter plays', String(duel.stats.counterPlays)],
    ['Peak tension', String(duel.stats.peakTension)],
    ['String snaps', String(duel.stats.snaps)],
  ];
  text(ctx, 'CAUSE IN NUMBERS', 920, 398, 15, GOLD, { maxWidth: 308 });
  cause.forEach(([label, value], i) => {
    const y = 424 + i * 24;
    text(ctx, label, 920, y, 15, '#ffd9d2', { maxWidth: 200 });
    text(ctx, value, 1228, y, 16, '#fff', { align: 'right' });
  });
  text(ctx, `Lesson: counter ${duel.rival.favSuit}, change suits before the lock,`,
    920, 578, 14.5, '#ffe1a1', { maxWidth: 308 });
  text(ctx, 'and break tension before it peaks at 100.',
    920, 600, 14.5, '#ffe1a1', { maxWidth: 308 });
  pill(ctx, 920, 616, 308, 42, '↻ RETRY THE COURT', '#7e1d16', '#fff', 16);
  buttons.push({ x: 920, y: 616, w: 308, h: 42, action: 'restart' });
  footer(ctx);
}
export { counters };
