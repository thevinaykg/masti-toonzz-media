// story.js — timeline & data shared by picture and sound
import { hash } from '/core/lib.js';
export const DUR = 40;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const VO = { c1: 2.0, m1: 3.9, c2: 7.0, m2: 9.0, c3: 11.7, m3: 12.6, c4: 13.7, m4: 14.6, c5: 15.7, m5: 16.7, m6a: 17.6, m6b: 18.2, m6c: 18.75, c6: 20.2, m7: 24.6, m8: 27.3, m9: 32.4, c7: 33.8, m10: 36.4 };
// [t0, t1, kind, cx, cy, z0, z1]   kind: 'w' world camera, 't1' 't2' 't3' insert closeups
export const SHOTS = [
  [0, 2.0, 'w', 540, 960, 1.0, 1.0],
  [2.0, 3.9, 'w', 330, 1040, 1.9, 2.05],
  [3.9, 7.0, 'w', 760, 1040, 1.9, 2.05],
  [7.0, 9.0, 'w', 330, 1040, 2.0, 2.1],
  [9.0, 11.4, 'w', 760, 1040, 2.0, 2.1],
  [11.4, 12.6, 't1'], [12.6, 13.6, 'w', 760, 1040, 2.0, 2.0],
  [13.6, 14.6, 't2'], [14.6, 15.6, 'w', 760, 1040, 2.2, 2.2],
  [15.6, 16.65, 't3'], [16.65, 17.55, 'w', 760, 1040, 2.4, 2.4],
  [17.55, 18.15, 'w', 760, 1040, 1.5, 1.5],
  [18.15, 18.7, 'w', 760, 1040, 2.0, 2.0],
  [18.7, 19.3, 'w', 760, 1040, 2.6, 2.6],
  [19.3, 20.1, 'w', 540, 960, 1.0, 1.0],
  [20.1, 22.55, 'w', 300, 1100, 2.0, 2.1],
  [22.55, 24.6, 'w', 760, 1040, 1.3, 2.3],
  [24.6, 27.0, 'w', 760, 1040, 2.0, 2.15],
  [27.0, 28.8, 'w', 760, 1040, 2.3, 2.3],
  [28.8, 30.5, 'w', 540, 960, 1.0, 1.0],
  [30.5, 32.3, 'w', 480, 1000, 1.9, 1.9],
  [32.3, 33.7, 'w', 760, 1040, 2.0, 2.0],
  [33.7, 36.3, 'w', 440, 1000, 1.7, 1.8],
  [36.3, 37.5, 'w', 760, 1040, 2.0, 2.1],
  [37.5, DUR, 'w', 540, 960, 1.0, 1.0],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];

// Avalanche items (deterministic). Cupboard mouth around x 120..560, y 480..880. Pile centre x=330.
export const G = 2600, FLOORY = 1650;
export const ITEMS = [];
for (let i = 0; i < 44; i++) {
  const kind = i % 3 === 2 ? 'lid' : 'dabba';
  const h = k => hash(i * 7.31 + k * 3.7);
  const ts = .32 + i * .028 + h(1) * .06;
  const x0 = 130 + h(2) * 420, y0 = 520 + h(3) * 300;
  const xl = 330 + (h(4) - .5) * 560, mound = 330 * Math.exp(-Math.pow((xl - 330) / 210, 2));
  const yl = FLOORY - mound * (.25 + .75 * h(5)) - (kind === 'dabba' ? 40 : 10);
  const T = Math.sqrt(2 * (yl - y0) / G);
  const size = kind === 'dabba' ? [100 + h(6) * 70, 74 + h(7) * 50] : [55 + h(6) * 35, 12 + h(7) * 5];
  ITEMS.push({ kind, ts, x0, y0, xl, yl, T, vx: (xl - x0) / T, size, spin: (h(8) - .5) * 10, rest: (h(9) - .5) * (kind === 'dabba' ? .7 : .5), shade: Math.floor(h(10) * 3) });
}
// Flying lids in the "No." montage (screen-world coordinates around Mummy)
export const FLY = [];
for (let k = 0; k < 9; k++) FLY.push({ t0: 17.6 + k * .19, y: 900 + hash(k * 3.1) * 420, r: 50 + hash(k * 1.7) * 40, spin: 14 + hash(k) * 10, from: k % 2 ? 1180 : 420, to: k % 2 ? 420 : 1180 });

// Sound events (foley) — exported to window.EV
export function foley() {
  const E = [];
  E.push({ t: .0, type: 'rumble', d: .3 });
  for (const it of ITEMS) {
    const tl = it.ts + it.T;
    E.push({ t: tl, type: it.kind === 'dabba' ? 'clang' : 'lidclatter', g: it.kind === 'dabba' ? .5 + it.size[0] / 300 : .35, f: 1 + hash(it.ts * 9) * .5 });
  }
  E.push({ t: .3, type: 'crash', g: 1 });
  E.push({ t: 1.6, type: 'thud' }); E.push({ t: 2.0, type: 'plink' });
  E.push({ t: 11.75, type: 'bigclang' }); E.push({ t: 12.0, type: 'ring' });
  E.push({ t: 13.9, type: 'plinkin' });
  E.push({ t: 15.85, type: 'clack' }); E.push({ t: 16.05, type: 'rattle' });
  for (const f of FLY) E.push({ t: f.t0 + .1, type: 'whoosh', g: .6 });
  for (let t = 22.6; t < 30.4; t += 1) E.push({ t, type: 'tick' });
  for (let k = 0; k < 7; k++) E.push({ t: 30.6 + k * (.45 - k * .05), type: 'tink', g: .4 + k * .08 });
  E.push({ t: 31.4, type: 'whoosh', g: .5 });
  E.push({ t: 31.87, type: 'click' }); E.push({ t: 31.9, type: 'ting' });
  E.push({ t: 33.9, type: 'blip' });
  for (const t of [37.6, 38.1, 38.6, 39.1]) E.push({ t, type: 'pop' });
  return E;
}
export const CREDITS = ['Original score & foley synthesized in code (numpy) · Voices: Kokoro TTS (Apache-2.0)', 'Fonts: Baloo 2, Titan One — Google Fonts, SIL OFL 1.1', 'Style grammar inspired by adult-swim-era sci-fi sitcom cartoons (Lemo-Opuscar, Apache-2.0)'];
