// The page: a ticket, a film camera, a cinema front and a popcorn tub whose four stripes are the chart.
// Yellow = the money the theatre keeps. World units: 1080 wide, the finished page runs y 330–1760.
const CUE = { ticket: 0, n300: 2.02, whip: 3.0, tub: 3.1, n400: 3.73, up: 4.5, cut: 4.9, half: 5.62, film: 6.49, down: 7.3, q: 7.95,
  yellow: 8.82, arrow: 9.47, push: 10.15, hundred: 10.95, s1: 12.36, s2: 12.64, s3: 12.94, n75: 13.02, cost: 13.45, wide: 14.1,
  bulati: 15.1, kamata: 16.42, loop: 16.72, page: 17.36, handle: 17.6, box: 18.35, tick: 19.28, end: 21.3 };

// ---------- shapes ----------
const TK = { x: 80, y: 330, w: 920, h: 288, r: 30, n: 26 };   // the ticket: rounded, notched top and bottom where it tears
function ticketPts() {
  const { x, y, w, h, r, n } = TK, mx = x + w / 2, p = [];
  const arc = (cx, cy, R, a0, a1, k = 10) => { for (let i = 0; i <= k; i++) { const a = a0 + (a1 - a0) * i / k; p.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } };
  p.push([x + r, y]); arc(mx, y, n, Math.PI, 0); p.push([x + w - r, y]); arc(x + w - r, y + r, r, -Math.PI / 2, 0);
  arc(x + w - r, y + h - r, r, 0, Math.PI / 2); arc(mx, y + h, n, 0, -Math.PI); arc(x + r, y + h - r, r, Math.PI / 2, Math.PI); arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return p;
}
function halfPts(side) {       // one half of the ticket, a little inside its outline
  const { x, y, w, h, r, n } = TK, mx = x + w / 2, s = side, e = s < 0 ? x : x + w, p = [];
  p.push([mx + s * 9, y + n + 4], [mx + s * (n + 8), y + 5], [e - s * r, y + 5], [e - s * 6, y + r], [e - s * 6, y + h - r], [e - s * r, y + h - 5], [mx + s * (n + 8), y + h - 5], [mx + s * 9, y + h - n - 4]);
  return p;
}
const TB = { cx: 340, top: 1120, bot: 1460, wt: 230, wb: 166, rim: 62 };   // the tub: half widths at the rim and the base
const tubX = (u, y) => { const k = (y - TB.top) / (TB.bot - TB.top), hw = lerp(TB.wt - 14, TB.wb, k); return TB.cx + (u * 2 - 1) * hw; };   // u 0..1 across
function stripe(i, inset = 0) {
  const y0 = TB.top + TB.rim, y1 = TB.bot, a = i / 4, b = (i + 1) / 4, o = [];
  o.push([tubX(a, y0) + inset, y0 + inset], [tubX(b, y0) - inset, y0 + inset]);
  for (let k = 0; k <= 4; k++) { const u = lerp(b, a, k / 4); o.push([tubX(u, y1) + (k === 0 ? -inset : k === 4 ? inset : 0), y1 - inset + 14 * Math.sin(Math.PI * u)]); }
  return o;
}
const PUFFS = [[172, 1088, 46], [250, 1050, 52], [338, 1024, 56], [428, 1046, 52], [506, 1086, 46], [212, 1106, 44], [296, 1090, 50], [384, 1086, 52], [464, 1106, 44]];
function puffPts(cx, cy, r, k) { const p = [], n = 5; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; p.push([cx + Math.cos(a) * r * (0.80 + 0.26 * Math.abs(Math.sin(n * a / 2 + k))), cy + Math.sin(a) * r * 0.94 * (0.80 + 0.26 * Math.abs(Math.sin(n * a / 2 + k)))]); } return p; }

// ---------- parts ----------
const pen = (pts, w, t0, d, o = {}) => INK_(pts, { w, amp: 1.6, ...o }, t0, d);
// a fat block arrow from a to b at any angle
function blockArrow(a, b, t0, o = {}) {
  const h = o.h || 46, hh = o.hh || 48, hl = o.hl || 52, d = o.d || 0.3, col = o.col || YEL;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  const P = (s, n) => [a[0] + ux * s - uy * n, a[1] + uy * s + ux * n];
  const p = [P(0, -h / 2), P(L - hl, -h / 2 - 2), P(L - hl + 2, -hh), P(L, 0), P(L - hl + 2, hh), P(L - hl, h / 2 + 2), P(0, h / 2)];
  dropShadow(p, 8, 9, t0 + d, 0.08, { w: 14 });
  FILL(p, t0); MRK([p], { col, w: 22 }, t0 + d * 0.5, d * 0.5);
  return pen(p, 3, t0, d * 0.65, { closed: true }) + d * 0.35;
}
function ticket() {
  GROUP = 'ticket';
  const P = ticketPts();
  dropShadow(P, 13, 14, 1.16, 0.2, { w: 22 });
  FILL(P, -1);
  // the two halves are coloured on "aadha": grey for the film's people, yellow for the theatre
  MRK([halfPts(-1)], { col: GRY2, w: 34 }, CUE.half, 0.5);
  MRK([halfPts(1)], { col: YEL, w: 34 }, CUE.half + 0.22, 0.5);
  pen(P.concat([P[0], [P[0][0] + 40, P[0][1] - 1]]), 3.4, -0.3, 1.5, { amp: 2 });
  const inner = [[TK.x + 34, TK.y + 24], [TK.x + 24, TK.y + 34], [TK.x + 24, TK.y + TK.h - 34], [TK.x + 34, TK.y + TK.h - 24]];
  pen(inner, 1.3, 1.22, 0.1, { passes: 1, amp: 0.8, alpha: 0.7 });
  pen(inner.map(([x, y]) => [TK.x * 2 + TK.w - x, y]), 1.3, 1.3, 0.1, { passes: 1, amp: 0.8, alpha: 0.7 });
  TXT('TICKET', 138, 412, 64, { f: 'KB', jit: 0.8 }, -0.35, 0.85);
  // a tiny row of seats as the stub's print
  for (let i = 0; i < 5; i++) pen(rrect(768 + i * 38, 378, 28, 26, 8), 1.6, 0.95 + i * 0.07, 0.07, { closed: true, passes: 1, amp: 0.5 });
  TXT('₹300', 540, 536, 172, { f: 'KB', align: 'center', jit: 0.4 }, CUE.n300, 0.72);
  // the tear line runs above and below the number
  pen([[540, TK.y + 34], [540, 404]], 3.4, CUE.cut, 0.16, { passes: 1, amp: 0.5, dash: [17, 13] });
  pen([[540, 552], [540, TK.y + TK.h - 34]], 3.4, CUE.cut + 0.2, 0.14, { passes: 1, amp: 0.5, dash: [17, 13] });
  TXT('lagbhag ½', 310, 592, 44, { f: 'KB', align: 'center' }, CUE.half + 0.05, 0.5);
  TXT('lagbhag ½', 770, 592, 44, { f: 'KB', align: 'center' }, CUE.half + 0.32, 0.5);
  GROUP = '';
}
function filmCamera(t) {
  blockArrow([224, 636], [224, 710], t, { col: GRY2, d: 0.28, hl: 40, h: 40, hh: 42 });
  const body = rrect(136, 798, 178, 104, 16), lens = [[314, 832], [362, 810], [362, 890], [314, 868]];
  const r1 = ell(180, 760, 39, 39), r2 = ell(266, 768, 31, 31), t1 = t + 0.18;
  for (const [a, b] of [[[190, 904], [158, 950]], [[224, 904], [224, 954]], [[258, 904], [290, 950]]]) pen([a, b], 3, t1 + 0.34, 0.08, { passes: 1, amp: 0.6 });
  [r1, r2].forEach((r, i) => { FILL(r, t1 + i * 0.07); MRK([r, shift(r, -7, -8)], { col: GRY2, w: 12 }, t1 + 0.3, 0.08); pen(r, 3, t1 + i * 0.07, 0.13, { closed: true, amp: 0.9 }); });
  for (const [x, y, s] of [[180, 760, 11], [266, 768, 9]]) pen(ell(x, y, s, s, 0, TAU, 20), 2.2, t1 + 0.24, 0.05, { closed: true, passes: 1, amp: 0.3 });
  dropShadow(body, 10, 11, t1 + 0.4, 0.1, { w: 16 });
  FILL(body, t1 + 0.1); MRK([body], { col: GRY, w: 22 }, t1 + 0.3, 0.12); pen(body, 3.2, t1 + 0.1, 0.18, { closed: true });
  FILL(lens, t1 + 0.2); MRK([lens], { col: GRYD, w: 14 }, t1 + 0.34, 0.06); pen(lens, 3, t1 + 0.2, 0.12, { closed: true, amp: 0.8 });
  return TXT('FILM WALE', 382, 872, 50, { f: 'KB', jit: 0.8 }, t + 0.1, 0.55);
}
function cinema(t) {
  const front = [[668, 796], [976, 796], [976, 952], [668, 952]], sign = rrect(636, 728, 372, 88, 14), door = [[774, 952], [774, 850], [870, 850], [870, 952]];
  dropShadow(front, 13, 10, t + 0.5, 0.1, { w: 18 });
  FILL(front, t); MRK([front], { col: GRY, w: 26 }, t + 0.36, 0.14); pen(front, 3.2, t, 0.26, { closed: true });
  for (const x of [706, 934]) pen(rrect(x - 22, 848, 44, 66, 6), 2.2, t + 0.28, 0.08, { closed: true, passes: 1, amp: 0.7 });
  FILL(door, t + 0.22); MRK([door], { col: GRYD, w: 18 }, t + 0.42, 0.08); pen(door, 2.8, t + 0.22, 0.12, { amp: 0.8 }); pen([[822, 854], [822, 950]], 2, t + 0.34, 0.05, { passes: 1, amp: 0.5 });
  FILL(sign, t + 0.12); pen(sign, 3.4, t + 0.12, 0.22, { closed: true });
  for (let i = 0; i < 9; i++) MST([[660 + i * 40.5, 742], [660.5 + i * 40.5, 742.5]], { w: 9, col: rgba(PL.shd3, 0.5), amp: 0 }, t + 0.36 + i * 0.015, 0.02);
  TXT('THEATRE', 822, 799, 58, { f: 'KB', align: 'center', jit: 0.6 }, t + 0.26, 0.42);
}
function tub() {
  GROUP = 'tub';
  const t = CUE.tub, { cx, top, bot, wt, wb, rim } = TB;
  const body = [[cx - wt + 14, top + rim - 4], [cx + wt - 14, top + rim - 4]]; for (let k = 0; k <= 16; k++) { const u = 1 - k / 16; body.push([tubX(u, bot), bot + 14 * Math.sin(Math.PI * u)]); }
  dropShadow(body, 14, 13, t + 0.62, 0.1, { w: 20 });
  const fp = PUFFS.map(([x, y, r], i) => puffPts(x, y, r, i * 1.7));
  fp.forEach((p, i) => { FILL(p, t + 0.2 + i * 0.045); });
  fp.forEach((p, i) => { FILL(p, t + 0.2 + i * 0.045); MRK([p, shift(p, -9, -11)], { col: GRY2, w: 13 }, t + 0.46 + i * 0.03, 0.07); pen(p, 2.9, t + 0.2 + i * 0.045, 0.12, { closed: true, amp: 0.9 });
    const [x, y, r] = PUFFS[i]; pen(ell(x - r * 0.1, y - r * 0.05, r * 0.3, r * 0.24, 2.6 + i * 2.3, 4.7 + i * 2.3, 16), 1.8, t + 0.4 + i * 0.03, 0.05, { passes: 1, amp: 0.4, alpha: 0.8 }); });
  // the whole mound goes yellow on "uska paisa": all of it is the theatre's
  addEl(CUE.yellow, 0.62, 'marker', p => { const U = new Path2D(); fp.forEach(q => U.addPath(pathOf(q))); ctx.save(); ctx.clip(U); markerDraw([[[110, 950], [570, 950], [570, 1160], [110, 1160]]], { col: YEL, w: 30, edge: false }, p); ctx.restore(); }, cx);
  FILL(body, t + 0.1);
  for (let i = 0; i < 4; i++) {
    const s = stripe(i, 3), last = i === 3, at = [CUE.s1, CUE.s2, CUE.s3, CUE.cost][i];
    MRK([s], { col: last ? GRY2 : YEL, w: 24, ang: last ? -0.9 : -0.55 }, at, 0.26);
  }
  pen(body, 3.4, t + 0.04, 0.36, { closed: true });
  for (let i = 1; i < 4; i++) pen([[tubX(i / 4, top + rim), top + rim + 4], [tubX(i / 4, bot), bot + 14 * Math.sin(Math.PI * i / 4) - 3]], 2.7, t + 0.34 + i * 0.05, 0.1, { amp: 1 });
  const band = rrect(cx - wt, top, wt * 2, rim, 14);
  FILL(band, t); pen(band, 3.4, t, 0.24, { closed: true });
  TXT('POPCORN', cx, top + 49, 52, { f: 'KB', align: 'center', jit: 0.6 }, t + 0.36, 0.42);
  for (let i = 0; i < 4; i++) { const u = (i + 0.5) / 4; TXT('25', tubX(u, 1250), 1264, 62, { f: 'KB', align: 'center', jit: 0.5 }, CUE.hundred + 0.62 + i * 0.16, 0.2); }
  GROUP = '';
}
function priceTag() {
  GROUP = 'tag';
  const t = CUE.n400 - 0.22, p = [[628, 1158], [672, 1102], [992, 1102], [992, 1214], [672, 1214]];
  pen(bez([572, 1146], [592, 1130], [612, 1138], [640, 1154], 20), 2.2, t, 0.06, { passes: 1, amp: 0.6 });
  dropShadow(p, 11, 12, t + 0.26, 0.08, { w: 16 });
  FILL(p, t + 0.04); pen(p, 3.3, t + 0.04, 0.22, { closed: true });
  pen(ell(664, 1158, 8, 8, 0, TAU, 16), 2.2, t + 0.22, 0.04, { closed: true, passes: 1, amp: 0.2 });
  TXT('₹400?!', 832, 1191, 90, { f: 'KB', align: 'center', jit: 0.5 }, CUE.n400, 0.5);
  sparks(832, 1152, 168, 202, [-0.62, -0.95, -1.57, -2.2, -2.52].map(a => a), CUE.n400 + 0.46, 0.16);
  GROUP = '';
}
function buildPage() {
  ticket();
  filmCamera(CUE.film);
  tub();
  priceTag();
  // "Par popcorn?"
  TXT('?', 596, 1094, 108, { f: 'KB', align: 'center', jit: 0 }, CUE.q, 0.3);
  // the theatre: fed by half the ticket and by all the popcorn
  cinema(8.86);
  blockArrow([822, 636], [822, 712], CUE.arrow + 0.28, { d: 0.26, hl: 40, h: 40, hh: 42 });
  blockArrow([500, 992], [650, 908], CUE.arrow - 0.04, { d: 0.3, hl: 50, h: 44, hh: 46 });
  // the chart: a brace under the four stripes = ₹100
  const t = CUE.hundred, by = 1492;
  pen(bez([176, by - 8], [184, by + 22], [320, by - 6], [340, by + 22], 24), 3, t, 0.16, { passes: 1, amp: 0.7 });
  pen(bez([504, by - 8], [496, by + 22], [360, by - 6], [340, by + 22], 24), 3, t + 0.14, 0.16, { passes: 1, amp: 0.7 });
  TXT('₹100', 340, 1588, 84, { f: 'KB', align: 'center', jit: 0.5 }, t + 0.22, 0.42);
  // three stripes = ₹75 for the theatre, one for the cost
  MST(bez([648, 1372], [740, 1360], [880, 1376], [976, 1362]), { w: 74, col: YEL, amp: 2 }, CUE.n75 + 0.1, 0.34);
  TXT('₹75', 812, 1402, 180, { f: 'KB', align: 'center', jit: 0.4 }, CUE.n75, 0.6);
  TXT('kharcha', 492, 1448, 48, { f: 'PH', rot: -1.66 }, CUE.cost + 0.1, 0.3);
  // the two roles
  TXT('BULATI', 382, 806, 66, { f: 'KB', jit: 0.8 }, CUE.bulati, 0.6);
  TXT('KAMATA', 812, 1512, 90, { f: 'KB', align: 'center', jit: 0.8 }, CUE.kamata, 0.55);
  MST(ell(812, 1414, 218, 166, -2.2, -2.2 + TAU * 1.05, 110), { w: 11, col: YELD, amp: 3 }, CUE.loop, 0.52);
  // the follow strip
  pen([[90, 1636], [990, 1636]], 1.8, CUE.page + 0.1, 0.3, { passes: 1, amp: 1, dash: [20, 15], alpha: 0.8 });
  TXT('@howzat.tech', 84, 1732, 76, { f: 'KB', jit: 0.7 }, CUE.handle, 0.85);
  const fb = rrect(626, 1664, 360, 98, 26);
  dropShadow(fb, 10, 11, CUE.box + 0.4, 0.1, { w: 16 });
  FILL(fb, CUE.box); MRK([fb], { col: YEL, w: 28 }, CUE.box + 0.26, 0.26); pen(fb, 3.4, CUE.box, 0.3, { closed: true });
  const cb = rrect(654, 1686, 54, 54, 9);
  FILL(cb, CUE.box + 0.3); pen(cb, 3, CUE.box + 0.3, 0.16, { closed: true, amp: 0.8 });
  TXT('Follow', 728, 1734, 70, { f: 'KB', jit: 0.6 }, CUE.box + 0.36, 0.4);
  pen([[662, 1710], [680, 1732], [722, 1668]], 6, CUE.tick, 0.2, { amp: 0.8 });
  sparks(684, 1708, 62, 92, [-2.6, -2.1, -1.57, -1.05], CUE.tick + 0.16, 0.14);
}
