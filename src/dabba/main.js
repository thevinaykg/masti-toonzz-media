// The Lid of 2019 — vertical sitcom Short in Sci-Fi Sitcom Toon grammar
import { clamp, lerp, seg, ss, eo, ei, eio, back, spring, hash, TAU } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, spline, dot, text, screenRect, reset, S as TS } from './toon.js';
import { PAL } from './chars.js';
import { chintu, mummy, dabba, lid, C } from './figure.js';
import { DUR, q, VO, SHOTS, shotAt, ITEMS, FLY, foley, G, CREDITS } from './story.js';

init(document.getElementById('c'));
const J = async f => { try { const r = await fetch(f); if (r.ok) return await r.json(); } catch (e) { } return null; };
const LINES = await J('lines.json'), DURS = (await J('voices/dur.json')) || {}, LIPS = (await J('voices/lips.json')) || {};
const LINE = Object.fromEntries(LINES.map(l => [l.id, l]));
const vdur = id => DURS[id] ?? LINE[id].text.length * .07;

function talk(who, t) {
  const tq = q(t);
  for (const [id, t0] of Object.entries(VO)) {
    const L = LINE[id]; if (L.who !== who) continue;
    if (tq >= t0 && tq < t0 + vdur(id)) {
      const k = Math.floor((tq - t0) * 24), lp = LIPS[id];
      const o = lp ? (lp.o[k] ?? 0) : .5, b = lp ? (lp.b[k] ?? .5) : .5;
      return { o, w: .8 + .45 * b - .2 * o, talking: true, id };
    }
  }
  return { o: 0, w: 1, talking: false };
}
const blinkAt = (t, seed) => { const k = Math.floor(t * 12); return (k % 29 === 0 || k % 29 === 1) && hash(Math.floor(k / 29) * 5.3 + seed) > .35; };
function cam(cx, cy, z, shake = 0, t = 0) {
  reset(); translate(W / 2, H / 2);
  if (shake) { const f = Math.floor(t * 24); translate((hash(f) - .5) * shake * 2, (hash(f + 77) - .5) * shake * 2); }
  scale(z); translate(-cx, -cy);
}
const FLOOR = 1640, DX = 520, DY = 1200;   // hero dabba on counter

// ---------- background ----------
const SKY = ['#10183f', '#17235a', '#1e2f73', '#273b86'];
const FIRE = [[36.9, 780, 480, '#ff6b9d'], [37.5, 880, 600, '#ffd166'], [38.1, 720, 560, '#7bdff2'], [38.8, 840, 440, '#ff9f1c'], [39.3, 780, 640, '#b8f2e6']];
function windowScene(t) {
  const x0 = 680, y0 = 360, w = 340, h = 460;
  fillOnly(rect(x0 - 16, y0 - 16, w + 32, h + 32), '#6b4a3a', { boil: .6 });
  shape(rect(x0, y0, w, h), { fill: SKY[0], lw: 6, boil: .6, shade: () => {
    for (let i = 1; i < 4; i++) fillOnly(rect(x0, y0 + i * h / 4, w, h / 4 + 2), SKY[i], { boil: .2 });
    for (let k = 0; k < 14; k++) dot(x0 + 20 + hash(k * 2.1) * (w - 40), y0 + 20 + hash(k * 3.3) * (h * .6), 3 + hash(k) * 3, '#fff6c9');
    for (const [ft, fx, fy, col] of FIRE) {
      const u = t - ft; if (u < 0 || u > 1.1) continue;
      const r = 40 + 80 * eo(u / .8), a = 1 - seg(u, .5, 1.1);
      g.globalAlpha = a;
      for (let k = 0; k < 14; k++) { const an = k / 14 * TAU; stroke([[fx + Math.cos(an) * r * .55, fy + Math.sin(an) * r * .55], [fx + Math.cos(an) * r, fy + Math.sin(an) * r]], 6, { line: col, boil: .5 }); }
      g.globalAlpha = 1;
    }
  } });
  stroke([[x0 + w / 2, y0], [x0 + w / 2, y0 + h]], 7); stroke([[x0, y0 + h / 2], [x0 + w, y0 + h / 2]], 7);
}
function kitchen(t) {
  fillOnly(rect(-300, -300, 1700, 1300), '#f6dfa8', { boil: .4 });
  // wall pattern: faint dots
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) dot(60 + i * 130 + (j % 2) * 60, 120 + j * 130, 6, '#ecce8c');
  windowScene(t);
  // clock
  shape(ell(940, 140, 58, 58, 40), { fill: '#fff8e8', lw: 7 });
  const mn = 59 + Math.min(1, t / 40) * .8;
  stroke([[940, 140], [940, 104]], 7);
  stroke([[940, 140], [940 + Math.sin(TAU * (mn / 60)) * 44, 140 - Math.cos(TAU * (mn / 60)) * 44]], 5);
  // backsplash tiles
  fillOnly(rect(-300, 1000, 1700, 200), '#7fc8c0', { boil: .5 });
  for (let i = -3; i < 14; i++) stroke([[i * 100, 1000], [i * 100, 1200]], 3, { line: '#5aa8a0', boil: .4 });
  stroke([[-300, 1100], [1400, 1100]], 3, { line: '#5aa8a0', boil: .4 });
  // counter + cabinet
  shape(rect(-300, 1190, 1700, 44), { fill: '#8d5a3b', lw: 7, boil: .5 });
  shape(rect(-300, 1234, 1700, FLOOR - 1234), { fill: '#c0603a', lw: 7, boil: .5, shade: () => fillOnly(rect(-300, 1234, 1700, 60), '#a34e2e', { boil: .3 }) });
  for (const cx of [-40, 260, 560, 860, 1160]) { stroke([[cx, 1260], [cx, FLOOR]], 5); shape(rr(cx + 20, 1350, 16, 90, 6), { fill: '#f1c453', lw: 4 }); }
  fillOnly(rect(-300, FLOOR, 1700, 700), '#4a2c3d', { boil: .4 });
  stroke([[-300, FLOOR], [1400, FLOOR]], 7);
  for (let i = -3; i < 14; i++) stroke([[i * 140 + 60, FLOOR], [i * 180 - 200, 1950]], 3, { line: '#3a2030', boil: .3 });
}
function cupboard(t) {
  const x0 = 40, x1 = 640, y0 = 300, y1 = 900;
  const openU = back(seg(t, .28, .55), 2.2), th = lerp(0, 1.78, openU);
  shape(rect(x0, y0, x1 - x0, y1 - y0), { fill: '#2c1d1a', lw: 8, boil: .6, shade: () => {
    stroke([[x0, 520], [x1, 520]], 8, { line: '#5a3b2e', boil: .4 }); stroke([[x0, 710], [x1, 710]], 8, { line: '#5a3b2e', boil: .4 });
    if (t > 1.9) { dabba(180, 710, 110, 80, { shade: 1 }); dabba(300, 520, 130, 90, { shade: 2 }); }
  } });
  stroke([[x0, y1 + 6], [x1, y1 + 6]], 10, { line: '#6a4030', boil: .4 });
  // door
  let dx = 0, dw = (x1 - x0) * Math.cos(th);
  if (t < .28) { const a = seg(t, 0, .28); dx = (hash(Math.floor(t * 24)) - .5) * 14 * a; }
  const bulge = t < .28 ? seg(t, 0, .28) * 18 : 0;
  shape([[x0 + dx, y0 - 4], [x0 + dw + dx + bulge, y0 + (th * 10)], [x0 + dw + dx + bulge, y1 - th * 10], [x0 + dx, y1 + 4]], { fill: '#a9744f', lw: 8, boil: .8, shade: () => { if (dw > 80) fillOnly(rect(x0 + dw * .55, y0, dw, y1 - y0), '#926142', { boil: .3 }); } });
  if (dw > 120) shape(rr(x0 + dw - 40, 560, 16, 120, 6), { fill: '#f1c453', lw: 4 });
}
function itemPos(it, t) {
  const u = t - it.ts; if (u < 0) return null;
  if (u < it.T) return { x: it.x0 + it.vx * u, y: it.y0 + .5 * G * u * u, a: it.rest + it.spin * (it.T - u) };
  const bu = u - it.T, bd = .26; let y = it.yl;
  if (bu < bd) y -= (it.kind === 'dabba' ? 62 : 44) * 4 * (bu / bd) * (1 - bu / bd);
  return { x: it.xl, y, a: it.rest };
}
function avalanche(t) {
  for (const it of ITEMS) {
    const p = itemPos(it, t); if (!p) continue;
    push(); translate(p.x, p.y); rotate(p.a); translate(-p.x, -p.y);
    if (it.kind === 'dabba') dabba(p.x, p.y, it.size[0], it.size[1], { shade: it.shade, lw: 6 });
    else lid(p.x, p.y, it.size[0], it.size[1], 0, { lw: 5 });
    pop();
  }
}
function flyingLids(t) {
  for (const f of FLY) {
    const u = (t - f.t0) / .42; if (u < 0 || u > 1) continue;
    const x = lerp(f.from, f.to, u), y = f.y - Math.sin(u * Math.PI) * 120;
    push(); translate(x, y); rotate(u * f.spin);
    lid(0, 0, f.r, f.r * .42, 0, { lw: 6 });
    pop();
  }
}

// ---------- poses ----------
function chPose(t) {
  const m = talk('CHINTU', t), tq = q(t);
  const P = { x: 330, y: FLOOR, face: 1, t, nerv: .3, look: [.4, -.1], blink: blinkAt(t, 1), mouth: { o: m.o * 1.1, w: m.w, sm: -.1 }, brow: .3, sq: 1 + .008 * Math.sin(tq * 2.7), lid: .15, armR: { h: [18, 96], bend: 16 }, armL: { h: [-18, 96], bend: -16 }, headTilt: m.talking ? (m.o - .3) * .06 : 0 };
  if (t < .3) { Object.assign(P, { look: [0, -.9], brow: 1, mouth: { o: .25, w: 1, sm: -.4 }, eyeS: 1.1, nerv: .8 }); }
  else if (t < 1.95) {
    const d = seg(t, .3, 1.5);
    Object.assign(P, { eyesShut: true, brow: 1, nerv: 1, bob: 70 * ss(d) - 20 * seg(t, 1.5, 1.95) * 0, mouth: { o: .4, w: .8, sm: -.8 }, sq: 1 - .1 * ss(d), armR: { h: [24, -118], bend: 18 }, armL: { h: [-24, -118], bend: -18 }, headTilt: .08 * Math.sin(tq * 9) });
    P.bob = 70 * ss(d) * (1 - seg(t, 1.5, 1.95));
  } else if (t < 3.9) { P.lid = .45; P.brow = .8; P.mouth.sm = -.3; P.look = [.2, -.5]; P.bob = 0; }
  else if (t < 7.0) { P.lid = .3; P.look = [.5, 0]; P.brow = .5; }
  if (t >= 7.0 && t < 9.0) { P.brow = .9; P.look = [.6, .1]; }
  if (t >= 17.4 && t < 19.3) { P.nerv = 1; P.brow = .8; P.sweat = t * 1.5; }
  if (t >= 19.3 && t < 33.5) { P.x = 250; P.y = FLOOR + 40; P.sq = .86; P.headTilt = -.14 + (m.talking ? (m.o - .3) * .05 : 0); P.lid = .55; P.brow = .8; P.look = [.3, .5]; P.mouth.sm = -.4; P.nerv = .1; P.armR = { h: [20, 110], bend: 16 }; P.armL = { h: [-20, 110], bend: -16 }; }
  if (t >= 20.1 && t < 22.6) { P.lid = .1; P.brow = 1; P.mouth.sm = .5; P.look = [.2, -.4]; P.nerv = .1; }
  if (t >= 22.6 && t < 33.5) { P.look = [.5, .3]; }
  if (t >= 33.5) { P.x = 250; P.y = FLOOR + 40; P.sq = .9; P.lid = .45; P.brow = .1; P.look = [.8, -.5]; P.mouth.sm = -.2; P.nerv = 0; P.headTilt = -.05 + (m.talking ? (m.o - .3) * .05 : 0); P.armR = { h: [52, -150], bend: 20 }; P.armL = { h: [-20, 110], bend: -16 }; P.holdF = hp => holdLid(hp); }
  if (t >= 36.3) { P.holdF = null; P.armR = { h: [18, 96], bend: 16 }; }
  if (t >= 37.4) { P.mouth.sm = .5; P.lid = .2; P.brow = .4; P.look = [0, 0]; P.holdF = null; P.armR = { h: [18, 96], bend: 16 }; P.armL = { h: [-18, 96], bend: -16 }; }
  return P;
}
function holdLid(hp) {
  push(); translate(hp[0] + 52, hp[1] - 24); rotate(.12);
  shape(ell(0, 0, 100, 100, 40), { fill: '#d5dde1', lw: 6, shade: () => fillOnly(ell(30, 36, 100, 100, 28), '#a9b9c1', { boil: .3 }) });
  shape(ell(0, 0, 76, 76, 32), { fill: null, line: '#9fb0b8', lw: 4, stroke: true });
  shape(ell(0, -4, 20, 20, 16), { fill: '#7b4a2d', lw: 5 });
  text('2019', 0, 44, { font: '800 38px "Baloo 2"', fill: '#d6336c', rot: -.12 });
  pop();
}
function muPose(t) {
  const m = talk('MUMMY', t), tq = q(t);
  const P = { x: 760, y: FLOOR, face: -1, t, look: [-.3, 0], blink: blinkAt(t, 7), mouth: { o: m.o * 1.05, w: m.w, sm: -.15 }, brow: 0, lid: .4, sq: 1 + .007 * Math.sin(tq * 2.1), headTilt: .03 + (m.talking ? (m.o - .3) * .05 : 0), armR: { h: [64, 34], bend: 18 }, armL: { h: [-30, 92], bend: -16 }, holdF: hp => { dabba(hp[0] + 4, hp[1] + 66, 124, 96, { shade: 2 }); } };
  if (t < 3.9) { P.look = [-.2, -.5]; P.brow = .5; P.lid = .2; P.mouth.sm = -.3; P.headTilt = .02; }
  const id = m.id;
  if (id === 'm2') { P.mouth.sm = .35; P.lid = .5; P.browR = 6; }
  if (id === 'm3' || id === 'm4') { P.brow = -.5; P.headTilt = -.04 * Math.sin((tq - VO[id]) * 40); }
  if (id === 'm5') { P.brow = -1; P.mouth.sm = -.7; P.sq = 1.03; P.headTilt = .05 * Math.sin(tq * 36); P.eyeS = 1.1; }
  if (id === 'm6a' || id === 'm6b' || id === 'm6c') { P.brow = -1; P.mouth.sm = -.8; P.headTilt = .06 * Math.sin(tq * 30); P.lid = .55; }
  if (t >= 17.6 && t < 19.4) { P.brow = -.9; P.lid = .5; }
  if (t >= 19.3 && t < 22.55) { P.lid = .45; P.look = [-.6, .3]; }
  if (t >= 22.55 && t < 24.6) {
    const u = seg(t, 22.55, 24.6);
    Object.assign(P, { lid: lerp(.35, .6, u), brow: -.5 - u * .5, look: [-.2, 0], mouth: { o: 0, w: 1, sm: -.5 }, jit: (hash(Math.floor(t * 24)) - .5) * 2 * u, blink: false, pupil: lerp(4.6, 3.6, u) });
    if (t > 23.4 && t < 23.6) P.blink = true;
  }
  if (id === 'm7') { P.brow = .2; P.mouth.sm = -.1; P.lid = .5; }
  if (id === 'm8') { P.look = [-.3, -.6]; P.brow = .5; P.mouth.sm = .15; P.lid = .3; }
  if (t >= 27.0) { P.holdF = null; P.armR = { h: [82, 74], bend: 44 }; P.armL = { h: [-82, 74], bend: -44 }; }
  if (t >= 32.3) { P.look = [-.5, .1]; P.mouth.sm = id === 'm9' ? .7 : .4; P.brow = .4; P.lid = .5; P.browR = 6; }
  if (id === 'm10') { P.mouth.sm = .5; P.lid = .45; P.browR = 14; }
  return P;
}

// ---------- inserts ----------
function insertBG() {
  fillOnly(rect(-50, -50, 1180, 2020), '#f6dfa8', { boil: .3 });
  fillOnly(rect(-50, 1280, 1180, 700), '#8d5a3b', { boil: .3 });
  stroke([[-50, 1280], [1130, 1280]], 8);
  for (let i = 0; i < 6; i++) dot(80 + i * 200, 300 + (i % 2) * 120, 8, '#ecce8c');
}
function bigDabba(cx, base, w, h, shake = 0) {
  push(); translate(shake, 0);
  shape(rr(cx - w / 2, base - h, w, h, 22), { fill: '#cfd8dc', lw: 8, shade: () => { fillOnly(rect(cx + w * .12, base - h - 4, w * .5, h + 8), '#9fb0b8', { boil: .3 }); fillOnly(rect(cx - w / 2, base - 40, w, 40), '#b6c4ca', { boil: .3 }); } });
  stroke([[cx - w / 2 + 6, base - h * .62], [cx + w / 2 - 6, base - h * .62]], 4); stroke([[cx - w / 2 + 6, base - h * .3], [cx + w / 2 - 6, base - h * .3]], 4);
  pop();
}
function insert(kind, t, s0) {
  const u = t - s0; insertBG();
  const cx = 540, base = 1280, w = 440, h = 340, rim = base - h;
  if (kind === 't1') {
    const sh = u > .35 && u < .6 ? Math.sin(u * 90) * 10 * (1 - seg(u, .35, .6)) : 0;
    bigDabba(cx, base, w, h, sh);
    shape(ell(cx + sh, rim, w / 2, 44, 40), { fill: '#3a2d33', lw: 7 });
    const ly = u < .3 ? lerp(-250, rim - 10, ei(seg(u, .08, .3))) : rim - 10 - 14 * Math.exp(-(u - .3) * 7) * Math.abs(Math.cos((u - .3) * 22)) ;
    push(); translate(sh, 0); rotate(u > .3 ? .04 * Math.exp(-(u - .3) * 5) * Math.sin((u - .3) * 30) : 0);
    lid(cx, ly, 520, 70, 0, { lw: 8 }); pop();
  } else if (kind === 't2') {
    bigDabba(cx, base, w, h, 0);
    // interior + lid falling in + front wall over it
    const ly = u < .5 ? lerp(-100, rim + 160, ei(seg(u, .15, .52))) : rim + 160;
    shape(ell(cx, rim, w / 2, 44, 40), { fill: '#3a2d33', lw: 7 });
    push(); g.save(); lid(cx, ly, 90, 18, 0, { lw: 7 }); g.restore(); pop();
    // front wall covers anything below the rim line
    shape(rr(cx - w / 2, rim, w, h, 22), { fill: '#cfd8dc', lw: 8, shade: () => { fillOnly(rect(cx + w * .12, rim, w * .5, h), '#9fb0b8', { boil: .3 }); fillOnly(rect(cx - w / 2, base - 40, w, 40), '#b6c4ca', { boil: .3 }); } });
    stroke([[cx - w / 2 + 6, base - h * .62], [cx + w / 2 - 6, base - h * .62]], 4); stroke([[cx - w / 2 + 6, base - h * .3], [cx + w / 2 - 6, base - h * .3]], 4);
    shape(arc(cx, rim, w / 2, 44, 0, Math.PI, 30), { closed: false, fill: null, lw: 7 });
    if (u > .5 && u < .9) { // sad echo "plink" rings
      const a = seg(u, .5, .9); g.globalAlpha = 1 - a; stroke(arc(cx, rim, 60 + a * 160, 18 + a * 40, Math.PI * 1.1, Math.PI * 1.9, 20), 5); g.globalAlpha = 1;
    }
  } else if (kind === 't3') {
    bigDabba(cx, base, w, h, 0);
    shape(ell(cx, rim, w / 2, 44, 40), { fill: '#3a2d33', lw: 7 });
    const ly = u < .35 ? lerp(-250, rim - 14, ei(seg(u, .1, .35))) : rim - 14;
    const wob = u > .35 ? .09 * Math.exp(-(u - .35) * 4) * Math.sin((u - .35) * 26) : 0;
    push(); translate(cx, ly); rotate(wob); scale(1, .3); rotate(.785);
    shape(rr(-190, -190, 380, 380, 18), { fill: '#d5dde1', lw: 9 / .3 * .3, shade: () => fillOnly(rect(0, -200, 220, 400), '#a9b9c1', { boil: .3 }) });
    pop();
    shape(rr(cx - 28, ly - 74, 56, 40, 6), { fill: '#7b4a2d', lw: 6 });
  }
}

// ---------- world render ----------
function lastLidState(t) {
  // The last lid (from 2019): sits on the shelf lip, wobbles, falls onto the hero dabba, wobbles, settles.
  const lipY = 884, lx = DX;
  if (t < 28.8) return null;
  if (t < 31.4) { const a = seg(t, 29.0, 31.4); return { x: lx + 20 * a * Math.sin(t * 9) * .0 + 0, y: lipY - 2, a: .12 * a * a * Math.sin(t * (10 + 18 * a)) - .02, vis: true }; }
  const f = t - 31.4, T = .46;
  if (f < T) { const y = lipY + (1070 - 14 - lipY) * (f / T) * (f / T); return { x: lx, y, a: lerp(-.1, 0, f / T) }; }
  const b = f - T;
  return { x: lx, y: 1056 - 12 * Math.exp(-b * 6) * Math.abs(Math.cos(b * 20)), a: .06 * Math.exp(-b * 5) * Math.sin(b * 28) };
}
function renderWorld(t) {
  kitchen(t); cupboard(t);
  const lt = lastLidState(t);
  if (lt) { push(); translate(lt.x, lt.y); rotate(lt.a); lid(0, 0, 92, 15, 0, { lw: 6 }); pop(); }
  if (t >= 27.0) dabba(DX, DY, 170, 130, { shade: 2 });
  const ch = chPose(t), mu = muPose(t);
  mummy(mu); chintu(ch);
  // dabba "hat" on Chintu
  if (t > 1.7 && t < 17.5) {
    const hx = ch.x + Math.sin(q(t) * 2) * 3, hy = FLOOR - 396 * 2.1 + (ch.bob || 0);
    push(); translate(hx, hy); rotate(.12 + .02 * Math.sin(q(t) * 3)); translate(-hx, -hy);
    dabba(hx, hy + 6, 190, 150, { shade: 1 }); lid(hx - 40, hy - 150, 70, 14, -.4, { lw: 5 });
    pop();
  }
  if (t >= 19.3 && t < 33.5) { const hx = ch.x + 20, hy = ch.y - 396 * 2.1 * .86; push(); translate(hx, hy); rotate(-.2); lid(0, 4, 90, 18, 0, { lw: 6 }); pop(); }
  avalanche(t);
  if (t >= 17.55 && t < 19.4) flyingLids(t);
}
// ---------- captions ----------
const CALL = { MUMMY: ['#f2b705', '#2b1b00'], CHINTU: ['#4dabf7', '#06223a'] };
function wrapLines(str, maxW) {
  const words = str.split(' '), out = []; let cur = '';
  for (const w of words) { const tr = cur ? cur + ' ' + w : w; if (g.measureText(tr).width > maxW && cur) { out.push(cur); cur = w; } else cur = tr; }
  out.push(cur); return out;
}
function subs(t) {
  const ids = Object.keys(VO).sort((a, b) => VO[a] - VO[b]);
  let cur = null;
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i], t0 = VO[id], nxt = ids[i + 1] ? VO[ids[i + 1]] : 1e9;
    const t1 = Math.min(t0 + Math.max(vdur(id) + .35, 1.0), nxt);
    if (t >= t0 && t < t1) cur = id;
  }
  if (!cur) return;
  const L = LINE[cur], pop_ = ss(seg(t, VO[cur], VO[cur] + .1));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.font = '800 62px "Baloo 2"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = wrapLines(L.sub || L.text, 900), lh = 76, y0 = 1470 - (lines.length - 1) * lh / 2;
  const [pc, pt] = CALL[L.who], pw = 230, py = y0 - lh / 2 - 52;
  g.save(); g.translate(540, py + 20); g.scale(.85 + .15 * pop_, .85 + .15 * pop_);
  g.fillStyle = pc; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(-pw / 2, -26, pw, 52, 24); g.fill(); g.stroke();
  g.font = '800 32px "Baloo 2"'; g.fillStyle = pt; g.fillText(L.who, 0, 3); g.restore();
  g.font = '800 62px "Baloo 2"';
  lines.forEach((ln, i) => {
    g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#000'; g.strokeText(ln, 540, y0 + i * lh);
    g.fillStyle = '#fff'; g.fillText(ln, 540, y0 + i * lh);
  });
}
function hookText(t) {
  if (t > 2.3) return;
  const a = ss(seg(t, 0, .12)) * (1 - ss(seg(t, 2.0, 2.3)));
  g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalAlpha = a;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 82px "Baloo 2"'; g.lineJoin = 'round';
  g.translate(540, 0); const sc = 1 + .06 * Math.sin(t * 20) * (1 - seg(t, 0, .6)); g.scale(sc, sc);
  [['EVERY INDIAN HOME', 250], ['HAS THIS CUPBOARD', 345]].forEach(([s, y]) => { g.lineWidth = 20; g.strokeStyle = '#000'; g.strokeText(s, 0, y); g.fillStyle = y < 300 ? '#fff' : '#ffd23f'; g.fillText(s, 0, y); });
  g.restore();
}
function endCard(t) {
  if (t < 37.5) return;
  const u = t - 37.5, a = ss(seg(u, 0, .25));
  g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const k = 1 + .08 * spring(u, 7, .4) - .08;
  g.translate(540, 250); g.scale(k, k); g.rotate(-.04);
  g.font = '400 118px "Titan One"'; g.lineWidth = 24; g.strokeStyle = '#000'; g.strokeText('HAPPY NEW', 0, 0); g.fillStyle = '#ffd23f'; g.fillText('HAPPY NEW', 0, 0);
  g.strokeText('YEAR 2027!', 0, 130); g.fillStyle = '#ff6b9d'; g.fillText('YEAR 2027!', 0, 130);
  g.restore();
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 54px "Baloo 2"'; g.lineJoin = 'round';
  g.lineWidth = 14; g.strokeStyle = '#000'; g.strokeText('May all your lids find their dabbas', 540, 1460); g.fillStyle = '#fff'; g.fillText('May all your lids find their dabbas', 540, 1460);
  g.font = '800 46px "Baloo 2"'; g.strokeText('Masti Toonzzz  ·  Subscribe for daily laughs', 540, 1540); g.fillStyle = '#ffd23f'; g.fillText('Masti Toonzzz  ·  Subscribe for daily laughs', 540, 1540);
  g.restore();
}

function render(t) {
  const Q = new URLSearchParams(location.search); if (Q.get("wide")) { frame(t); g.clearRect(0,0,W,H); cam(540,960,1); renderWorld(t); subs(t); return; }
  frame(t, { amp: 1.7 });
  g.clearRect(0, 0, W, H);
  const sh = shotAt(t);
  if (sh[2] === 'w') {
    const u = seg(t, sh[0], sh[1]), z = lerp(sh[5], sh[6], u);
    let shake = 0;
    if (t > .3 && t < 1.6) shake = 16 * (1 - seg(t, .3, 1.6));
    if (t > 11.75 && t < 12.1) shake = 8;
    cam(sh[3], sh[4], z, shake, t);
    renderWorld(t);
  } else { reset(); cam(540, 960, 1); insert(sh[2], t, sh[0]); }
  hookText(t); endCard(t); subs(t);
  // fade from/to black
  if (t < .08) screenRect('#000', 1 - t / .08);
  if (t > DUR - .15) screenRect('#000', (t - (DUR - .15)) / .15);
}
const EV = [...foley(), ...Object.keys(VO).map(id => ({ t: VO[id], type: 'vo', id }))].sort((a, b) => a.t - b.t);
window.render = render; window.DUR = DUR; window.EV = EV;
window.TEXTS = () => [];
await document.fonts.load('800 62px "Baloo 2"'); await document.fonts.load('400 100px "Titan One"');
window.READY = true;
