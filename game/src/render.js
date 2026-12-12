// Canvas art for DAWNSPIRE: a bright dawn sky, big readable cards, chunky
// vector heroes and monsters, giant intent bubbles and a spire-map rail.
// Everything is drawn code — no images, no fonts, no network. Screens are
// drawn for the 1280x720 logical stage and must read at thumbnail size:
// few elements, huge type, high contrast, nothing important under 15px.

import { VIEW, NODE_INFO, RARITY_COLOR, relicById } from './config.js';
import { cardDef, cardFx, cardName, cardText } from './state.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';
const INK = '#1e293b';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function text(ctx, str, x, y, size, color = INK, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
function wrap(ctx, str, x, y, maxW, size, color, lineH = size * 1.25) {
  ctx.font = `700 ${size}px ${FONT}`;
  const words = str.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > maxW && line) {
      text(ctx, line, x, yy, size, color); line = word; yy += lineH;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) text(ctx, line, x, yy, size, color);
  return yy;
}

// ---------- backdrop ----------
export function drawBackdrop(ctx, t, dark = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, dark ? '#312e5f' : '#7dd3fc');
  g.addColorStop(0.45, dark ? '#7c4a7e' : '#bae6fd');
  g.addColorStop(0.75, dark ? '#c96f4a' : '#fde68a');
  g.addColorStop(1, dark ? '#7c2d12' : '#fdba74');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // the rising sun
  const sx = 1050, sy = 150;
  const sun = ctx.createRadialGradient(sx, sy, 10, sx, sy, 190);
  sun.addColorStop(0, 'rgba(255,244,190,0.95)');
  sun.addColorStop(0.35, 'rgba(253,224,71,0.55)');
  sun.addColorStop(1, 'rgba(253,224,71,0)');
  ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(sx, sy, 190, 0, 7); ctx.fill();
  ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(sx, sy, 58, 0, 7); ctx.fill();
  ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(sx, sy, 48, 0, 7); ctx.fill();
  // clouds drifting
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + t * (6 + i * 2)) % 1450) - 90;
    const cy = 62 + (i % 3) * 52;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-36, 8, 24], [8, -14, 24]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, 7); ctx.fill();
    }
  }
  // distant spire silhouette, left
  ctx.fillStyle = 'rgba(76,58,120,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 560); ctx.lineTo(70, 300); ctx.lineTo(105, 180); ctx.lineTo(140, 300); ctx.lineTo(215, 560);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,236,170,0.9)';
  for (let i = 0; i < 7; i++) ctx.fillRect(98, 230 + i * 44, 12, 16);
  // rolling hills + the fighting platform
  ctx.fillStyle = dark ? '#4a3566' : '#86c98a';
  ctx.beginPath(); ctx.ellipse(240, 760, 560, 190, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = dark ? '#5b4076' : '#a7dba8';
  ctx.beginPath(); ctx.ellipse(1060, 780, 620, 210, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e7c48f';
  ctx.beginPath(); ctx.ellipse(620, 512, 560, 62, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f4dcb2';
  ctx.beginPath(); ctx.ellipse(620, 502, 560, 58, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(146,100,50,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.ellipse(620, 502, 90 + i * 58, 10 + i * 6, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  }
}

// ---------- characters ----------
export function drawHero(ctx, x, groundY, s, t, hurt = 0) {
  const bob = Math.sin(t * 2.4) * 4 * s;
  ctx.save(); ctx.translate(x, groundY + bob); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 6 - bob / s, 52, 11, 0, 0, 7); ctx.fill();
  // cape
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.moveTo(-18, -128); ctx.quadraticCurveTo(-78, -70, -62, -4);
  ctx.quadraticCurveTo(-30, -22, -14, -6); ctx.closePath(); ctx.fill();
  // legs + boots
  ctx.fillStyle = '#334155';
  rr(ctx, -26, -52, 20, 46, 8); ctx.fill(); rr(ctx, 8, -52, 20, 46, 8); ctx.fill();
  ctx.fillStyle = '#78350f';
  rr(ctx, -30, -12, 28, 12, 5); ctx.fill(); rr(ctx, 6, -12, 28, 12, 5); ctx.fill();
  // tunic + belt
  ctx.fillStyle = hurt > 0.4 ? '#fca5a5' : '#0ea5e9';
  rr(ctx, -34, -132, 68, 88, 18); ctx.fill();
  ctx.fillStyle = '#facc15'; rr(ctx, -34, -66, 68, 13, 5); ctx.fill();
  ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(0, -104, 15, 0, 7); ctx.fill();
  text(ctx, '☀', 0, -103, 22, '#d97706');
  // shield arm (left)
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath(); ctx.moveTo(-58, -128); ctx.lineTo(-22, -128); ctx.lineTo(-26, -66);
  ctx.quadraticCurveTo(-40, -48, -54, -66); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#92400e'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, '☀', -40, -98, 26, '#92400e');
  // sword arm (right), raised
  ctx.strokeStyle = '#f2c79b'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(30, -118); ctx.lineTo(66, -152); ctx.stroke();
  ctx.save(); ctx.translate(66, -152); ctx.rotate(-0.5 + Math.sin(t * 2.4) * 0.06);
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(0, -86); ctx.lineTo(6, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f59e0b'; rr(ctx, -16, 0, 32, 8, 3); ctx.fill();
  ctx.fillStyle = '#78350f'; rr(ctx, -4, 8, 8, 20, 3); ctx.fill();
  ctx.restore();
  // head + helm plume
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(0, -158, 27, 0, 7); ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath(); ctx.arc(0, -164, 29, Math.PI, 0); ctx.fill();
  rr(ctx, -29, -166, 58, 9, 4); ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.moveTo(-4, -192); ctx.quadraticCurveTo(34, -206, 44, -182);
  ctx.quadraticCurveTo(20, -186, 2, -178); ctx.closePath(); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(-9, -156, 3.4, 0, 7); ctx.arc(10, -156, 3.4, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1, -146, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
}

export function drawEnemy(ctx, enemy, x, groundY, s, t) {
  const { def } = enemy;
  const bob = Math.sin(t * 2 + x * 0.01) * 5 * s;
  const flash = enemy.flash > 0.35;
  const body = flash ? '#ffffff' : def.body, accent = def.accent;
  ctx.save(); ctx.translate(x, groundY + bob); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 6 - bob / s, 58, 12, 0, 0, 7); ctx.fill();
  const eyes = (ex, ey, gap = 17, r = 5) => {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex - gap, ey, r + 4, 0, 7); ctx.arc(ex + gap, ey, r + 4, 0, 7); ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(ex - gap - 2, ey + 1, r, 0, 7); ctx.arc(ex + gap - 2, ey + 1, r, 0, 7); ctx.fill();
  };
  const mouth = (mx, my, w = 16, angry = true) => {
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    if (angry) { ctx.moveTo(mx - w, my + 5); ctx.lineTo(mx, my - 3); ctx.lineTo(mx + w, my + 5); }
    else ctx.arc(mx, my - 4, w * 0.7, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    for (const dx of [-w * 0.55, w * 0.55]) {
      ctx.beginPath(); ctx.moveTo(mx + dx - 4, my + 2); ctx.lineTo(mx + dx + 4, my + 2); ctx.lineTo(mx + dx, my + 12); ctx.closePath(); ctx.fill();
    }
  };
  switch (def.shape) {
    case 'bat': case 'moth': {
      const flap = Math.sin(t * 9 + x) * 0.35;
      ctx.fillStyle = accent;
      for (const dir of [-1, 1]) {
        ctx.save(); ctx.scale(dir, 1); ctx.rotate(-flap);
        ctx.beginPath(); ctx.moveTo(10, -110);
        ctx.quadraticCurveTo(95, -165, 108, -95);
        ctx.quadraticCurveTo(80, -112, 66, -82);
        ctx.quadraticCurveTo(45, -100, 28, -76);
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -92, 40, 52, 0, 0, 7); ctx.fill();
      ctx.fillStyle = accent;
      for (const dir of [-1, 1]) { ctx.beginPath(); ctx.moveTo(dir * 22, -138); ctx.lineTo(dir * 34, -172); ctx.lineTo(dir * 6, -146); ctx.closePath(); ctx.fill(); }
      eyes(0, -112, 15, 5); mouth(0, -86, 13);
      break;
    }
    case 'crab': {
      ctx.strokeStyle = accent; ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (const dir of [-1, 1]) for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(dir * 42, -38 + i * 4); ctx.lineTo(dir * (76 + i * 6), -8); ctx.stroke();
      }
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -66, 64, 46, 0, 0, 7); ctx.fill();
      for (const dir of [-1, 1]) {
        ctx.fillStyle = body; ctx.beginPath(); ctx.arc(dir * 78, -104, 27, 0, 7); ctx.fill();
        ctx.fillStyle = accent; ctx.beginPath(); ctx.moveTo(dir * 78, -104); ctx.lineTo(dir * 104, -126); ctx.lineTo(dir * 96, -92); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = accent; ctx.lineWidth = 6;
      for (const dir of [-1, 1]) { ctx.beginPath(); ctx.moveTo(dir * 16, -104); ctx.lineTo(dir * 20, -132); ctx.stroke(); }
      eyes(0, -140, 20, 6); mouth(0, -66, 15);
      break;
    }
    case 'knight': case 'sentinel': {
      ctx.fillStyle = accent; rr(ctx, -30, -54, 22, 48, 8); ctx.fill(); rr(ctx, 9, -54, 22, 48, 8); ctx.fill();
      ctx.fillStyle = body; rr(ctx, -42, -140, 84, 96, 16); ctx.fill();
      ctx.fillStyle = accent; rr(ctx, -42, -72, 84, 12, 5); ctx.fill();
      text(ctx, def.shape === 'sentinel' ? '☀' : '♞', 0, -106, 40, accent);
      ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0, -168, 32, 0, 7); ctx.fill();
      ctx.fillStyle = INK; rr(ctx, -22, -176, 44, 10, 5); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(-11, -171, 3.6, 0, 7); ctx.arc(11, -171, 3.6, 0, 7); ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.moveTo(0, -200); ctx.quadraticCurveTo(40, -214, 48, -188);
      ctx.quadraticCurveTo(22, -194, 2, -186); ctx.closePath(); ctx.fill();
      // big axe
      ctx.save(); ctx.translate(-56, -120); ctx.rotate(0.35);
      ctx.fillStyle = '#78350f'; rr(ctx, -4, -70, 8, 130, 3); ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.moveTo(0, -74); ctx.quadraticCurveTo(-52, -58, -46, -6); ctx.quadraticCurveTo(-24, -30, 0, -26); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(56, -96, 30, 0, 7); ctx.fill();
      text(ctx, '✦', 56, -95, 30, '#fef9c3');
      break;
    }
    case 'golem': {
      ctx.fillStyle = accent; rr(ctx, -38, -46, 30, 42, 8); ctx.fill(); rr(ctx, 10, -46, 30, 42, 8); ctx.fill();
      ctx.fillStyle = body; rr(ctx, -58, -152, 116, 112, 22); ctx.fill();
      ctx.fillStyle = accent;
      rr(ctx, -96, -146, 34, 96, 15); ctx.fill(); rr(ctx, 62, -146, 34, 96, 15); ctx.fill();
      ctx.beginPath(); ctx.arc(-79, -42, 24, 0, 7); ctx.arc(79, -42, 24, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      rr(ctx, -40, -128, 34, 26, 8); ctx.fill(); rr(ctx, 12, -92, 38, 28, 8); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(0, -104, 13, 0, 7); ctx.fill();
      eyes(0, -136, 19, 5); mouth(0, -112, 17);
      ctx.fillStyle = '#4ade80';
      for (const dx of [-34, 0, 34]) { ctx.beginPath(); ctx.ellipse(dx, -158, 15, 9, 0.4, 0, 7); ctx.fill(); }
      break;
    }
    case 'wraith': {
      ctx.fillStyle = body; ctx.globalAlpha = 0.92;
      ctx.beginPath(); ctx.moveTo(-44, -8);
      ctx.quadraticCurveTo(-52, -120, 0, -168);
      ctx.quadraticCurveTo(52, -120, 44, -8);
      for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(33 - i * 22, -26, 22 - i * 22, -8);
      ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.ellipse(0, -118, 30, 34, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#a5f3fc';
      ctx.beginPath(); ctx.arc(-12, -124, 6, 0, 7); ctx.arc(12, -124, 6, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -96, 8, 12, 0, 0, 7); ctx.fill();
      break;
    }
    case 'boar': {
      ctx.fillStyle = accent;
      rr(ctx, -44, -40, 18, 36, 7); ctx.fill(); rr(ctx, 26, -40, 18, 36, 7); ctx.fill();
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(4, -82, 72, 52, 0, 0, 7); ctx.fill();
      ctx.fillStyle = accent;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); const bx = -46 + i * 19;
        ctx.moveTo(bx, -122); ctx.lineTo(bx + 9, -152 - (i % 2) * 8); ctx.lineTo(bx + 18, -120); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#fda4af'; ctx.beginPath(); ctx.ellipse(-62, -76, 20, 16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-68, -76, 3.4, 0, 7); ctx.arc(-56, -76, 3.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff';
      for (const dir of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(-52, -58); ctx.lineTo(-52 + dir * 4, -84); ctx.lineTo(-40, -60); ctx.closePath(); ctx.fill();
      }
      eyes(-34, -104, 15, 5);
      break;
    }
    case 'cultist': case 'imp': {
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.moveTo(-46, -4); ctx.quadraticCurveTo(-40, -118, 0, -150);
      ctx.quadraticCurveTo(40, -118, 46, -4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = accent; rr(ctx, -46, -16, 92, 13, 6); ctx.fill();
      ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(0, -132, 26, 0, 7); ctx.fill();
      if (def.shape === 'imp') {
        ctx.fillStyle = accent;
        for (const dir of [-1, 1]) { ctx.beginPath(); ctx.moveTo(dir * 18, -152); ctx.lineTo(dir * 40, -188); ctx.lineTo(dir * 34, -146); ctx.closePath(); ctx.fill(); }
        text(ctx, '🔥', 52, -84, 40);
      } else {
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.moveTo(-30, -140); ctx.lineTo(0, -206); ctx.lineTo(30, -140); ctx.closePath(); ctx.fill();
        text(ctx, '☾', 0, -160, 30, '#fef9c3');
      }
      eyes(0, -136, 11, 4); mouth(0, -116, 11);
      break;
    }
    case 'hydra': {
      ctx.strokeStyle = body; ctx.lineWidth = 26; ctx.lineCap = 'round';
      for (const [dx, dy] of [[-52, -150], [0, -182], [52, -150]]) {
        ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(dx * 0.7, -100, dx, dy + 24); ctx.stroke();
      }
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -42, 62, 44, 0, 0, 7); ctx.fill();
      for (const [dx, dy] of [[-52, -156], [0, -188], [52, -156]]) {
        ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(dx, dy, 30, 24, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#f9a8d4';
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          ctx.beginPath(); ctx.ellipse(dx + Math.cos(a) * 24, dy - 14 + Math.sin(a) * 8, 11, 6, a, 0, 7); ctx.fill();
        }
        eyes(dx, dy - 2, 11, 4);
      }
      break;
    }
    case 'boss': {
      const pulse = 1 + Math.sin(t * 2.2) * 0.03;
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#facc15';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + t * 0.25;
        ctx.save(); ctx.translate(0, -128); ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(-13, -78); ctx.lineTo(0, -128); ctx.lineTo(13, -78); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      const g = ctx.createRadialGradient(-24, -160, 12, 0, -128, 92);
      g.addColorStop(0, flash ? '#fff' : '#fdba74'); g.addColorStop(1, body);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -128, 84, 0, 7); ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.ellipse(0, -118, 40, 46, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(-17, -134, 8, 0, 7); ctx.arc(17, -134, 8, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-24, -94); ctx.lineTo(0, -104); ctx.lineTo(24, -94); ctx.stroke();
      break;
    }
    default: { // blob
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-58, -4);
      ctx.quadraticCurveTo(-66, -96, 0, -128);
      ctx.quadraticCurveTo(66, -96, 58, -4);
      ctx.quadraticCurveTo(0, 10, -58, -4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(-24, -96, 20, 13, -0.6, 0, 7); ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.ellipse(0, -126, 12, 8, 0, 0, 7); ctx.fill();
      eyes(0, -82, 19, 6); mouth(0, -50, 16, false);
    }
  }
  ctx.restore();
}

// ---------- cards ----------
export function drawCard(ctx, x, y, w, h, card, opts = {}) {
  const def = cardDef(card);
  const u = w / 150; // scale unit
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (opts.rot) ctx.rotate(opts.rot);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(30,27,75,0.4)'; ctx.shadowBlur = opts.hover ? 22 : 10; ctx.shadowOffsetY = 6;
  ctx.fillStyle = opts.sold ? '#cbd5e1' : '#fffbeb';
  rr(ctx, 0, 0, w, h, 14 * u); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.hover ? '#f59e0b' : RARITY_COLOR[def.rarity];
  ctx.lineWidth = opts.hover ? 5 : 3.5;
  rr(ctx, 0, 0, w, h, 14 * u); ctx.stroke();
  // header band
  ctx.save(); rr(ctx, 0, 0, w, h, 14 * u); ctx.clip();
  ctx.fillStyle = def.hue; ctx.fillRect(0, 0, w, 40 * u);
  const art = ctx.createLinearGradient(0, 40 * u, 0, 118 * u);
  art.addColorStop(0, '#fef3c7'); art.addColorStop(1, '#fde68a');
  ctx.fillStyle = art; ctx.fillRect(0, 40 * u, w, 78 * u);
  ctx.restore();
  // cost gem
  ctx.fillStyle = opts.disabled ? '#94a3b8' : '#2563eb';
  ctx.beginPath(); ctx.arc(21 * u, 21 * u, 17 * u, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, String(def.cost), 21 * u, 22 * u, 24 * u, '#fff');
  const nm = cardName(card);
  text(ctx, nm, w / 2 + 14 * u, 21 * u, (nm.length > 14 ? 14.5 : nm.length > 11 ? 16.5 : 19) * u, '#fff');
  // art icon, big
  text(ctx, def.icon, w / 2, 80 * u, 56 * u);
  text(ctx, def.type.toUpperCase() + (card.up ? ' ✦' : ''), w / 2, 128 * u, 13.5 * u, '#b45309');
  wrap(ctx, cardText(card), w / 2, 150 * u, w - 20 * u, 15.5 * u, INK, 19 * u);
  if (opts.price !== undefined) {
    ctx.fillStyle = opts.sold ? '#64748b' : '#f59e0b';
    rr(ctx, w / 2 - 42 * u, h - 34 * u, 84 * u, 27 * u, 13 * u); ctx.fill();
    text(ctx, opts.sold ? 'SOLD' : `🪙 ${opts.price}`, w / 2, h - 20 * u, 17 * u, '#fff');
  }
  if (opts.sold) { ctx.fillStyle = 'rgba(100,116,139,0.45)'; rr(ctx, 0, 0, w, h, 14 * u); ctx.fill(); }
  ctx.restore();
}

// ---------- shared UI ----------
function button(ctx, ui, x, y, w, h, label, action, data = null, opts = {}) {
  const hover = ui.hover.x >= x && ui.hover.x <= x + w && ui.hover.y >= y && ui.hover.y <= y + h;
  ctx.save();
  ctx.shadowColor = 'rgba(30,27,75,0.35)'; ctx.shadowBlur = hover ? 16 : 8; ctx.shadowOffsetY = 4;
  ctx.fillStyle = opts.disabled ? '#94a3b8' : hover ? (opts.hoverColor ?? '#f97316') : (opts.color ?? '#ea580c');
  rr(ctx, x, y, w, h, h / 2.6); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, h / 2.6); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size ?? 24, '#fff');
  ctx.restore();
  if (!opts.disabled) ui.buttons.push({ x, y, w, h, action, data });
  return hover;
}

function hpBar(ctx, x, y, w, hp, maxHp, label) {
  ctx.fillStyle = 'rgba(30,41,59,0.75)'; rr(ctx, x - 3, y - 3, w + 6, 30, 15); ctx.fill();
  ctx.fillStyle = '#7f1d1d'; rr(ctx, x, y, w, 24, 12); ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  ctx.fillStyle = frac > 0.35 ? '#22c55e' : '#ef4444';
  if (frac > 0) { rr(ctx, x, y, Math.max(24, w * frac), 24, 12); ctx.fill(); }
  text(ctx, label ?? `❤ ${hp} / ${maxHp}`, x + w / 2, y + 13, 17, '#fff');
}

function statusChips(ctx, x, y, chips, maxX = 9999) {
  ctx.font = `800 16px ${FONT}`;
  const total = chips.reduce((sum, [label]) => sum + ctx.measureText(label).width + 30, -8);
  let cx = x === 'center' ? 640 - total / 2 : x;
  for (const [label, color] of chips) {
    ctx.font = `800 16px ${FONT}`;
    const w = ctx.measureText(label).width + 22;
    if (cx + w > maxX && cx > x) { cx = x; y += 34; }
    ctx.fillStyle = color; rr(ctx, cx, y, w, 28, 14); ctx.fill();
    text(ctx, label, cx + w / 2, y + 15, 16, '#fff');
    cx += w + 8;
  }
}

function topBar(ctx, run, ui) {
  ctx.fillStyle = 'rgba(15,42,67,0.88)'; ctx.fillRect(0, 0, VIEW.w, 56);
  text(ctx, '☀ DAWNSPIRE', 18, 29, 27, '#fde047', 'left');
  hpBar(ctx, 252, 15, 210, run.hp, run.maxHp);
  text(ctx, `🪙 ${run.gold}`, 500, 29, 23, '#fde047', 'left');
  text(ctx, run.floor ? `Floor ${run.floor} / 15` : 'The climb awaits', 610, 29, 21, '#e0f2fe', 'left');
  // relics
  let rx = 800;
  for (const id of run.relics.slice(0, 8)) {
    const r = relicById(id);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.arc(rx, 28, 19, 0, 7); ctx.fill();
    text(ctx, r.icon, rx, 29, 21);
    rx += 44;
  }
  button(ctx, ui, 1156, 9, 112, 38, `🂠 Deck ${run.deck.length}`, 'deck', null, { size: 17, color: '#0369a1', hoverColor: '#0284c7' });
}

function mapRail(ctx, run, t) {
  // Slim spire map on the right edge of combat: the road to the boss,
  // visible in every fight so the cover shows map + combat together.
  const x = 1196, top = 84, bottom = 648;
  ctx.fillStyle = 'rgba(15,42,67,0.72)'; rr(ctx, x - 42, top - 26, 84, bottom - top + 52, 16); ctx.fill();
  text(ctx, 'SPIRE', x, top - 12, 15, '#bae6fd');
  if (!run.map) return;
  const pos = (node) => ({
    x: x + (node.col - 2) * 15,
    y: bottom - ((node.floor - 1) / 14) * (bottom - top - 8),
  });
  ctx.strokeStyle = 'rgba(186,230,253,0.4)'; ctx.lineWidth = 2;
  for (const row of run.map) for (const node of row) for (const nxt of node.next) {
    const a = pos(node), b = pos(nxt);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  for (const row of run.map) for (const node of row) {
    const p = pos(node), info = NODE_INFO[node.type];
    const isCurrent = run.node === node;
    ctx.fillStyle = node.visited ? '#facc15' : info.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, isCurrent ? 11 + Math.sin(t * 5) * 2 : 8, 0, 7); ctx.fill();
    if (isCurrent) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); }
    if (node.type === 'boss') text(ctx, '☀', p.x, p.y + 1, 15, '#7c2d12');
  }
}

// ---------- screens ----------
function drawMenu(ctx, run, ui, t) {
  drawBackdrop(ctx, t);
  ctx.font = `900 92px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 14; ctx.lineJoin = 'round';
  ctx.strokeText('☀ DAWNSPIRE', 640, 108);
  ctx.fillStyle = '#fff7ed'; ctx.fillText('☀ DAWNSPIRE', 640, 108);
  text(ctx, 'Climb 15 floors. Draft a card every floor. Slay the Hollow Sun.', 640, 166, 27, '#7c2d12');
  drawHero(ctx, 330, 520, 1.25, t);
  const demo = (id, shape, body, accent) => ({ def: { id, shape, body, accent }, hp: 1, flash: 0 });
  drawEnemy(ctx, demo('a', 'blob', '#4ade80', '#166534'), 660, 520, 1.05, t);
  drawEnemy(ctx, demo('b', 'moth', '#f9a8d4', '#9d174d'), 850, 500, 1.0, t);
  drawEnemy(ctx, demo('c', 'boss', '#f97316', '#7c2d12'), 1050, 530, 0.95, t);
  const fan = ['sunfall', 'twin', 'brace', 'dawnchorus', 'nova'];
  fan.forEach((id, i) => {
    drawCard(ctx, 430 + i * 92, 516, 128, 172, { id, up: i === 4 }, { rot: (i - 2) * 0.07 });
  });
  button(ctx, ui, 90, 548, 300, 72, '▶  START THE CLIMB', 'start', null, { size: 27 });
  text(ctx, `Seed “${run.seed}” · same seed, same spire`, 240, 648, 18, '#7c2d12');
  text(ctx, 'Click cards to play · 1–9 keys · Space = End Turn · D = deck · H = help · M = mute', 640, 700, 18, 'rgba(124,45,18,0.85)');
  if (run.ascension > 0) text(ctx, `☀ Ascension ${run.ascension} — the spire remembers you`, 640, 202, 20, '#b91c1c');
}

function drawMap(ctx, run, ui, t) {
  drawBackdrop(ctx, t);
  topBar(ctx, run, ui);
  ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 9; ctx.lineJoin = 'round';
  ctx.strokeText('🗺  CHOOSE YOUR ROOM', 540, 92);
  ctx.fillStyle = '#fff7ed'; ctx.fillText('🗺  CHOOSE YOUR ROOM', 540, 92);
  const pos = (node) => ({ x: 540 + (node.col - 2) * 156, y: 638 - (node.floor - 1) * 34.5 });
  ctx.lineWidth = 4;
  for (const row of run.map) for (const node of row) for (const nxt of node.next) {
    const a = pos(node), b = pos(nxt);
    ctx.strokeStyle = node.visited ? '#f59e0b' : 'rgba(255,255,255,0.65)';
    ctx.setLineDash(node.visited ? [] : [7, 7]);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ctx.setLineDash([]);
  const reachable = run.reachable();
  for (const row of run.map) for (const node of row) {
    const p = pos(node), info = NODE_INFO[node.type];
    const canGo = reachable.includes(node);
    const r = node.type === 'boss' ? 34 : canGo ? 27 + Math.sin(t * 5) * 2.5 : 23;
    ctx.save();
    ctx.shadowColor = canGo ? 'rgba(245,158,11,0.9)' : 'rgba(30,27,75,0.35)';
    ctx.shadowBlur = canGo ? 24 : 7; ctx.shadowOffsetY = 3;
    ctx.fillStyle = node.visited ? '#facc15' : info.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = canGo ? '#fff' : 'rgba(255,255,255,0.75)';
    ctx.lineWidth = canGo ? 4 : 2.5; ctx.stroke();
    text(ctx, node.visited ? '✓' : info.icon, p.x, p.y + 1, node.type === 'boss' ? 34 : 25, node.visited ? '#713f12' : '#fff');
    ctx.restore();
    if (canGo) ui.buttons.push({ x: p.x - r, y: p.y - r, w: r * 2, h: r * 2, action: 'node', data: node, circle: true });
    if (node.col === Math.min(...row.map((n) => n.col))) {
      text(ctx, `${node.floor}`, 168, p.y, 16, 'rgba(124,45,18,0.85)');
    }
  }
  // legend
  ctx.fillStyle = 'rgba(255,251,235,0.92)'; rr(ctx, 1018, 150, 232, 300, 16); ctx.fill();
  text(ctx, 'ROOMS', 1134, 178, 21, INK);
  Object.values(NODE_INFO).forEach((info, i) => {
    ctx.fillStyle = info.color; ctx.beginPath(); ctx.arc(1052, 216 + i * 34, 14, 0, 7); ctx.fill();
    text(ctx, info.icon, 1052, 217 + i * 34, 16, '#fff');
    text(ctx, info.label, 1080, 217 + i * 34, 19, INK, 'left');
  });
  if (run.message) {
    ctx.fillStyle = 'rgba(15,42,67,0.88)'; rr(ctx, 180, 674, 720, 40, 20); ctx.fill();
    text(ctx, run.message, 540, 695, 19, '#fef9c3');
  }
  drawHero(ctx, 1085, 690, 0.62, t);
}

function intentBubble(ctx, run, enemy, x, y) {
  const m = enemy.intent;
  let label, color;
  if (m.kind === 'attack') { label = `⚔ ${run.intentDamage(enemy)}`; color = '#dc2626'; }
  else if (m.kind === 'multi') { label = `⚔ ${m.amt + enemy.strength}×${m.hits}`; color = '#dc2626'; }
  else if (m.kind === 'defend') { label = `🛡 ${m.amt}`; color = '#0284c7'; }
  else if (m.kind === 'buff') { label = `⬆ +${m.strength} STR`; color = '#d97706'; }
  else { label = `☠ ${m.vuln ? `Vuln ${m.vuln}` : ''}${m.weak ? ` Weak ${m.weak}` : ''}`.trim(); color = '#7c3aed'; }
  ctx.font = `900 27px ${FONT}`;
  const w = ctx.measureText(label).width + 34;
  ctx.save();
  ctx.shadowColor = 'rgba(30,27,75,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#fff'; rr(ctx, x - w / 2, y - 24, w, 48, 24); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.moveTo(x - 10, y + 22); ctx.lineTo(x + 10, y + 22); ctx.lineTo(x, y + 38); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 3.5; rr(ctx, x - w / 2, y - 24, w, 48, 24); ctx.stroke();
  text(ctx, label, x, y + 2, 27, color);
  ctx.restore();
}

function drawCombat(ctx, run, ui, t) {
  const c = run.combat;
  drawBackdrop(ctx, t, c.kind === 'boss' ? 1 : 0);
  topBar(ctx, run, ui);
  mapRail(ctx, run, t);
  const groundY = 442;
  // hero
  drawHero(ctx, 215, groundY, 1.12, t, ui.heroHurt);
  hpBar(ctx, 105, groundY + 16, 220, run.hp, run.maxHp);
  const heroChips = [];
  if (c.block > 0) heroChips.push([`🛡 Block ${c.block}`, '#0284c7']);
  if (c.strength) heroChips.push([`💪 STR ${c.strength}`, '#dc2626']);
  if (c.vuln) heroChips.push([`🎯 Vuln ${c.vuln}`, '#7c3aed']);
  if (c.weak) heroChips.push([`🌿 Weak ${c.weak}`, '#16a34a']);
  statusChips(ctx, 105, groundY + 52, heroChips, 252);
  const powerNames = Object.keys(c.powers);
  if (powerNames.length) {
    ctx.fillStyle = 'rgba(15,42,67,0.82)'; rr(ctx, 128, groundY - 258, 174, 36, 18); ctx.fill();
    text(ctx, `✦ Powers: ${powerNames.length}`, 215, groundY - 239, 18, '#fde047');
  }

  // enemies
  const alive = c.enemies;
  const slots = alive.length === 1 ? [760] : alive.length === 2 ? [640, 905] : [545, 760, 975];
  const scale = alive.length === 1 ? 1.28 : alive.length === 2 ? 1.08 : 0.92;
  alive.forEach((enemy, i) => {
    const x = slots[i];
    if (enemy.hp <= 0) { text(ctx, '💨', x, groundY - 60, 54); return; }
    const selected = c.selected === i;
    if (selected) {
      ctx.fillStyle = 'rgba(245,158,11,0.35)';
      ctx.beginPath(); ctx.ellipse(x, groundY + 8, 92 * scale, 18, 0, 0, 7); ctx.fill();
      text(ctx, '▼ TARGET', x, groundY - 276 * scale, 19, '#b45309');
    }
    drawEnemy(ctx, enemy, x, groundY, scale * (enemy.def.shape === 'boss' ? 0.98 : 1), t);
    intentBubble(ctx, run, enemy, x, groundY - 238 * scale);
    text(ctx, enemy.def.name, x, groundY + 24, 21, INK);
    hpBar(ctx, x - 95, groundY + 40, 190, enemy.hp, enemy.maxHp, `❤ ${enemy.hp} / ${enemy.maxHp}`);
    const chips = [];
    if (enemy.block > 0) chips.push([`🛡 ${enemy.block}`, '#0284c7']);
    if (enemy.burn > 0) chips.push([`🔥 Burn ${enemy.burn}`, '#ea580c']);
    if (enemy.vuln > 0) chips.push([`🎯 Vuln ${enemy.vuln}`, '#7c3aed']);
    if (enemy.weak > 0) chips.push([`🌿 Weak ${enemy.weak}`, '#16a34a']);
    if (enemy.strength > 0) chips.push([`💪 +${enemy.strength}`, '#dc2626']);
    if (chips.length) { ctx.save(); ctx.translate(x - 640, 0); statusChips(ctx, 'center', groundY - 238 * scale + 42, chips); ctx.restore(); }
    ui.buttons.push({ x: x - 95, y: groundY - 250 * scale, w: 190, h: 320, action: 'target', data: i });
  });

  // log line
  ctx.fillStyle = 'rgba(15,42,67,0.82)'; rr(ctx, 400, 66, 520, 38, 19); ctx.fill();
  text(ctx, c.log, 660, 86, 19, '#fef9c3');

  // energy orb
  const ex = 92, ey = 616;
  const eg = ctx.createRadialGradient(ex - 14, ey - 16, 8, ex, ey, 52);
  eg.addColorStop(0, '#fef08a'); eg.addColorStop(1, '#f59e0b');
  ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 50, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, `${c.energy}/${c.maxEnergy}`, ex, ey - 6, 34, '#7c2d12');
  text(ctx, 'ENERGY', ex, ey + 22, 14, '#7c2d12');
  for (let i = 0; i < c.maxEnergy; i++) {
    ctx.fillStyle = i < c.energy ? '#2563eb' : 'rgba(100,116,139,0.5)';
    ctx.beginPath(); ctx.arc(ex - (c.maxEnergy - 1) * 13 + i * 26, ey + 62, 9, 0, 7); ctx.fill();
  }

  // piles
  const pile = (x, label, count, icon) => {
    ctx.fillStyle = '#1e3a5f'; rr(ctx, x, 596, 74, 100, 10); ctx.fill();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; rr(ctx, x, 596, 74, 100, 10); ctx.stroke();
    text(ctx, icon, x + 37, 634, 34);
    text(ctx, String(count), x + 37, 668, 24, '#fff');
    ctx.fillStyle = 'rgba(15,42,67,0.82)'; rr(ctx, x - 8, 566, 90, 26, 13); ctx.fill();
    text(ctx, label, x + 37, 580, 14, '#fef9c3');
  };
  pile(168, 'DRAW PILE', c.drawPile.length, '🂠');
  pile(1026, 'DISCARD', c.discard.length, '🗑');

  // hand of cards, fanned
  const hand = c.hand, n = hand.length;
  const cardW = 148, cardH = 200;
  const spread = n > 1 ? Math.min(156, (772 - cardW) / (n - 1)) : 0;
  const startX = 640 - ((n - 1) * spread) / 2 - cardW / 2;
  hand.forEach((card, i) => {
    const cx = startX + i * spread;
    const hover = ui.hover.x >= cx && ui.hover.x <= cx + cardW && ui.hover.y >= 490 && ui.hover.y <= 716;
    const lift = hover ? 34 : Math.abs(i - (n - 1) / 2) * 5;
    const playable = run.canPlay(card);
    drawCard(ctx, cx, 516 - lift, cardW, cardH, card, {
      rot: (i - (n - 1) / 2) * 0.045, hover, disabled: !playable,
    });
    if (!playable) {
      ctx.fillStyle = 'rgba(71,85,105,0.38)';
      rr(ctx, cx, 516 - lift, cardW, cardH, 14); ctx.fill();
    }
    text(ctx, String(i + 1), cx + cardW - 16, 516 - lift + 18, 16, 'rgba(30,41,59,0.55)');
    ui.buttons.push({ x: cx, y: 516 - lift, w: cardW, h: cardH, action: 'card', data: i });
  });

  button(ctx, ui, 920, 408, 190, 64, 'END TURN ▸', 'endTurn', null, { size: 25, color: '#16a34a', hoverColor: '#22c55e' });
}

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(30,27,75,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = 'rgba(255,251,235,0.97)'; rr(ctx, x, y, w, h, 24); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 24); ctx.stroke();
  ctx.restore();
}

function drawReward(ctx, run, ui, t) {
  drawBackdrop(ctx, t); topBar(ctx, run, ui);
  const r = run.reward;
  ctx.font = `900 56px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 11; ctx.lineJoin = 'round';
  ctx.strokeText(r.title, 640, 118);
  ctx.fillStyle = '#fff7ed'; ctx.fillText(r.title, 640, 118);
  text(ctx, `🪙 +${r.gold} gold   ·   Choose 1 card for your deck (${run.deck.length} cards)`, 640, 168, 25, '#7c2d12');
  if (r.relic) {
    const relic = relicById(r.relic);
    ctx.fillStyle = 'rgba(15,42,67,0.88)'; rr(ctx, 285, 192, 710, 56, 28); ctx.fill();
    text(ctx, `${relic.icon} RELIC: ${relic.name} — ${relic.text}`, 640, 221, 20, '#fde047');
  }
  r.cards.forEach((card, i) => {
    const x = 268 + i * 262, y = 278;
    const hover = ui.hover.x >= x && ui.hover.x <= x + 220 && ui.hover.y >= y && ui.hover.y <= y + 300;
    drawCard(ctx, x, y - (hover ? 14 : 0), 220, 300, card, { hover });
    ui.buttons.push({ x, y, w: 220, h: 300, action: 'rewardCard', data: i });
  });
  button(ctx, ui, 540, 612, 200, 56, 'Skip draft', 'rewardSkip', null, { size: 22, color: '#64748b', hoverColor: '#475569' });
  drawHero(ctx, 130, 640, 0.8, t);
}

function deckGrid(ctx, run, ui, opts) {
  // opts: {title, action, filter(card)->bool, hint}
  panel(ctx, 150, 92, 980, 560);
  text(ctx, opts.title, 640, 132, 34, INK);
  text(ctx, opts.hint, 640, 168, 19, '#92400e');
  const cards = run.deck;
  const cols = 8, cw = 112, ch = 150;
  cards.forEach((card, i) => {
    const x = 196 + (i % cols) * (cw + 8);
    const y = 192 + Math.floor(i / cols) * (ch + 10);
    if (y + ch > 640) return;
    const ok = opts.filter ? opts.filter(card) : true;
    drawCard(ctx, x, y, cw, ch, card, { disabled: !ok });
    if (!ok) { ctx.fillStyle = 'rgba(100,116,139,0.45)'; rr(ctx, x, y, cw, ch, 10); ctx.fill(); }
    else if (opts.action) ui.buttons.push({ x, y, w: cw, h: ch, action: opts.action, data: i });
  });
  if (opts.back) button(ctx, ui, 560, 596, 160, 48, '← Back', opts.back, null, { size: 20, color: '#64748b' });
}

function drawShop(ctx, run, ui, t) {
  drawBackdrop(ctx, t); topBar(ctx, run, ui);
  if (run.shop.removeMode) {
    deckGrid(ctx, run, ui, {
      title: '🛒 Remove a card from your deck', hint: `Costs ${run.shop.removePrice} gold · you have ${run.gold} 🪙`,
      action: 'shopRemove', back: 'shopBack',
    });
    return;
  }
  text(ctx, '🛒  THE STAIR SHOP', 640, 104, 46, '#fff7ed');
  ctx.strokeStyle = 'rgba(124,45,18,0.5)'; ctx.lineWidth = 2;
  ctx.font = `900 46px ${FONT}`; ctx.textAlign = 'center'; ctx.strokeText('🛒  THE STAIR SHOP', 640, 104);
  text(ctx, `You have 🪙 ${run.gold} gold — draft, buy a relic, or thin your deck`, 640, 146, 23, '#7c2d12');
  run.shop.cards.forEach((item, i) => {
    const x = 92 + i * 196, y = 186;
    const hover = ui.hover.x >= x && ui.hover.x <= x + 176 && ui.hover.y >= y && ui.hover.y <= y + 242;
    drawCard(ctx, x, y - (hover && !item.sold ? 10 : 0), 176, 242, item.card, {
      hover, price: item.price, sold: item.sold, disabled: run.gold < item.price,
    });
    if (!item.sold) ui.buttons.push({ x, y, w: 176, h: 242, action: 'shopCard', data: i });
  });
  if (run.shop.relic) {
    const relic = relicById(run.shop.relic);
    panel(ctx, 150, 462, 560, 96);
    text(ctx, `${relic.icon} ${relic.name}`, 180, 494, 27, INK, 'left');
    text(ctx, relic.text, 180, 530, 20, '#92400e', 'left');
    button(ctx, ui, 560, 484, 128, 52, `🪙 ${run.shop.relicPrice}`, 'shopRelic', null,
      { size: 21, disabled: run.gold < run.shop.relicPrice });
  }
  button(ctx, ui, 750, 470, 380, 60, `✂ Remove a card — 🪙 ${run.shop.removePrice}`, 'shopRemoveMode', null,
    { size: 22, color: '#7c3aed', hoverColor: '#8b5cf6', disabled: run.shop.removed || run.gold < run.shop.removePrice });
  button(ctx, ui, 750, 548, 380, 60, 'Leave shop ▸', 'leaveShop', null, { size: 24, color: '#16a34a', hoverColor: '#22c55e' });
  drawHero(ctx, 120, 690, 0.55, t);
}

function drawRest(ctx, run, ui, t) {
  drawBackdrop(ctx, t, 1); topBar(ctx, run, ui);
  if (run.restMode === 'upgrade') {
    deckGrid(ctx, run, ui, {
      title: '🔨 Upgrade a card at the fire', hint: 'Upgraded cards gain ✦ and stronger numbers, forever',
      action: 'restUpgrade', filter: (card) => !card.up, back: 'restBack',
    });
    return;
  }
  text(ctx, '🔥  REST SITE', 640, 130, 54, '#fff7ed');
  text(ctx, `A quiet landing. HP ${run.hp} / ${run.maxHp} · Deck ${run.deck.length} cards`, 640, 186, 25, '#fde68a');
  // campfire
  const fx = 640, fy = 470;
  ctx.fillStyle = '#78350f';
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(0.5); rr(ctx, -70, -10, 140, 20, 9); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(-0.5); rr(ctx, -70, -10, 140, 20, 9); ctx.fill(); ctx.restore();
  for (const [dx, h, color] of [[0, 130, '#f97316'], [-34, 92, '#f59e0b'], [34, 96, '#fb923c'], [0, 74, '#fde047']]) {
    const wob = Math.sin(t * 7 + dx) * 8;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(fx + dx - 30, fy - 6);
    ctx.quadraticCurveTo(fx + dx - 12, fy - h * 0.6, fx + dx + wob, fy - h);
    ctx.quadraticCurveTo(fx + dx + 16, fy - h * 0.55, fx + dx + 30, fy - 6);
    ctx.closePath(); ctx.fill();
  }
  drawHero(ctx, 330, 520, 1.0, t);
  panel(ctx, 760, 250, 400, 150);
  text(ctx, '😴 Rest', 960, 292, 32, INK);
  text(ctx, `Heal ${run.restHealAmount()} HP`, 960, 332, 24, '#16a34a');
  button(ctx, ui, 830, 352, 260, 44, 'Rest & heal', 'restHeal', null, { size: 21, color: '#16a34a', hoverColor: '#22c55e' });
  panel(ctx, 760, 424, 400, 150);
  text(ctx, '🔨 Smith', 960, 466, 32, INK);
  text(ctx, 'Upgrade 1 card forever ✦', 960, 506, 24, '#b45309');
  button(ctx, ui, 830, 526, 260, 44, 'Upgrade a card', 'restSmith', null, { size: 21 });
}

function drawEvent(ctx, run, ui, t) {
  drawBackdrop(ctx, t); topBar(ctx, run, ui);
  const ev = run.event;
  panel(ctx, 290, 130, 700, 460);
  text(ctx, ev.def.title, 640, 196, 40, INK);
  wrap(ctx, ev.def.body, 640, 252, 600, 24, '#92400e', 32);
  if (ev.done) {
    text(ctx, ev.result, 640, 360, 27, '#16a34a');
    button(ctx, ui, 500, 440, 280, 64, 'Climb on ▸', 'eventDone', null, { size: 25, color: '#16a34a', hoverColor: '#22c55e' });
  } else {
    ev.def.choices.forEach((choice, i) => {
      button(ctx, ui, 360, 316 + i * 86, 560, 66, choice.label, 'eventChoice', i,
        { size: 21, color: '#7c3aed', hoverColor: '#8b5cf6' });
    });
  }
  drawHero(ctx, 150, 620, 0.85, t);
}

function drawEnd(ctx, run, ui, t, victory) {
  drawBackdrop(ctx, t, victory ? 0 : 1);
  topBar(ctx, run, ui);
  text(ctx, victory ? '☀ DAWN BREAKS!' : '🌑 THE SPIRE CLAIMS YOU', 640, 140, victory ? 72 : 58, '#fff7ed');
  text(ctx, victory
    ? 'The Hollow Sun shatters. Wren stands in the first true morning.'
    : `Wren fell on floor ${run.floor}. The verses remain for the next climber.`, 640, 202, 25, victory ? '#7c2d12' : '#fde68a');
  if (victory) drawHero(ctx, 640, 500, 1.35, t);
  else drawEnemy(ctx, { def: { shape: 'boss', body: '#f97316', accent: '#7c2d12' }, hp: 1, flash: 0 }, 640, 520, 1.1, t);
  panel(ctx, 390, 520, 500, 104);
  text(ctx, `Score ${run.score()}`, 640, 552, 34, INK);
  text(ctx, `Floors ${run.floor}/15 · Fights ${run.stats.fights} · Elites ${run.stats.elites} · Deck ${run.deck.length} · Relics ${run.relics.length}`, 640, 592, 19, '#92400e');
  button(ctx, ui, 440, 644, 400, 60, victory ? '☀ Climb again — Ascension +1' : '▶ Climb again', 'restart', null, { size: 24 });
}

function drawHelp(ctx, ui) {
  ctx.fillStyle = 'rgba(15,23,42,0.72)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 300, 84, 680, 552);
  text(ctx, '☀ How to play DAWNSPIRE', 640, 134, 36, INK);
  const lines = [
    '🗺 Climb the map: pick a glowing room each floor.',
    '⚔ Battle rooms: click a card to play it on the ▼ target.',
    '   Click an enemy to change target. Keys 1–9 play cards.',
    '🔵 Cards cost Energy (orb, bottom-left). Space ends your turn.',
    '⚔ Enemy intent bubbles show exactly what they will do:',
    '   ⚔ damage · 🛡 block · ⬆ buff · ☠ debuff. Plan around them!',
    '🛡 Block absorbs damage, then fades next turn.',
    '🔥 Burn ticks before enemies act. 🎯 Vulnerable = +50% damage.',
    '🌿 Weak = −25% damage dealt. 💪 Strength adds to every hit.',
    '🂠 Win fights to draft 1 of 3 cards. Elites & treasure give relics.',
    '🛒 Shop: buy cards/relics, remove weak cards. 🔥 Rest: heal or upgrade.',
    '☀ Floor 15: THE HOLLOW SUN. Beat it to win the run.',
    'D = view deck · H = help · M = mute · Esc = close',
  ];
  lines.forEach((line, i) => text(ctx, line, 360, 190 + i * 33, 20, INK, 'left', 700));
  button(ctx, ui, 540, 556, 200, 52, 'Got it!', 'closeOverlay', null, { size: 22, color: '#16a34a', hoverColor: '#22c55e' });
}

export function drawGame(ctx, run, ui, t) {
  ui.buttons = [];
  ctx.save();
  if (ui.shake > 0.2) ctx.translate((Math.random() - 0.5) * ui.shake, (Math.random() - 0.5) * ui.shake);
  switch (run.screen) {
    case 'menu': drawMenu(ctx, run, ui, t); break;
    case 'map': drawMap(ctx, run, ui, t); break;
    case 'combat': drawCombat(ctx, run, ui, t); break;
    case 'reward': drawReward(ctx, run, ui, t); break;
    case 'shop': drawShop(ctx, run, ui, t); break;
    case 'rest': drawRest(ctx, run, ui, t); break;
    case 'event': drawEvent(ctx, run, ui, t); break;
    case 'victory': drawEnd(ctx, run, ui, t, true); break;
    case 'defeat': drawEnd(ctx, run, ui, t, false); break;
    default: drawBackdrop(ctx, t);
  }
  ctx.restore();
  // floating combat numbers
  for (const f of ui.floaters) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.15);
    ctx.font = `900 ${f.size}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    const y = f.y - f.age * 74;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y);
    ctx.restore();
  }
  if (ui.overlay === 'help') drawHelp(ctx, ui);
  if (ui.overlay === 'deck') {
    ctx.fillStyle = 'rgba(15,23,42,0.72)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    deckGrid(ctx, run, ui, {
      title: `🂠 Your deck — ${run.deck.length} cards`,
      hint: `${run.relics.length ? `Relics: ${run.relics.map((id) => `${relicById(id).icon} ${relicById(id).name}`).join(' · ')}` : 'No relics yet — elites and treasure hold them'}`,
      action: null, back: 'closeOverlay',
    });
  }
  if (ui.muted) text(ctx, '🔇 muted (M)', 1226, 700, 16, 'rgba(30,41,59,0.75)', 'right');
}
