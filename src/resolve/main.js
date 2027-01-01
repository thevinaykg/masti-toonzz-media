// Resolution Tracker — Spreadsheet Film grammar, vertical Short. Original work, drawn in code.
const cv = document.getElementById('c'), g = cv.getContext('2d'), W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;
const eo = u => 1 - Math.pow(1 - u, 3);
const back = u => { const c = 2.2; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const DUR = 34;
const LINES = await (await fetch('lines.json')).json();
const DURS = await (await fetch('voices/dur.json')).json();
const TXT = Object.fromEntries(LINES.map(l => [l.id, l.text]));
const T = { v1: .5, v2: 3.6, v3: 6.0, v4: 8.4, v5: 11.2, v6: 13.4, v7: 16.6, v8: 19.2, v9: 22.0, v10: 24.6, v11: 28.4 };
const INK = '#17120a', LIME = '#b8f25a', RED = '#e8382d', AMB = '#ffb21f', IND = '#2a2f6c', SHELL = '#dcdbd5', SHELL2 = '#f1f0eb', GRID = '#dad9d3';
const FONT = 'Inter, sans-serif';
const HAB = [['Gym 6 AM', 'legs'], ['No sugar', 'jamun'], ['Wake 5 AM', 'snooze x9'], ['Save \u20B910,000', 'SALE'], ['Learn guitar', 'hanger'], ['Chai x3 / day', '']];
const FORM = { v1: '=MOTIVATION(today)', v2: '=GYM(legs="ok")', v3: '=NO_SUGAR(gulab_jamun)', v4: '=WAKE(5:00, snooze*9)', v5: '=SAVE(10000, SALE)', v6: '=LEARN(guitar)', v7: '=MOTIVATION(today)', v8: '=SUM(Jan:Dec)', v9: '=COUNTIF(kept,"YES")', v10: '=CHAI(3)', v11: '=HAPPY.NEW.YEAR(2027)' };
const SEL = { v1: [1, 1], v2: [1, 2], v3: [2, 2], v4: [3, 2], v5: [4, 2], v6: [5, 2], v7: [1, 1], v8: [1, 1], v9: [6, 1], v10: [6, 1], v11: [6, 1] };
const FAIL = {}; ['v2', 'v3', 'v4', 'v5', 'v6'].forEach((k, i) => { FAIL[i] = T[k] + 1.0; });
const MOT = [[0, 0], [.9, 0], [1.6, 100], [FAIL[0], 100], [FAIL[0] + .4, 72], [FAIL[1], 72], [FAIL[1] + .4, 51], [FAIL[2], 51], [FAIL[2] + .4, 30], [FAIL[3], 30], [FAIL[3] + .4, 14], [FAIL[4], 14], [FAIL[4] + .4, 3], [40, 3]];
const mot = t => { for (let i = 1; i < MOT.length; i++) if (t <= MOT[i][0]) { const [a, va] = MOT[i - 1], [b, vb] = MOT[i]; return lerp(va, vb, eo(seg(t, a, b))); } return 3; };
const CHAI_T = T.v6 + 1.9;   // chai row fills across
// grid geometry
const GX = 60, AW = 260, CW = 96, Y0 = 285, RH = 118, ND = 7;
const cellX = d => GX + AW + d * CW, cellY = r => Y0 + RH * r;
const T_ENTER = k => T[k] + Math.min(1.2, FORM[k].length / 22) + .05;
// year view
const YB0 = T.v8 + .45, YB = []; for (let b = 0; b < 6; b++) { const arr = []; for (let i = 0; i < 364; i++) { let ok; if (b === 5) ok = true; else ok = i === 0 || hash(b * 999 + i * 1.7) < [.06, .03, .02, .04, .01][b]; arr.push(ok); } YB.push(arr); }
const blockXY = b => [60 + (b % 2) * 510, 330 + Math.floor(b / 2) * 265];
const CELL = 15.6;

function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function txt(s, x, y, size, weight = 600, col = INK, align = 'left', base = 'middle') { g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = base; g.fillText(s, x, y); }
function check(cx, cy, s, col = INK, lw = 9) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx - s * .5, cy + s * .02); g.lineTo(cx - s * .12, cy + s * .4); g.lineTo(cx + s * .55, cy - s * .38); g.stroke(); }
function cross(cx, cy, s, col = '#fff', lw = 9) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - s * .4, cy - s * .4); g.lineTo(cx + s * .4, cy + s * .4); g.moveTo(cx + s * .4, cy - s * .4); g.lineTo(cx - s * .4, cy + s * .4); g.stroke(); }

function cellDraw(r, d, t) {
  // r: 1..6 habit rows (index r-1), d: 0..6
  const h = r - 1, x = cellX(d), y = cellY(r);
  let st = 0, t0 = 0; // 0 empty, 1 ok, 2 fail
  if (d === 0) { t0 = .05 + h * .11; st = t >= t0 ? 1 : 0; }
  else if (h < 5) { t0 = FAIL[h] + (d - 1) * .09; st = t >= t0 ? 2 : (t >= .05 + h * .11 ? 0 : 0); }
  else { t0 = CHAI_T + (d - 1) * .13; st = t >= t0 ? 1 : 0; }
  g.fillStyle = '#fff'; g.fillRect(x, y, CW, RH);
  if (st) {
    const u = t - t0, pop = 1 + .14 * Math.sin(clamp(u / .22) * Math.PI), fl = u < .12;
    const cx = x + CW / 2, cy = y + RH / 2 - (st === 2 && HAB[h][1] && d === 1 ? 8 : 0);
    g.save(); g.translate(x + CW / 2, y + RH / 2); g.scale(pop, pop); g.translate(-(x + CW / 2), -(y + RH / 2));
    g.fillStyle = fl ? '#fff' : (st === 1 ? LIME : RED); g.fillRect(x, y, CW, RH);
    if (st === 1) check(cx, cy, 52, INK); else cross(cx, cy, 52, '#fff');
    if (st === 2 && d === 1 && HAB[h][1]) txt(HAB[h][1], x + CW / 2, y + RH - 20, 20, 700, '#fff', 'center');
    g.restore();
  }
  g.strokeStyle = st ? 'rgba(6,4,18,.42)' : GRID; g.lineWidth = 1.5; g.strokeRect(x, y, CW, RH);
}
function sheet(t) {
  // column headers
  g.fillStyle = SHELL; g.fillRect(0, 240, W, 45); g.fillRect(0, 285, GX, RH * 7);
  const letters = 'ABCDEFGH';
  for (let c = 0; c <= ND; c++) { const x = c === 0 ? GX : cellX(c - 1), w = c === 0 ? AW : CW; txt(letters[c], x + w / 2, 263, 22, 600, '#6b6a63', 'center'); g.strokeStyle = '#b5b4ad'; g.lineWidth = 1.5; g.strokeRect(x, 240, w, 45); }
  for (let r = 0; r < 7; r++) { txt(String(r + 1), GX / 2, cellY(r) + RH / 2, 22, 600, '#6b6a63', 'center'); g.strokeStyle = '#b5b4ad'; g.strokeRect(0, cellY(r), GX, RH); }
  // header row
  g.fillStyle = IND; g.fillRect(GX, Y0, AW, RH); txt('RESOLUTION', GX + 22, Y0 + RH / 2, 27, 800, '#fff');
  for (let d = 0; d < ND; d++) { g.fillStyle = IND; g.fillRect(cellX(d), Y0, CW, RH); txt('Jan', cellX(d) + CW / 2, Y0 + 40, 22, 500, '#c7c9ee', 'center'); txt(String(d + 1), cellX(d) + CW / 2, Y0 + 80, 40, 800, '#fff', 'center'); g.strokeStyle = 'rgba(255,255,255,.25)'; g.strokeRect(cellX(d), Y0, CW, RH); }
  for (let r = 1; r <= 6; r++) {
    g.fillStyle = '#fff'; g.fillRect(GX, cellY(r), AW, RH); g.strokeStyle = GRID; g.lineWidth = 1.5; g.strokeRect(GX, cellY(r), AW, RH);
    txt(HAB[r - 1][0], GX + 20, cellY(r) + RH / 2, 31, 700, INK);
    for (let d = 0; d < ND; d++) cellDraw(r, d, t);
  }
}
function yearView(t, alpha) {
  const dim = seg(t, T.v9 - .1, T.v9 + .4) * (1 - seg(t, T.v10 + 1.6, T.v10 + 2.0) * 0);
  let painted = 0;
  for (let b = 0; b < 6; b++) {
    const [bx, by] = blockXY(b), chai = b === 5, a = alpha * (chai ? 1 : 1 - .72 * dim);
    g.globalAlpha = a;
    txt(HAB[b][0], bx, by - 22, 30, 800, INK);
    for (let i = 0; i < 364; i++) {
      const col = i % 28, row = Math.floor(i / 28), tt = YB0 + i / 364 * 1.5 + (b % 2) * .06 + Math.floor(b / 2) * .05, u = t - tt;
      const x = bx + col * CELL, y = by + row * CELL;
      g.fillStyle = '#fff'; g.fillRect(x, y, CELL, CELL);
      if (u >= 0) { painted++; g.fillStyle = u < .1 ? '#fff' : (YB[b][i] ? LIME : RED); g.fillRect(x, y, CELL, CELL); }
      g.strokeStyle = u >= 0 ? 'rgba(6,4,18,.42)' : GRID; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, CELL, CELL);
    }
    if (chai) {
      const hero = seg(t, T.v10 + .3, T.v10 + .6);
      if (hero > 0) { g.globalAlpha = alpha; g.strokeStyle = INK; g.lineWidth = 7; g.setLineDash([16, 10]); g.lineDashOffset = -t * 60; g.strokeRect(bx - 8, by - 8, 28 * CELL + 16, 13 * CELL + 16); g.setLineDash([]); }
    }
  }
  g.globalAlpha = 1;
  return painted;
}
function shell(t, formKey, typedLen, enterFlash, painted) {
  g.fillStyle = SHELL2; g.fillRect(0, 0, W, H);
  // title bar
  g.fillStyle = SHELL; g.fillRect(0, 110, W, 60); g.strokeStyle = '#b5b4ad'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 170); g.lineTo(W, 170); g.stroke();
  txt('resolutions_2027.sheet', 30, 140, 28, 700, INK);
  for (let i = 0; i < 3; i++) { g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(W - 150 + i * 42, 128, 24, 24); }
  // formula bar
  g.fillStyle = '#fff'; g.fillRect(0, 170, W, 70); g.strokeStyle = '#b5b4ad'; g.beginPath(); g.moveTo(0, 240); g.lineTo(W, 240); g.stroke();
  const sel = SEL[formKey] || [1, 1];
  rr(20, 182, 120, 46, 6); g.fillStyle = SHELL2; g.fill(); g.strokeStyle = '#b5b4ad'; g.lineWidth = 2; g.stroke();
  txt('BCDEFGH'[sel[1] - 1 + 0] + (sel[0] + 1), 80, 206, 27, 700, INK, 'center');
  txt('fx', 172, 206, 30, 800, IND);
  const f = FORM[formKey] || '', s = f.slice(0, typedLen), caret = Math.floor(t * 4) % 2 === 0 && typedLen < f.length + 6;
  txt(s + (caret ? '|' : ''), 215, 206, 34, 600, INK);
  if (enterFlash > 0) { g.fillStyle = `rgba(184,242,90,${enterFlash * .5})`; g.fillRect(200, 176, W - 220, 58); }
  // bottom shell: sheet tabs + status
  g.fillStyle = SHELL; g.fillRect(0, 1545, W, 60); g.strokeStyle = '#b5b4ad'; g.beginPath(); g.moveTo(0, 1545); g.lineTo(W, 1545); g.stroke();
  rr(24, 1553, 150, 44, 8); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#b5b4ad'; g.stroke(); txt('2027 plan', 99, 1576, 24, 700, INK, 'center');
  txt('Reality', 240, 1576, 24, 500, '#6b6a63', 'center');
  txt(painted ? `Cells painted: ${painted.toLocaleString('en-US')}` : 'Ready', W - 30, 1576, 24, 600, '#6b6a63', 'right');
  txt('@AI_MastiToonz', 40, 1680, 28, 600, '#8b8a82');
}
function bigCell(t) {
  const x = 60, y = 1140, w = 932, h = 200, yv = t >= T.v9 - .05;
  const shake = (t > T.v7 - .05 && t < T.v7 + .5) ? 1 : 0, f = Math.floor(t * 24);
  const sx = shake ? (hash(f) - .5) * 14 : 0, sy = shake ? (hash(f + 5) - .5) * 14 : 0;
  g.save(); g.translate(sx, sy);
  const v = Math.round(mot(t));
  const u = clamp(v / 100);
  const col = u > .5 ? `rgb(${Math.round(lerp(255, 120, (u - .5) * 2))},${Math.round(lerp(170, 190, (u - .5) * 2))},40)` : `rgb(${Math.round(lerp(232, 255, u * 2))},${Math.round(lerp(56, 170, u * 2))},${Math.round(lerp(45, 40, u * 2))})`;
  g.fillStyle = yv ? INK : '#fff'; g.fillRect(x, y, w, h); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(x, y, w, h);
  if (!yv) { txt('MOTIVATION', x + 30, y + 52, 34, 800, '#6b6a63'); txt('today', x + 30, y + 100, 28, 500, '#8b8a82'); txt(v + '%', x + w - 40, y + h / 2 + 6, 150, 900, col, 'right'); g.fillStyle = '#e8e7e0'; g.fillRect(x + 30, y + 140, 340, 26); g.fillStyle = col; g.fillRect(x + 30, y + 140, 340 * u, 26); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x + 30, y + 140, 340, 26); }
  else {
    const pk = 1 + .12 * Math.sin(seg(t, T.v9, T.v9 + .3) * Math.PI);
    txt('RESOLUTIONS KEPT', x + 30, y + 60, 34, 800, '#c7c9ee'); txt('out of six', x + 30, y + 110, 28, 500, '#8b8a82');
    g.save(); g.translate(x + w - 40, y + h / 2 + 6); g.scale(pk, pk); txt('1 / 6', 0, 0, 150, 900, LIME, 'right'); g.restore();
  }
  g.restore();
}
function subs(t) {
  let id = null; for (const k of Object.keys(T)) { if (t >= T[k] - .05 && t < T[k] + DURS[k] + .6) id = k; }
  if (!id) return;
  const s = TXT[id], x = 60, y = 1372, w = 932, h = 140;
  g.font = `800 46px ${FONT}`;
  const words = s.split(' '); let l1 = s, l2 = '';
  if (g.measureText(s).width > w - 60) { let best = 0; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '); if (g.measureText(a).width <= w - 60) best = i; } l1 = words.slice(0, best).join(' '); l2 = words.slice(best).join(' '); }
  const u = back(seg(t, T[id] - .05, T[id] + .15));
  g.save(); g.translate(x + w / 2, y + h / 2); g.scale(lerp(.92, 1, u), lerp(.92, 1, u)); g.translate(-(x + w / 2), -(y + h / 2));
  g.fillStyle = '#fff3a8'; g.fillRect(x, y, w, h); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x, y, w, h);
  g.fillStyle = RED; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 34, y); g.lineTo(x, y + 34); g.closePath(); g.fill();
  if (l2) { txt(l1, x + w / 2, y + 48, 46, 800, INK, 'center'); txt(l2, x + w / 2, y + 100, 46, 800, INK, 'center'); } else txt(l1, x + w / 2, y + h / 2, 46, 800, INK, 'center');
  g.restore();
}
function selBox(t, key) {
  if (t > T.v8 - .2) return;
  const [r, c] = SEL[key]; if (r === undefined) return;
  const x = cellX(c - 1), y = cellY(r);
  g.save(); g.strokeStyle = INK; g.lineWidth = 7; g.setLineDash([14, 9]); g.lineDashOffset = -t * 50; g.strokeRect(x + 2, y + 2, CW - 4, RH - 4); g.setLineDash([]);
  g.fillStyle = INK; g.fillRect(x + CW - 10, y + RH - 10, 16, 16); g.restore();
}
function hook(t) {
  if (t > 3.1) return;
  const a = 1 - seg(t, 2.7, 3.1), u = back(seg(t, 0, .25));
  g.save(); g.globalAlpha = a; g.translate(540, 700); g.rotate(-.04); g.scale(lerp(.6, 1, u), lerp(.6, 1, u));
  g.fillStyle = '#fff3a8'; g.fillRect(-470, -130, 940, 260); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(-470, -130, 940, 260);
  g.fillStyle = RED; g.beginPath(); g.moveTo(-470, -130); g.lineTo(-400, -130); g.lineTo(-470, -60); g.closePath(); g.fill();
  txt('MY 2027 RESOLUTIONS', 0, -48, 66, 900, INK, 'center'); txt('Day 1  vs  Day 365', 0, 50, 88, 900, RED, 'center');
  g.restore();
}
function endCard(t) {
  const a0 = T.v11 + 1.0; if (t < a0) return; const u = back(seg(t, a0, a0 + .4));
  g.save(); g.translate(540, 780); g.scale(lerp(.7, 1, u), lerp(.7, 1, u)); g.globalAlpha = clamp(u * 2);
  g.fillStyle = INK; g.fillRect(-480, -230, 960, 460); g.strokeStyle = LIME; g.lineWidth = 8; g.strokeRect(-470, -220, 940, 440);
  txt('HAPPY NEW YEAR', 0, -120, 84, 900, LIME, 'center'); txt('2027', 0, -20, 130, 900, AMB, 'center');
  txt('Masti Toonzzz', 0, 90, 58, 800, '#fff', 'center'); txt('Subscribe for daily laughs', 0, 160, 44, 600, '#c7c9ee', 'center');
  g.restore();
}
function render(t) {
  // which beat drives formula bar
  let key = 'v1'; for (const k of Object.keys(T)) if (t >= T[k]) key = k;
  if (t < T.v1) key = 'v1';
  const f = FORM[key], tt = Math.max(0, t - (t < T.v1 ? 0 : T[key]) ), tStart = key === 'v1' ? 0 : T[key];
  const typed = Math.floor((t - tStart) * 22), ent = T_ENTER(key) - 0 + (key === 'v1' ? -T.v1 : 0);
  const enterT = key === 'v1' ? .9 : T_ENTER(key);
  const ef = clamp(1 - (t - enterT) / .3) * (t >= enterT ? 1 : 0);
  const typedLen = t >= enterT ? f.length : clamp(typed, 0, f.length);
  const yAlpha = seg(t, T.v8 - .05, T.v8 + .45);
  let painted = 0;
  if (t < YB0) painted = Math.round(7 * 6 * 0 + 0); 
  shell(t, key, typedLen, ef, 0);
  // sheet or year view
  if (yAlpha < 1) {
    const s = lerp(1, .55, eo(yAlpha));
    g.save(); g.globalAlpha = 1 - yAlpha; g.translate(540, 700); g.scale(s, s); g.translate(-540, -700); g.beginPath(); g.rect(0, 240, W, 880); g.clip(); sheet(t); selBox(t, key); g.restore();
  }
  if (yAlpha > 0) {
    const s = lerp(1.5, 1, eo(yAlpha));
    g.save(); g.translate(540, 700); g.scale(s, s); g.translate(-540, -700); painted = yearView(t, yAlpha); g.restore();
    g.fillStyle = SHELL2; g.fillRect(0, 1545, W, 60); g.fillStyle = SHELL; g.fillRect(0, 1545, W, 60); g.strokeStyle = '#b5b4ad'; g.beginPath(); g.moveTo(0, 1545); g.lineTo(W, 1545); g.stroke();
    rr(24, 1553, 150, 44, 8); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#b5b4ad'; g.stroke(); txt('2027 plan', 99, 1576, 24, 700, INK, 'center'); txt('Reality', 240, 1576, 24, 500, '#6b6a63', 'center');
    txt(`Cells painted: ${painted.toLocaleString('en-US')}`, W - 30, 1576, 24, 600, '#6b6a63', 'right');
  }
  bigCell(t); subs(t); hook(t); endCard(t);
  if (t < .06) { g.fillStyle = '#000'; g.globalAlpha = 1 - t / .06; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  if (t > DUR - .2) { g.fillStyle = '#000'; g.globalAlpha = (t - (DUR - .2)) / .2; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}
// ---- sound events
const EV = [];
for (const k of Object.keys(T)) EV.push({ t: T[k], type: 'vo', id: k });
for (const k of Object.keys(T)) {
  const f = FORM[k], t0 = k === 'v1' ? 0 : T[k], te = k === 'v1' ? .9 : T_ENTER(k);
  for (let i = 0; i < f.length; i++) { const tk = t0 + i / 22; if (tk < te) EV.push({ t: tk, type: 'key', g: .6 + .4 * hash(i + t0) }); }
  EV.push({ t: te, type: 'enter' });
}
for (let r = 0; r < 6; r++) EV.push({ t: .05 + r * .11, type: 'pop', n: r });
for (let h = 0; h < 5; h++) for (let d = 1; d < 7; d++) EV.push({ t: FAIL[h] + (d - 1) * .09, type: d === 1 ? 'bonk' : 'tick', n: d, g: d === 1 ? 1 : .6 });
for (let d = 1; d < 7; d++) EV.push({ t: CHAI_T + (d - 1) * .13, type: 'pop', n: d + 1 });
for (let i = 0; i < 30; i++) EV.push({ t: YB0 + i / 30 * 1.5, type: 'blip', n: i });
EV.push({ t: MOT[2][0] - .7, type: 'count' });
EV.push({ t: T.v7, type: 'wah' }); EV.push({ t: T.v8 - .05, type: 'whoosh' });
EV.push({ t: T.v9 + .05, type: 'stab' }); EV.push({ t: T.v10 + .3, type: 'ding' });
EV.push({ t: T.v11 + 1.0, type: 'fan' });
EV.sort((a, b) => a.t - b.t);
window.render = render; window.DUR = DUR; window.EV = EV; window.TEXTS = () => [];
await document.fonts.load('800 40px Inter'); await document.fonts.load('600 30px Inter');
window.READY = true;
