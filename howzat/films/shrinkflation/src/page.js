
// ---------- the packet ----------
const BT = 483, CZ = 510, BZ = 1034, BB = 1061, XL = 122, XR = 478, BUL = 17;
const bulge = y => Math.sin(Math.PI * clamp((y - CZ) / (BZ - CZ)));
const xl = y => XL - BUL * bulge(y), xr = y => XR + BUL * bulge(y);
const L0 = 772, LC = 913;                        // chips level: today's "aadha hawa", then after the cut (17 g → 8 g)
const bump = (x, L) => L - 7 - 6 * Math.sin(x / 21 + 0.7) - 4 * Math.sin(x / 8.3 + 2.1);
function chipsPoly(L, inset = 5, bottom = BZ - 5) {
  const P = [];
  for (let x = xl(L) + inset; x <= xr(L) - inset; x += 6) P.push([x, bump(x, L)]);
  for (let y = L; y <= bottom; y += 18) P.push([xr(y) - inset, y]);
  P.push([xr(bottom) - inset, bottom], [xl(bottom) + inset, bottom]);
  for (let y = bottom; y >= L; y -= 18) P.push([xl(y) + inset, y]);
  return P;
}
function pileTop(L) { const P = []; for (let x = xl(L) + 7; x <= xr(L) - 7; x += 5) P.push([x, bump(x, L) + 1]); return P; }
function zig(x0, x1, y, a, step) { const P = []; let k = 0; for (let x = x0; x <= x1 + 0.1; x += step, k++) P.push([x, y + (k % 2 ? a : -a)]); return P; }
function tagPoly(cx, cy, rot) {
  const P = [[-62, -9], [-46, -37], [60, -37], [60, 37], [-46, 37], [-62, 9]];
  const c = Math.cos(rot), s = Math.sin(rot); return P.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
}
function tagHole(cx, cy, rot) { const c = Math.cos(rot), s = Math.sin(rot); return [cx - 44 * c, cy - 44 * s]; }
function runner(x, y, t0) {   // a tiny pencil customer running off to the right (feet at y)
  const d = 0.07;
  circleStroke(x + 12, y - 86, 13, { w: 2.2, a0: -2.2 }, t0, d);
  let t = t0 + d;
  t = PEN([[x + 7, y - 72], [x + 2, y - 54], [x - 3, y - 36]], { w: 2.4, ta: 0.1, tb: 0.1, wob: 0.3 }, t, d * 0.7);
  t = PEN([[x - 3, y - 36], [x + 14, y - 20], [x + 8, y - 1]], { w: 2.2, ta: 0.1, tb: 0.2, wob: 0.3 }, t, d * 0.6);
  t = PEN([[x - 3, y - 36], [x - 14, y - 18], [x - 32, y - 12]], { w: 2.2, ta: 0.1, tb: 0.2, wob: 0.3 }, t, d * 0.6);
  t = PEN([[x + 5, y - 63], [x + 20, y - 52], [x + 30, y - 64]], { w: 2.0, ta: 0.1, tb: 0.2, wob: 0.3 }, t, d * 0.5);
  t = PEN([[x + 5, y - 63], [x - 9, y - 52], [x - 20, y - 42]], { w: 2.0, ta: 0.1, tb: 0.2, wob: 0.3 }, t, d * 0.5);
  return t;
}

const CUE = {}; let VOC = null, CAM = [], DYN = [], SFX = [];
let TOPEDGE = null, TITLE = null;
function buildPage() {
  R = mulberry(20261214);
  // ================= S1 "Chips ka packet khola... aadha toh HAWA!" (0–3.0 s) =================
  PEN([[XL - 6, BT - 2], [XL - 6, BB + 2]], { layer: 'light', w: 1.3, p: 0.5 }, 0.0, 0.05);
  PEN([[XR + 6, BT - 2], [XR + 6, BB + 2]], { layer: 'light', w: 1.3, p: 0.5 }, 0.05, 0.05);
  PEN([[300, BT - 30], [300, BB + 30]], { layer: 'light', w: 1.2, p: 0.45 }, 0.10, 0.04);
  const te = EL.length; PEN([[116, BT + 2], [210, BT - 1], [300, BT + 1], [390, BT - 2], [484, BT]], { w: 2.8, ta: 0.04, tb: 0.06, wob: 0.6 }, 0.14, 0.40);
  TOPEDGE = EL[te];
  PEN(zig(118, 482, CZ, 6, 13), { w: 2.0, smooth: false, ta: 0.05, tb: 0.05, wob: 0.3, p: 0.9 }, 0.56, 0.16);
  const lside = [[116, BT]], rside = [[484, BT]];
  for (let y = CZ; y <= BZ; y += 22) { lside.push([xl(y), y]); rside.push([xr(y), y]); }
  lside.push([xl(BZ), BZ], [116, BB]); rside.push([xr(BZ), BZ], [484, BB]);
  PEN(lside, { w: 2.8, ta: 0.04, tb: 0.06, wob: 0.6 }, 0.74, 0.16);
  PEN(rside, { w: 2.8, ta: 0.04, tb: 0.06, wob: 0.6 }, 0.92, 0.15);
  PEN([[116, BB + 1], [220, BB - 1], [330, BB + 1], [484, BB - 1]], { w: 2.6, ta: 0.05, tb: 0.06 }, 1.08, 0.04);
  PEN(zig(118, 482, BZ, 6, 13), { w: 2.0, smooth: false, ta: 0.05, tb: 0.05, wob: 0.3, p: 0.9 }, 1.12, 0.0001);
  // "khola...": the top torn open (coral), a flap lifted at the corner
  CUE.tear = 1.14;
  PEN(zig(128, 470, BT + 14, 5, 11).map(([x, y], i) => [x, y + (i % 3 ? 0 : 2)]), { layer: 'coral', w: 3.6, smooth: false, ta: 0.05, tb: 0.08, wob: 0.4, kind: 'pencil' }, 1.14, 0.14);
  PEN([[438, BT + 12], [452, BT - 22], [482, BT - 40], [496, BT - 30]], { w: 2.4, ta: 0.05, tb: 0.2, wob: 0.4 }, 1.30, 0.07);
  PEN([[496, BT - 30], [488, BT - 4], [484, BT + 12]], { w: 2.2, ta: 0.05, tb: 0.2, wob: 0.4 }, 1.37, 0.05);
  // a plain name, no brand
  TXT('CHIPS', 232, CZ + 56, 52, { f: 'CB', k: 0.82, jit: 0.4 }, 1.44, 0.30);
  BLOB([[116, BT], [484, BT - 1], [484, CZ + 6], [116, CZ + 6]], C.bag, { dx: 7, dy: 5, a: 0.88, ang: -0.3, sp: 9 }, 1.78, 0.10);
  BLOB([[116, BZ - 6], [484, BZ - 6], [484, BB + 1], [116, BB + 2]], C.bag, { dx: 7, dy: 5, a: 0.88, ang: -0.3, sp: 9 }, 1.90, 0.10);
  // "aadha toh HAWA!": the chips pile, line first (a few chips), then colour, only in the lower half
  const chipsPos = [[170, 800], [236, 812], [318, 796], [400, 808], [452, 830], [196, 852], [286, 860], [372, 856], [150, 898], [430, 888], [242, 900], [340, 900],
    [178, 948], [272, 958], [362, 944], [440, 962], [214, 1002], [318, 1006], [408, 1000]];
  CUE.chips = chipsPos;
  let t = 2.06;
  PEN(pileTop(L0), { w: 1.9, ta: 0.05, tb: 0.05, wob: 0.4, p: 0.9 }, t, 0.12); t += 0.13;
  chipsPos.forEach(([x, y], i) => { const a0 = rnd(0, TAU), rot = rnd(-0.6, 0.6);
    PEN(ell(x, y, rnd(15, 22), rnd(6, 9), rot, a0, a0 + Math.PI * 1.65, 18), { w: 1.6, ta: 0.15, tb: 0.25, wob: 0.3, p: 0.85 }, t, 0.016); t += 0.017; });
  const chips0 = chipsPoly(L0);
  BLOB(chips0, C.chips, { dx: 7, dy: 5, a: 0.92, ang: -0.55, sp: 10 }, 2.52, 0.28);
  BLOB(chipsPoly(L0 + 120, 5).map(([x, y]) => [x, y]).filter(() => true), C.chipsDk, { dx: 11, dy: 8, a: 0.36, amp: 1.2, ang: -0.55, sp: 11 }, 2.80, 0.08);
  // the air: light pencil curls above the chips, and the note
  [[180, 735], [410, 728], [362, 618]].forEach(([x, y], i) => {
    const Q = []; for (let k = 0; k <= 14; k++) { const a = k / 14 * TAU * 1.2; Q.push([x + k * 3.4 + Math.cos(a) * 9, y + Math.sin(a) * 7]); }
    PEN(Q, { layer: 'light', w: 1.6, p: 0.7, ta: 0.2, tb: 0.3, wob: 0.3 }, 2.62 + i * 0.05, 0.05); });
  TXT('HAWA!', 206, 700, 86, { f: 'CB', k: 0.86, jit: 0.4 }, 2.78, 0.34);

  // ================= S2 "Daam wahi 5 rupaye... par maal kam." (3.5–5.7 s) =================
  const T1 = [578, 572, 0.14], h1 = tagHole(...T1);
  PEN([[478, BT + 6], [520, BT + 40], [h1[0], h1[1]]], { w: 1.8, ta: 0.05, tb: 0.05, wob: 0.5, p: 0.85 }, 3.55, 0.12);
  const tag1 = tagPoly(...T1);
  PEN(tag1.concat([tag1[0], tag1[1]]), { w: 2.4, smooth: false, ta: 0.04, tb: 0.04, wob: 0.5 }, 3.70, 0.20);
  circleStroke(h1[0], h1[1], 6, { w: 1.8, wob: 0.2 }, 3.91, 0.04);
  BLOB(tag1, C.sage, { dx: 7, dy: 5, a: 0.85, ang: 0.2, sp: 9, holes: [ell(h1[0], h1[1], 7, 7, 0, 0, TAU, 12)] }, 3.97, 0.14);
  TXT('₹5', 560, 596, 62, { f: 'CB', k: 0.88, jit: 0.3, rot: 0.14 }, 4.20, 0.26);
  circleStroke(589, 578, 46, { layer: 'coral', w: 3.2, ry: 36, rot: 0.14, a0: -2.6 }, 4.52, 0.16);
  CUE.down = 5.06;
  arrow([[528, 700], [532, 760], [530, 830], [526, 880]], { w: 4.6, head: 20 }, 5.06, 0.30);
  TXT('maal kam', 548, 842, 40, { f: 'CM', k: 0.82 }, 5.36, 0.26);

  // ================= S3 "6 rupaye kiya toh log bhaagenge." (6.2–8.0 s) =================
  PEN([[648, 556], [670, 552], [694, 554]], { layer: 'light', w: 1.6, p: 0.7 }, 6.20, 0.06);
  PEN([[684, 546], [695, 554], [684, 563]], { layer: 'light', w: 1.6, p: 0.7, smooth: false }, 6.27, 0.03);
  const T2 = [770, 560, -0.06], tag2 = tagPoly(...T2), h2_ = tagHole(...T2);
  PEN(tag2.concat([tag2[0], tag2[1]]), { w: 2.4, smooth: false, ta: 0.04, tb: 0.04, wob: 0.5 }, 6.32, 0.20);
  circleStroke(h2_[0], h2_[1], 6, { w: 1.8, wob: 0.2 }, 6.53, 0.04);
  TXT('₹6?', 742, 584, 60, { f: 'CB', k: 0.88, jit: 0.3, rot: -0.06 }, 6.60, 0.30);
  CUE.run = 7.20;
  t = 7.20; [[720, 740], [826, 746], [930, 738]].forEach(([x, y]) => { t = runner(x, y, t); });
  [[720, 740], [826, 746], [930, 738]].forEach(([x, y], i) => [-74, -52, -30].forEach((dy, k) =>
    PEN([[x - 40 - k * 4, y + dy], [x - 64 - k * 4, y + dy + 1]], { w: 1.6, ta: 0.2, tb: 0.3, wob: 0.2, p: 0.8 }, t + (i * 3 + k) * 0.012, 0.012)));
  CUE.cross = 7.76;
  PEN([[722, 524], [830, 600]], { layer: 'coral', w: 4.8, ta: 0.05, tb: 0.1, wob: 0.5, kind: 'pencil' }, 7.76, 0.08);
  PEN([[826, 520], [716, 604]], { layer: 'coral', w: 4.8, ta: 0.05, tb: 0.1, wob: 0.5, kind: 'pencil' }, 7.86, 0.08);

  // ================= S4 "Toh company chupke se gram kaatti hai." (8.7–10.6 s): the scissors, the cut =================
  const sx = 556, sy = LC;
  circleStroke(612, sy - 26, 19, { w: 2.4, a0: 2.0 }, 8.74, 0.10);
  circleStroke(612, sy + 26, 19, { w: 2.4, a0: -2.0 }, 8.86, 0.10);
  PEN([[598, sy - 14], [sx, sy + 2], [500, sy - 14]], { w: 2.4, ta: 0.05, tb: 0.1, wob: 0.4 }, 8.98, 0.12);
  PEN([[598, sy + 14], [sx, sy - 2], [500, sy + 12]], { w: 2.4, ta: 0.05, tb: 0.1, wob: 0.4 }, 9.11, 0.12);
  circleStroke(sx, sy, 3.5, { w: 1.8, wob: 0.1 }, 9.24, 0.03);
  BLOB(ell(612, sy - 26, 19, 19, 0, 0, TAU, 24), C.teal, { dx: 5, dy: 4, a: 0.85, holes: [ell(612, sy - 26, 10, 10, 0, 0, TAU, 16)], sp: 7 }, 9.28, 0.06);
  BLOB(ell(612, sy + 26, 19, 19, 0, 0, TAU, 24), C.teal, { dx: 5, dy: 4, a: 0.85, holes: [ell(612, sy + 26, 10, 10, 0, 0, TAU, 16)], sp: 7 }, 9.35, 0.06);
  BLOB([[598, sy - 14], [sx, sy + 2], [500, sy - 14], [sx, sy - 6]], C.steel, { dx: 4, dy: 3, a: 0.8, sp: 5 }, 9.41, 0.04);
  BLOB([[598, sy + 14], [sx, sy - 2], [500, sy + 12], [sx, sy + 6]], C.steel, { dx: 4, dy: 3, a: 0.8, sp: 5 }, 9.45, 0.04);
  // "chupke se": a dashed cut line across the chips (coral), right to left
  t = 9.52; for (let x = 490; x > 112; x -= 25) { PEN([[x, LC + 1], [x - 14, LC]], { layer: 'coral', w: 3.2, ta: 0.1, tb: 0.1, wob: 0.2, kind: 'pencil' }, t, 0.018); t += 0.022; }
  // "gram kaatti hai": snip. Everything above the line leaves (colour and chips), the line stays: re-registered lower
  CUE.cut = 9.96;
  const er = []; for (let y = 745; y <= LC; y += 12) er.push([xl(y) + 6, y]);
  for (let x = xl(LC) + 6; x <= xr(LC) - 6; x += 5) er.push([x, bump(x, LC) + 2]);
  for (let y = LC; y >= 745; y -= 12) er.push([xr(y) - 6, y]);
  const erFill = []; for (let y = 745; y <= LC; y += 12) erFill.push([xl(y) + 4, y]);
  for (let x = xl(LC) + 4; x <= xr(LC) + 10; x += 5) erFill.push([x, bump(x, LC) + 2]);
  erFill.push([xr(LC) + 10, 745]);
  OCC(erFill, CUE.cut, [], true);
  OCC(er, CUE.cut, ['graph', 'light'], false);
  OCC([[490, LC - 4], [118, LC - 4], [118, LC + 5], [490, LC + 5]], CUE.cut, ['coral'], false);
  PEN(pileTop(LC), { w: 1.9, ta: 0.05, tb: 0.05, wob: 0.4, p: 0.9 }, 10.06, 0.16);
  { const P = []; for (let x = xl(L0) + 5; x <= xr(L0) - 5; x += 6) P.push([x, bump(x, L0)]);
    for (let y = L0; y <= LC; y += 18) P.push([xr(y) - 5, y]);
    for (let x = xr(LC) - 5; x >= xl(LC) + 5; x -= 6) P.push([x, bump(x, LC) + 2]);
    for (let y = LC; y >= L0; y -= 18) P.push([xl(y) + 5, y]);
    CUE.piece = roughen(P, 1.6); CUE.pieceChips = chipsPos.filter(([x, y]) => y < LC - 8).map(([x, y]) => [x, y, rnd(15, 21), rnd(6, 9), rnd(-0.6, 0.6), rnd(0, TAU)]); }
  [[190, 860], [380, 846]].forEach(([x, y], i) => {
    const Q = []; for (let k = 0; k <= 14; k++) { const a = k / 14 * TAU * 1.2; Q.push([x + k * 3.4 + Math.cos(a) * 9, y + Math.sin(a) * 7]); }
    PEN(Q, { layer: 'light', w: 1.6, p: 0.7, ta: 0.2, tb: 0.3, wob: 0.3 }, 10.26 + i * 0.06, 0.06); });

  // ================= S5 "17 gram se... sirf 8 gram!" (11.1–13.3 s): the two states, side by side =================
  const BY = 1100, A = [674, 786], Bx = [856, 968], hA = 250, hB = Math.round(250 * 8 / 17);
  PEN([[640, BY], [820, BY + 1], [1012, BY - 1]], { w: 2.4, ta: 0.05, tb: 0.05 }, 10.98, 0.12);
  PEN([[A[0], BY], [A[0], BY - hA], [A[1], BY - hA], [A[1], BY]], { w: 2.4, smooth: false, ta: 0.04, tb: 0.04, wob: 0.5 }, 11.12, 0.22);
  BLOB([[A[0], BY - hA], [A[1], BY - hA], [A[1], BY], [A[0], BY]], C.chips, { dx: 7, dy: 5, a: 0.92, ang: -0.5, sp: 10 }, 11.36, 0.22);
  BLOB([[A[1] - 30, BY - hA], [A[1], BY - hA], [A[1], BY], [A[1] - 30, BY]], C.chipsDk, { dx: 9, dy: 7, a: 0.38, ang: -0.5, sp: 9 }, 11.58, 0.05);
  TXT('17g', A[0] + 14, BY + 62, 62, { f: 'CB', k: 0.86, jit: 0.3 }, 11.62, 0.26);
  TXT('₹5', A[0] + 30, BY - hA + 52, 48, { f: 'CB', k: 0.86 }, 11.92, 0.14);
  CUE.small = 12.30;
  PEN([[Bx[0], BY], [Bx[0], BY - hB], [Bx[1], BY - hB], [Bx[1], BY]], { w: 2.4, smooth: false, ta: 0.04, tb: 0.04, wob: 0.5 }, 12.30, 0.16);
  BLOB([[Bx[0], BY - hB], [Bx[1], BY - hB], [Bx[1], BY], [Bx[0], BY]], C.chips, { dx: 7, dy: 5, a: 0.92, ang: -0.5, sp: 10 }, 12.47, 0.14);
  BLOB([[Bx[1] - 30, BY - hB], [Bx[1], BY - hB], [Bx[1], BY], [Bx[1] - 30, BY]], C.chipsDk, { dx: 9, dy: 7, a: 0.38, ang: -0.5, sp: 9 }, 12.61, 0.04);
  TXT('8g', Bx[0] + 26, BY + 62, 62, { f: 'CB', k: 0.9, jit: 0.3, layer: 'coral' }, 12.62, 0.20);
  TXT('₹5', Bx[0] + 30, BY - hB + 52, 48, { f: 'CB', k: 0.86 }, 12.86, 0.14);
  PEN([[A[1] + 6, BY - hA], [Bx[0] - 6, BY - hA]], { layer: 'light', w: 1.4, p: 0.6 }, 13.02, 0.06);
  arrow([[(Bx[0] + Bx[1]) / 2, BY - hA + 6], [(Bx[0] + Bx[1]) / 2 + 3, BY - hA + 60], [(Bx[0] + Bx[1]) / 2, BY - hB - 14]], { w: 4.0, head: 16 }, 13.10, 0.18);

  // ================= S6 "Matlab daam DOGUNA... bina bataye!" (13.8–15.8 s) =================
  TXT('daam / gram', 98, 1258, 70, { f: 'CB', k: 0.84, jit: 0.4 }, 13.80, 0.44);
  CUE.double = 14.50;
  const two = TXT('2×', 500, 1290, 150, { f: 'CB', k: 0.92, jit: 0.2, layer: 'coral' }, 14.50, 0.26);
  const tc = [500 + two.T.tot / 2, 1240];
  for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.36, r0 = 104 + (k % 2) * 10;
    PEN([[tc[0] + Math.cos(a) * r0, tc[1] + Math.sin(a) * r0 * 0.8], [tc[0] + Math.cos(a) * (r0 + 26), tc[1] + Math.sin(a) * (r0 + 26) * 0.8]], { layer: 'coral', w: 3.2, ta: 0.1, tb: 0.3, wob: 0.2, kind: 'pencil' }, 14.78 + k * 0.016, 0.016); }
  TXT('bina bataye', 714, 1258, 50, { f: 'CM', k: 0.8 }, 15.16, 0.28);
  // the trick's name, last on the page
  mctx.font = '118px CB'; const tw = mctx.measureText('SHRINKFLATION').width, tx0 = 540 - tw / 2;
  TITLE = TXT('SHRINKFLATION', tx0, 392, 118, { f: 'CB', k: 0.86, jit: 0.35 }, 15.30, 0.62);
  const ch = TITLE.T.chars, s0 = tx0 + ch[0].ox - 8, s1 = tx0 + ch[5].ox + ch[5].adv + 8;
  BLOB([[s0, 314], [s1, 310], [s1 + 4, 394], [s0 - 4, 398]], C.mustard, { dx: 12, dy: 10, a: 0.86, amp: 2.4, ang: -0.12, sp: 13 }, 15.95, 0.16);
  PEN([[tx0 + 4, 424], [tx0 + tw * 0.35, 417], [tx0 + tw * 0.7, 426], [tx0 + tw, 416]], { layer: 'coral', w: 5.5, ta: 0.06, tb: 0.25, wob: 1.1, kind: 'pencil' }, 16.12, 0.14);

  // ================= S7 "Business ke aise raaz... follow karo!" (16.25–20 s): the whole page, the follow call =================
  TXT('@howzat.tech', 98, 1418, 68, { f: 'CB', k: 0.86, jit: 0.35 }, 16.40, 0.50);
  const cap = []; const cx0 = 612, cx1 = 972, cy0 = 1350, cy1 = 1440, cr = 45;
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + Math.PI * i / 10; cap.push([cx1 - cr + Math.cos(a) * cr, (cy0 + cy1) / 2 + Math.sin(a) * cr]); }
  for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 + Math.PI * i / 10; cap.push([cx0 + cr + Math.cos(a) * cr, (cy0 + cy1) / 2 + Math.sin(a) * cr]); }
  PEN(cap.concat([cap[0], cap[1]]), { w: 2.6, ta: 0.04, tb: 0.04, wob: 0.6 }, 16.98, 0.24);
  BLOB(cap, C.sage, { dx: 9, dy: 8, a: 0.6, amp: 2, ang: -0.1, sp: 12 }, 17.24, 0.14);
  const bx = cx0 + 50, byc = (cy0 + cy1) / 2;
  PEN([[bx - 20, byc - 20], [bx + 20, byc - 21], [bx + 21, byc + 20], [bx - 21, byc + 21], [bx - 20, byc - 18]], { w: 2.4, smooth: false, ta: 0.05, tb: 0.05, wob: 0.4 }, 17.40, 0.10);
  TXT('Follow', bx + 42, byc + 22, 66, { f: 'CB', k: 0.88, jit: 0.3 }, 17.52, 0.30);
  CUE.tick = 18.06;
  PEN([[bx - 13, byc - 1], [bx - 3, byc + 12], [bx + 26, byc - 30]], { layer: 'coral', w: 5.2, ta: 0.05, tb: 0.12, wob: 0.3, smooth: false, kind: 'pencil' }, CUE.tick, 0.12);
  CUE.done = 18.2;

  // ================= camera =================
  // k: d drift · g gesture (quick start, settles) · p punch · f follow the stylus
  const edgeAt = t => TOPEDGE.nib(clamp((t - 0.06 - TOPEDGE.t0) / TOPEDGE.d));
  CAM = [
    { t: 0.00, x: 150, y: 520, z: 2.45, r: -2.0, k: 'd' },
    { t: 0.62, x: 300, y: 530, z: 2.30, r: -1.6, k: 'f', fn: t => { const p = edgeAt(t); return [p[0], p[1] + 40]; } },
    { t: 1.10, x: 300, y: 600, z: 1.95, r: -1.2, k: 'g' },
    { t: 1.26, x: 300, y: 560, z: 2.25, r: -1.2, k: 'p' },            // "khola": the tear
    { t: 1.95, x: 300, y: 640, z: 1.75, r: -1.0, k: 'g' },
    { t: 2.95, x: 318, y: 780, z: 1.42, r: -1.0, k: 'g' },             // pinch out: half air
    { t: 3.45, x: 322, y: 782, z: 1.44, r: -1.0, k: 'd' },
    { t: 4.30, x: 412, y: 746, z: 1.36, r: -1.6, k: 'g' },             // the tag joins the frame
    { t: 6.05, x: 416, y: 750, z: 1.38, r: -1.5, k: 'd' },
    { t: 6.90, x: 800, y: 650, z: 1.85, r: 2.2, k: 'g' },              // two-finger turn to the right column
    { t: 8.25, x: 806, y: 654, z: 1.88, r: 2.0, k: 'd' },
    { t: 9.10, x: 372, y: 870, z: 1.72, r: -1.0, k: 'g' },             // back to the chips, quietly
    { t: 9.92, x: 378, y: 874, z: 1.78, r: -1.0, k: 'd' },
    { t: 10.08, x: 360, y: 892, z: 2.02, r: -1.0, k: 'p' },            // snip
    { t: 10.70, x: 372, y: 872, z: 1.70, r: -1.0, k: 'g' },
    { t: 11.40, x: 812, y: 968, z: 1.62, r: 1.4, k: 'g' },             // pan to the two states
    { t: 12.32, x: 818, y: 972, z: 1.64, r: 1.4, k: 'd' },
    { t: 12.48, x: 900, y: 1010, z: 1.90, r: 1.4, k: 'p' },            // "sirf 8 gram"
    { t: 13.05, x: 826, y: 975, z: 1.62, r: 1.2, k: 'g' },
    { t: 13.55, x: 828, y: 978, z: 1.63, r: 1.2, k: 'd' },
    { t: 14.40, x: 540, y: 1040, z: 1.12, r: 0.5, k: 'g' },            // pinch out: the answer
    { t: 14.62, x: 570, y: 1100, z: 1.22, r: 0.5, k: 'p' },            // "DOGUNA"
    { t: 15.30, x: 540, y: 900, z: 1.08, r: 0.3, k: 'g' },             // up for the name
    { t: 15.95, x: 540, y: 890, z: 1.09, r: 0.2, k: 'd' },
    { t: 16.85, x: 540, y: 960, z: 1.00, r: 0.0, k: 'g' },             // the whole page
    { t: FULL, x: 540, y: 958, z: 1.00, r: 0.0, k: 'd' }];
  CAM.forEach((b, i) => { if (i && (b.k === 'g' || b.k === 'p') && b.t > CAM[i - 1].t) SFX.push({ t: CAM[i - 1].t, type: b.k === 'p' ? 'punch' : 'gesture', d: b.t - CAM[i - 1].t, pan: 0 }); });
  SFX.push({ t: CUE.tear, type: 'rip', d: 0.2, pan: 0 }, { t: 7.62, type: 'scurry', d: 0.5, pan: 0.4 }, { t: CUE.cut, type: 'snip', d: 0, pan: -0.1 },
    { t: CUE.cut + 0.05, type: 'slide', d: 0.7, pan: 0.3 }, { t: CUE.tick, type: 'tick', d: 0, pan: 0.3 });

  // ================= the cut piece slides out of the packet and off the page =================
  DYN.push({ t0: CUE.cut, t1: CUE.cut + 0.8, draw(t, c) {
    const u = clamp((t - CUE.cut) / 0.8), e = eo(u), dx = 560 * e, dy = -90 * e + 260 * u * u, rot = 0.3 * u, [ccx, ccy] = centroid(CUE.piece);
    const pts = CUE.piece.map(([x, y]) => { const X = x - ccx, Y = y - ccy, cs = Math.cos(rot), sn = Math.sin(rot); return toScreen(c, ccx + dx + X * cs - Y * sn + 7, ccy + dy + X * sn + Y * cs + 5); });
    ctx.save(); ctx.globalAlpha = 1 - Math.pow(u, 3);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = C.chips; ctx.beginPath(); polyPath(ctx, pts); ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.7 * c.z; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); pts.slice(0, Math.ceil(pts.length * 0.42)).forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke();
    for (const [x, y, rx, ry, ro, a0] of CUE.pieceChips) { const Q = ell(x, y, rx, ry, ro, a0, a0 + Math.PI * 1.65, 14).map(([qx, qy]) => { const X = qx - ccx, Y = qy - ccy, cs = Math.cos(rot), sn = Math.sin(rot); return toScreen(c, ccx + dx + X * cs - Y * sn, ccy + dy + X * sn + Y * cs); });
      ctx.lineWidth = 1.4 * c.z; ctx.beginPath(); Q.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); }
    ctx.restore(); } });
}
