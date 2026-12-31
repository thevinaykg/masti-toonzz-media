// figure.js — two original characters: Chintu (teen in hoodie) and Mummy (big bun, glasses, kurta)
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot, text } from './toon.js';
import { eye, mouth, hand } from './chars.js';
export const C = {
  chSkin: '#c68a5e', chSkinS: '#a56d45', hood: '#4dabf7', hoodS: '#2f83cc', jeans: '#3b4a9c', jeansS: '#2c3878', shoe: '#f4f1ea', shoeS: '#ff5a4f', hair: '#1b1422',
  muSkin: '#d49a6a', muSkinS: '#b57a4d', kurta: '#f2b705', kurtaS: '#c98f00', dup: '#d6336c', dupS: '#a62553', leg: '#e8d9b8', legS: '#c7b78f', muHair: '#2a1d2e', frame: '#8a2b2b', steel: '#cfd8dc', steelS: '#9fb0b8',
};
const drawArm = (sh, arm, sleeve, skin, sleeveFrac = .5, hr = 16) => {
  const hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]], el = [sh[0] + arm.h[0] * sleeveFrac, sh[1] + arm.h[1] * sleeveFrac];
  shape(noodle(sh, hp, arm.bend ?? 0, 24, 19), { fill: skin, lw: 6 });
  shape(noodle(sh, el, 0, 36, 32), { fill: sleeve, lw: 6 });
  hand(hp[0], hp[1], Math.atan2(hp[1] - sh[1], hp[0] - sh[0]), hr, skin, { fist: arm.fist });
  return hp;
};
const sweat = (x, y, s = 1) => shape(spline([[x, y - 16 * s], [x + 9 * s, y + 4 * s], [x, y + 12 * s], [x - 9 * s, y + 4 * s]]), { fill: '#bfe9ff', lw: 5 });

// ---------- Chintu ----------
export function chintu(P) {
  const f = P.face ?? 1, S = P.s ?? 2.1, nerv = P.nerv ?? 0;
  const jit = nerv ? (hash(Math.floor((P.t || 0) * 12) * 3.3) - .5) * 5 * nerv : 0;
  push(); translate(P.x + jit, P.y + (P.bob || 0)); scale(S * f, S * (P.sq ?? 1));
  const sit = P.sit || 0;
  if (!sit) for (const sx of [-1, 1]) {
    const hip = [sx * 28, -92], ank = [sx * 30, -16];
    shape(noodle(hip, ank, 0, 40, 34), { fill: C.jeans, lw: 6, shade: () => fillOnly(rect(0, -100, 80, 100), C.jeansS, { boil: .3 }) });
    shape(spline([[ank[0] - 26, ank[1] + 18], [ank[0] - 22, ank[1] - 8], [ank[0] + 12, ank[1] - 10], [ank[0] + 44, ank[1] + 8], [ank[0] + 42, ank[1] + 20]]), { fill: C.shoe, lw: 6, shade: () => fillOnly(rect(ank[0] - 40, ank[1] + 10, 100, 14), C.shoeS, { boil: .3 }) });
  }
  push(); rotate(P.lean ?? 0);
  const shB = [-62, -204], shF = [62, -204];
  const armB = P.armL || { h: [-16, 96], bend: -16 }, armF = P.armR || { h: [16, 96], bend: 16 };
  drawArm(shB, armB, C.hood, C.chSkin, .62);
  // torso: hoodie
  shape(spline([[0, -240], [64, -228], [84, -160], [76, -92], [0, -84], [-76, -92], [-84, -160], [-64, -228]]), {
    fill: C.hood, lw: 7, shade: () => { fillOnly(spline([[26, -250], [90, -230], [100, -150], [86, -80], [44, -80], [64, -160]]), C.hoodS, { boil: .4 }); }
  });
  shape(rr(-44, -146, 88, 46, 14), { fill: C.hood, lw: 5, shade: () => fillOnly(rect(0, -150, 60, 60), C.hoodS, { boil: .3 }) });   // pocket
  stroke([[-14, -218], [-16, -170]], 4); stroke([[14, -218], [16, -168]], 4);                              // strings
  // head
  push(); translate(0, -300 + (P.headDy || 0)); rotate(P.headTilt ?? 0);
  chintuHead(P);
  pop();
  const hpF = drawArm(shF, armF, C.hood, C.chSkin, .62);
  if (P.holdF) P.holdF(hpF);
  pop();
  if (P.sweat != null) { const u = P.sweat % 1; sweat(-76, -380 + u * 40); sweat(80, -360 + ((u + .5) % 1) * 40, .8); }
  pop();
}
function chintuHead(P) {
  for (const sx of [-1, 1]) shape(ell(sx * 84, 8, 15, 21, 16), { fill: C.chSkin, lw: 6 });
  // hood behind
  shape(ell(0, 40, 98, 70, 40), { fill: C.hood, lw: 7 });
  shape(ell(0, 0, 88, 86, 60), { fill: C.chSkin, lw: 7, shade: () => fillOnly(ell(46, 30, 60, 70, 30), C.chSkinS, { boil: .3 }) });
  // hair: tuft
  shape(spline([[-82, -26], [-70, -66], [-30, -92], [10, -98], [52, -84], [84, -40], [76, -28], [40, -50], [-10, -56], [-50, -44]]), { fill: C.hair, lw: 6 });
  shape(spline([[-12, -92], [4, -128], [26, -92]]), { fill: C.hair, lw: 5 });
  const br = P.brow ?? 0, look = P.look || [0, 0], lid = P.blink ? 1 : (P.lid ?? 0);
  stroke([[-62, -44 - br * 6 + 4], [-18, -50 - br * 12]], 7); stroke([[62, -44 - br * 6 + 4], [18, -50 - br * 12]], 7);
  for (const ex of [-34, 34]) eye(ex, -6, 27 * (P.eyeS ?? 1), 30 * (P.eyeS ?? 1), { lid, look, pupil: P.pupil ?? 4.6, skin: C.chSkin, lw: 5, jitter: P.jit || 0, closed: P.eyesShut });
  shape(ell(0, 28, 10, 8, 12), { fill: C.chSkinS, lw: 5 });
  const m = P.mouth || {};
  mouth(0, 54, 44, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? 0, skew: m.skew || 0, lw: 5 });
}

// ---------- Mummy ----------
export function mummy(P) {
  const f = P.face ?? -1, S = P.s ?? 2.1;
  push(); translate(P.x, P.y + (P.bob || 0)); scale(S * f, S * (P.sq ?? 1));
  for (const sx of [-1, 1]) {
    const ank = [sx * 36, -14];
    shape(noodle([sx * 34, -70], ank, 0, 38, 30), { fill: C.leg, lw: 6 });
    shape(spline([[ank[0] - 28, ank[1] + 14], [ank[0] - 24, ank[1] - 4], [ank[0] + 8, ank[1] - 6], [ank[0] + 40, ank[1] + 8], [ank[0] + 38, ank[1] + 16]]), { fill: '#7b4a2d', lw: 6 });
  }
  push(); rotate(P.lean ?? 0);
  const shB = [-70, -208], shF = [70, -208];
  const armB = P.armL || { h: [-30, 94], bend: -16 }, armF = P.armR || { h: [30, 94], bend: 16 };
  drawArm(shB, armB, C.kurta, C.muSkin, .55, 17);
  shape(spline([[0, -246], [70, -230], [98, -140], [108, -40], [0, -28], [-108, -40], [-98, -140], [-70, -230]]), {
    fill: C.kurta, lw: 7, shade: () => {
      fillOnly(spline([[30, -256], [100, -230], [118, -130], [112, -20], [50, -20], [70, -140]]), C.kurtaS, { boil: .4 });
      for (let k = 0; k < 5; k++) dot(-60 + k * 30, -52, 4, C.dup);
    }
  });
  stroke([[-104, -48], [0, -40], [104, -48]], 5, { line: C.dup });
  // dupatta over shoulder
  shape(spline([[-60, -246], [20, -240], [86, -200], [78, -90], [56, -92], [50, -190], [-10, -214]]), { fill: C.dup, lw: 6, shade: () => fillOnly(rect(40, -250, 60, 200), C.dupS, { boil: .3 }) });
  push(); translate(0, -306 + (P.headDy || 0)); rotate(P.headTilt ?? 0);
  mummyHead(P);
  pop();
  const hpF = drawArm(shF, armF, C.kurta, C.muSkin, .55, 17);
  for (const k of [0, 1, 2]) { const hp = [shF[0] + armF.h[0], shF[1] + armF.h[1]]; dot(hp[0] - 4 + k * 3 - 3, hp[1] - 20 - k * 3, 4, '#ffd95a'); }
  if (P.holdF) P.holdF(hpF);
  pop();
  pop();
}
function mummyHead(P) {
  shape(ell(0, -96, 40, 40, 24), { fill: C.muHair, lw: 6 });                   // bun
  for (const sx of [-1, 1]) { shape(ell(sx * 86, 10, 14, 20, 16), { fill: C.muSkin, lw: 6 }); dot(sx * 88, 36, 5, '#ffd95a'); }
  shape(ell(0, 0, 88, 86, 60), { fill: C.muSkin, lw: 7, shade: () => fillOnly(ell(46, 30, 60, 70, 30), C.muSkinS, { boil: .3 }) });
  shape(spline([[-88, 4], [-84, -50], [-40, -86], [0, -92], [40, -86], [84, -50], [88, 4], [60, -42], [10, -58], [-50, -42]]), { fill: C.muHair, lw: 6 });
  stroke([[-30, -84], [10, -72], [50, -60]], 4, { line: '#cfc7d4' });                // grey streak
  dot(0, -42, 5, '#e0314b');                                                       // bindi
  const br = P.brow ?? 0, look = P.look || [0, 0], lid = P.blink ? 1 : (P.lid ?? .35);
  stroke([[-62, -34 - br * 6 + 4], [-14, -38 - br * 12 - (P.browL || 0)]], 7); stroke([[62, -34 - br * 6 + 4], [14, -38 - br * 12 - (P.browR || 0)]], 7);
  for (const ex of [-37, 37]) {
    eye(ex, -4, 22, 24, { lid, look, pupil: P.pupil ?? 4.6, skin: C.muSkin, lw: 5, jitter: P.jit || 0, closed: P.eyesShut });
    shape(ell(ex, -4, 32, 32, 32), { line: C.frame, lw: 7, stroke: true });
  }
  stroke([[-4, -6], [4, -6]], 7, { line: C.frame });
  shape(ell(0, 28, 10, 8, 12), { fill: C.muSkinS, lw: 5 });
  const m = P.mouth || {};
  mouth(0, 56, 40, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? -.15, skew: m.skew || 0, lw: 5 });
}

// ---------- props ----------
export function dabba(x, y, w, h, { shade = 0, open = true, lw = 6 } = {}) {
  const cols = [['#cfd8dc', '#9fb0b8'], ['#e0e6e9', '#aebdc4'], ['#c9b79c', '#a08c6a']][shade % 3];
  shape(rr(x - w / 2, y - h, w, h, 12), { fill: cols[0], lw, shade: () => { fillOnly(rect(x + w * .1, y - h - 4, w * .5, h + 8), cols[1], { boil: .3 }); } });
  stroke([[x - w / 2 + 4, y - h * .62], [x + w / 2 - 4, y - h * .62]], 3); stroke([[x - w / 2 + 4, y - h * .3], [x + w / 2 - 4, y - h * .3]], 3);
  shape(ell(x, y - h, w / 2, 11, 20), { fill: open ? '#3a2d33' : cols[0], lw: 5 });
}
export function lid(x, y, rx, ry, a = 0, { knob = true, lw = 5, fill = '#d5dde1', mark = null } = {}) {
  push(); translate(x, y); rotate(a);
  shape(ell(0, 0, rx, ry, 28), { fill, lw, shade: () => fillOnly(ell(rx * .25, ry * .35, rx * .8, ry * .8, 20), '#a9b9c1', { boil: .3 }) });
  if (knob) shape(rr(-rx * .16, -ry * 2.1, rx * .32, ry * 1.6, 5), { fill: '#7b4a2d', lw: 4 });
  pop();
}
