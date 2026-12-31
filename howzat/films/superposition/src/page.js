
// ---------- the page: coin toss (top), the qubit (middle), the chip (lower), the title (top line, written last of the ideas) ----------
// Times are Bunty's chunk starts (timings.json): 0.08 Sikka · 1.14 ghooma · 1.97 heads ya tails · 3.31 natija tay · 4.88 pata nahi ·
// 6.29 Qubit · 7.04 0 aur 1 · 8.78 MIX · 9.71 ise kehte · 10.60 superposition · 11.76 naapte · 12.33 toota · 13.33 0 ya 1 ·
// 14.84 quantum computer · 15.84 chalta · 17.02 quantum ke · 17.56 raaz · 18.77 follow
const ARC = u => [lerp(120, 560, u), 740 - 300 * Math.sin(Math.PI * u) + 40 * u];       // the coin's flight, left to right
const QA = [430, 975], QB = [640, 975], QR = 122;                                        // the qubit: two blocks, 0 and 1
const coinPoly = (cx, cy, rx, ry, rot) => ell(cx, cy, rx, ry, rot, 0, TAU, 40);
function eyeAt(x, y, t0) {   // a small pencil eye: lids, iris, pupil
  let t = PEN(bez([x - 62, y], [x - 30, y - 38], [x + 30, y - 38], [x + 62, y]), { w: 2.6, ta: 0.08, tb: 0.1, wob: 0.4 }, t0, 0.12);
  t = PEN(bez([x - 62, y], [x - 30, y + 34], [x + 30, y + 34], [x + 62, y]), { w: 2.4, ta: 0.08, tb: 0.1, wob: 0.4 }, t, 0.11);
  t = circleStroke(x + 4, y, 22, { w: 2.2 }, t, 0.08);
  BLOB(ell(x + 4, y, 22, 22, 0, 0, TAU, 24), C.eye, { dx: 5, dy: 4, a: 0.9, sp: 7, holes: [ell(x + 10, y - 8, 6, 6, 0, 0, TAU, 12)] }, t, 0.08);
  return BLOB(ell(x + 4, y, 9, 9, 0, 0, TAU, 16), C.graphite, { dx: 1, dy: 1, a: 0.8, sp: 5 }, t + 0.09, 0.04);
}

const CUE = {}; let VOC = null, CAM = [], DYN = [], SFX = [];
let ARCLINE = null, TITLE = null;
function buildPage() {
  R = mulberry(20261231);
  // ================= S1 "Sikka hawa me ghooma... heads ya tails?" (0.08–3.3 s): four poses of one coin on its arc =================
  const arcPts = []; for (let k = 0; k <= 40; k++) arcPts.push(ARC(k / 40));
  const ai = EL.length; PEN(arcPts, { layer: 'light', w: 1.5, p: 0.6, ta: 0.05, tb: 0.1, wob: 0.4 }, 0.0, 1.0);
  ARCLINE = EL[ai];
  const poses = [[0.12, 54, 12, -0.5], [0.36, 54, 46, -0.15], [0.58, 54, 18, 0.35], [0.80, 54, 50, 0.6]];
  let t = 0.12; CUE.coins = [];
  poses.forEach(([u, rx, ry, rot], i) => {
    const [cx, cy] = ARC(u);
    t = PEN(coinPoly(cx, cy, rx, ry, rot), { w: 2.6, ta: 0.06, tb: 0.06, wob: 0.4 }, t, 0.16);
    if (ry > 30) PEN(coinPoly(cx, cy, rx - 10, ry - 9, rot), { layer: 'light', w: 1.4, p: 0.7 }, t, 0.06);
    BLOB(coinPoly(cx, cy, rx, ry, rot), C.coin, { dx: 6, dy: 5, a: 0.9, ang: rot - 0.5, sp: 8 }, t + 0.02, 0.12);
    BLOB(coinPoly(cx + rx * 0.35, cy + ry * 0.25, rx * 0.55, ry * 0.6, rot), C.coinDk, { dx: 8, dy: 6, a: 0.36, sp: 8 }, t + 0.14, 0.05);
    // motion ticks behind each pose
    [-1, 1].forEach(s => PEN([[cx - rx - 18, cy + s * 12], [cx - rx - 46, cy + s * 16]], { layer: 'light', w: 1.4, p: 0.7, ta: 0.2, tb: 0.3 }, t + 0.2, 0.04));
    t += 0.28; CUE.coins.push([cx, cy]);
  });
  // "heads ya tails?": two notes either side of the arc's top
  CUE.ht = 1.97;
  TXT('heads?', 96, 430, 64, { f: 'CB', k: 0.86, jit: 0.4 }, 1.97, 0.34);
  TXT('tails?', 520, 430, 64, { f: 'CB', k: 0.86, jit: 0.4 }, 2.42, 0.30);
  PEN(bez([250, 412], [290, 380], [350, 380], [392, 404]), { layer: 'light', w: 1.5, p: 0.7 }, 2.78, 0.06);
  PEN(bez([516, 412], [480, 384], [444, 384], [410, 404]), { layer: 'light', w: 1.5, p: 0.7 }, 2.86, 0.06);

  // ================= S2 "Natija pehle se tay, bas pata nahi." (3.31–6.2 s) =================
  // the last pose already shows its face: H, in light pencil (it was decided all along)
  const C4 = CUE.coins[3];
  TXT('H', C4[0] - 14, C4[1] + 15, 44, { f: 'CB', k: 0.86, layer: 'light', rot: 0.6 }, 3.40, 0.16);
  circleStroke(C4[0], C4[1], 66, { layer: 'coral', w: 3.0, ry: 58, rot: 0.6, a0: -2.4 }, 3.62, 0.16);
  CUE.tay = 4.10;
  arrow([[700, 676], [620, 690], [548, 698]], { w: 3.8, head: 14 }, 3.86, 0.18);
  TXT('pehle se TAY', 704, 700, 48, { f: 'CB', k: 0.84, jit: 0.4 }, 4.10, 0.40);
  PEN([[978, 682], [988, 696], [1010, 666]], { layer: 'coral', w: 4.2, smooth: false, ta: 0.05, tb: 0.1, kind: 'pencil' }, 4.56, 0.08);
  // "bas pata nahi": our eye, and a big coral question mark
  CUE.eye = 4.92;
  eyeAt(860, 480, 4.92);
  CUE.q = 5.36;
  TXT('?', 952, 452, 140, { f: 'CB', k: 0.9, layer: 'coral' }, 5.36, 0.22);
  TXT('humein', 802, 566, 40, { f: 'CM', k: 0.8 }, 5.62, 0.22);

  // ================= S3 "Qubit? Sach me 0 aur 1 ka MIX!" (6.29–9.6 s): two blocks that overlap =================
  TXT('QUBIT', 96, 852, 66, { f: 'CB', k: 0.86, jit: 0.35 }, 6.32, 0.36);
  PEN([[100, 868], [290, 864]], { layer: 'light', w: 1.4, p: 0.6 }, 6.70, 0.06);
  t = circleStroke(QA[0], QA[1], QR, { w: 2.6, a0: 2.4 }, 7.06, 0.24);
  TXT('0', QA[0] - 80, QA[1] + 30, 92, { f: 'CB', k: 0.9 }, 7.32, 0.14);
  t = circleStroke(QB[0], QB[1], QR, { w: 2.6, a0: -0.8 }, 7.62, 0.24);
  TXT('1', QB[0] + 44, QB[1] + 30, 92, { f: 'CB', k: 0.9 }, 7.88, 0.12);
  CUE.colA = 8.02; CUE.colB = 8.32;
  BLOB(ell(QA[0], QA[1], QR, QR, 0, 0, TAU, 48), C.q0, { dx: 7, dy: 6, a: 0.9, ang: -0.6, sp: 10 }, 8.02, 0.28);
  BLOB(ell(QB[0], QB[1], QR, QR, 0, 0, TAU, 48), C.q1, { dx: 7, dy: 6, a: 0.82, ang: -0.6, sp: 10 }, 8.32, 0.28);
  // "ka MIX!": the overlap is where both colours sit; coral note with a leader into it
  CUE.mix = 8.80;
  TXT('MIX!', 470, 792, 86, { f: 'CB', k: 0.9, jit: 0.3, layer: 'coral' }, 8.80, 0.30);
  arrow([[536, 812], [538, 862], [535, 908]], { w: 4.2, head: 16 }, 9.12, 0.18);

  // ================= S4 "Ise kehte hain superposition." (9.71–11.7 s): the name, top line of the page =================
  mctx.font = '112px CB'; const tw = mctx.measureText('SUPERPOSITION').width, tx0 = 540 - tw / 2;
  CUE.title = 10.60;
  TITLE = TXT('SUPERPOSITION', tx0, 322, 112, { f: 'CB', k: 0.86, jit: 0.35 }, 10.60, 0.62);
  const ch = TITLE.T.chars, s0 = tx0 + ch[0].ox - 8, s1 = tx0 + ch[4].ox + ch[4].adv + 8;
  BLOB([[s0, 248], [s1, 244], [s1 + 4, 326], [s0 - 4, 330]], C.mustard, { dx: 12, dy: 10, a: 0.86, amp: 2.4, ang: -0.12, sp: 13 }, 11.24, 0.16);
  PEN([[tx0 + 4, 352], [tx0 + tw * 0.35, 345], [tx0 + tw * 0.7, 354], [tx0 + tw, 344]], { layer: 'coral', w: 5.5, ta: 0.06, tb: 0.25, wob: 1.1, kind: 'pencil' }, 11.42, 0.14);

  // ================= S5 "Naapte hi mix toota... 0 ya 1." (11.76–14.7 s): measuring re-registers the qubit to one colour =================
  // a pencil magnifier comes in from the right
  const MG = [910, 1084];
  t = circleStroke(MG[0], MG[1], 56, { w: 3.0, a0: 3.4 }, 11.80, 0.18);
  PEN([[MG[0] + 40, MG[1] + 40], [MG[0] + 104, MG[1] + 106]], { w: 7, ta: 0.05, tb: 0.05, wob: 0.3 }, t, 0.10);
  BLOB(ell(MG[0], MG[1], 56, 56, 0, 0, TAU, 32), C.steel, { dx: 5, dy: 4, a: 0.55, sp: 8, holes: [ell(MG[0] - 16, MG[1] - 18, 12, 18, 0.6, 0, TAU, 16)] }, t + 0.1, 0.10);
  TXT('NAAP', 850, 1240, 50, { f: 'CB', k: 0.84 }, 12.18, 0.18);
  // "mix toota": the 1-block (its line, its colour, its number) and the MIX note leave; the 0-block is coloured whole again
  CUE.collapse = 12.62;
  const bOut = ell(QB[0], QB[1], QR + 12, QR + 12, 0, 0, TAU, 56);
  OCC(bOut, CUE.collapse, ['light', 'graph', 'coral'], true);
  OCC([[440, 716], [760, 716], [760, 920], [440, 920]], CUE.collapse, ['coral'], false);
  OCC([[440, 722], [760, 722], [760, 852], [440, 852]], CUE.collapse, ['graph', 'light'], false);
  circleStroke(QA[0], QA[1], QR, { w: 2.6, a0: -0.3 }, 12.66, 0.12);                       // the 0-line made whole
  BLOB(ell(QA[0], QA[1], QR, QR, 0, 0, TAU, 48), C.q0, { dx: 7, dy: 6, a: 0.9, ang: -0.6, sp: 10, replace: true }, 12.74, 0.20);
  TXT('0', QA[0] - 80, QA[1] + 30, 92, { f: 'CB', k: 0.9 }, 12.96, 0.10);
  // "0 ya 1": the record, as a swatch strip: mix → 0 or 1
  CUE.result = 13.36;
  TXT('0', 640, 1020, 120, { f: 'CB', k: 0.9, layer: 'coral' }, 13.36, 0.14);
  TXT('ya 1', 716, 1012, 60, { f: 'CB', k: 0.84 }, 13.58, 0.26);
  [[600, C.q0], [654, C.q1]].forEach(([x, col], i) => {
    PEN([[x, 1062], [x + 44, 1062], [x + 44, 1098], [x, 1098], [x, 1064]], { w: 2.0, smooth: false, ta: 0.05, tb: 0.05, wob: 0.3 }, 13.94 + i * 0.16, 0.08);
    BLOB([[x, 1062], [x + 44, 1062], [x + 44, 1098], [x, 1098]], col, { dx: 4, dy: 3, a: 0.85, sp: 6 }, 14.02 + i * 0.16, 0.06); });
  TXT('50 : 50', 712, 1094, 40, { f: 'CM', k: 0.8 }, 14.30, 0.24);

  // ================= S6 "Quantum computer isi pe chalta hai!" (14.84–16.9 s): a chip full of tiny mixes =================
  const K = [480, 1150, 660, 1320];
  t = PEN([[K[0], K[1]], [K[2], K[1]], [K[2], K[3]], [K[0], K[3]], [K[0], K[1] + 2]], { w: 2.8, smooth: false, ta: 0.04, tb: 0.04, wob: 0.5 }, 14.88, 0.24);
  for (let k = 0; k < 4; k++) { const y = K[1] + 26 + k * 40;
    PEN([[K[0] - 4, y], [K[0] - 26, y]], { w: 2.0, ta: 0.1, tb: 0.1 }, t + k * 0.02, 0.02); PEN([[K[2] + 4, y], [K[2] + 26, y]], { w: 2.0, ta: 0.1, tb: 0.1 }, t + 0.08 + k * 0.02, 0.02); }
  BLOB([[K[0], K[1]], [K[2], K[1]], [K[2], K[3]], [K[0], K[3]]], C.chip, { dx: 8, dy: 6, a: 0.7, ang: -0.4, sp: 11 }, 15.30, 0.20);
  t = 15.84;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = K[0] + 40 + c * 50, y = K[1] + 42 + r * 44;
    BLOB(ell(x - 6, y, 15, 15, 0, 0, TAU, 16), C.q0, { dx: 2, dy: 2, a: 0.9, sp: 5 }, t, 0.03);
    BLOB(ell(x + 6, y, 15, 15, 0, 0, TAU, 16), C.q1, { dx: 2, dy: 2, a: 0.8, sp: 5 }, t + 0.03, 0.03);
    t += 0.07; }
  TXT('QUANTUM', 104, 1222, 62, { f: 'CB', k: 0.86, jit: 0.35 }, 14.96, 0.30);
  TXT('COMPUTER', 104, 1290, 62, { f: 'CB', k: 0.86, jit: 0.35 }, 15.30, 0.34);
  arrow([[372, 1244], [420, 1240], [462, 1236]], { w: 4.0, head: 15 }, 16.30, 0.16);

  // ================= S7 "Quantum ke aise raaz... follow karo!" (17.02–21 s): the whole page, the follow call =================
  TXT('@howzat.tech', 98, 1428, 64, { f: 'CB', k: 0.86, jit: 0.35 }, 17.10, 0.48);
  const cap = []; const cx0 = 612, cx1 = 972, cy0 = 1360, cy1 = 1446, cr = 43;
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + Math.PI * i / 10; cap.push([cx1 - cr + Math.cos(a) * cr, (cy0 + cy1) / 2 + Math.sin(a) * cr]); }
  for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 + Math.PI * i / 10; cap.push([cx0 + cr + Math.cos(a) * cr, (cy0 + cy1) / 2 + Math.sin(a) * cr]); }
  PEN(cap.concat([cap[0], cap[1]]), { w: 2.6, ta: 0.04, tb: 0.04, wob: 0.6 }, 17.64, 0.24);
  BLOB(cap, C.chip, { dx: 9, dy: 8, a: 0.6, amp: 2, ang: -0.1, sp: 12 }, 17.90, 0.14);
  const bx = cx0 + 50, byc = (cy0 + cy1) / 2;
  PEN([[bx - 20, byc - 20], [bx + 20, byc - 21], [bx + 21, byc + 20], [bx - 21, byc + 21], [bx - 20, byc - 18]], { w: 2.4, smooth: false, ta: 0.05, tb: 0.05, wob: 0.4 }, 18.06, 0.10);
  TXT('Follow', bx + 42, byc + 22, 64, { f: 'CB', k: 0.88, jit: 0.3 }, 18.18, 0.30);
  CUE.tick = 18.95;
  PEN([[bx - 13, byc - 1], [bx - 3, byc + 12], [bx + 26, byc - 30]], { layer: 'coral', w: 5.2, ta: 0.05, tb: 0.12, wob: 0.3, smooth: false, kind: 'pencil' }, CUE.tick, 0.12);
  CUE.done = 19.1;

  // ================= camera =================
  // k: d drift · g gesture (quick start, settles) · p punch · f follow the stylus
  const arcAt = t => ARCLINE.nib(clamp((t - ARCLINE.t0) / ARCLINE.d));
  CAM = [
    { t: 0.00, x: 200, y: 640, z: 2.10, r: -2.0, k: 'd' },
    { t: 0.90, x: 300, y: 600, z: 1.95, r: -1.6, k: 'f', fn: t => arcAt(t) },
    { t: 1.90, x: 340, y: 560, z: 1.62, r: -1.0, k: 'g' },             // pull back: the whole flight + the notes
    { t: 3.20, x: 352, y: 566, z: 1.60, r: -1.0, k: 'd' },
    { t: 3.90, x: 690, y: 640, z: 1.55, r: 1.0, k: 'g' },              // the last pose: H all along
    { t: 4.80, x: 690, y: 640, z: 1.55, r: 1.0, k: 'd' },
    { t: 5.30, x: 740, y: 560, z: 1.48, r: 1.6, k: 'g' },              // the eye and the question mark
    { t: 6.15, x: 744, y: 564, z: 1.48, r: 1.6, k: 'd' },
    { t: 6.85, x: 470, y: 940, z: 1.58, r: -0.6, k: 'g' },             // down to the qubit
    { t: 8.75, x: 520, y: 945, z: 1.55, r: -0.6, k: 'd' },
    { t: 8.98, x: 536, y: 920, z: 1.86, r: -0.6, k: 'p' },             // "MIX!"
    { t: 9.60, x: 530, y: 935, z: 1.60, r: -0.4, k: 'g' },
    { t: 10.50, x: 540, y: 690, z: 1.02, r: 0.0, k: 'g' },             // pinch out: the name, the page so far
    { t: 11.70, x: 540, y: 694, z: 1.03, r: 0.0, k: 'd' },
    { t: 12.25, x: 640, y: 1000, z: 1.48, r: 0.8, k: 'g' },             // back to the qubit, the magnifier
    { t: 12.60, x: 642, y: 1002, z: 1.49, r: 0.8, k: 'd' },
    { t: 12.78, x: 600, y: 990, z: 1.74, r: 0.8, k: 'p' },             // the mix breaks
    { t: 13.30, x: 620, y: 1000, z: 1.50, r: 0.6, k: 'g' },
    { t: 14.70, x: 624, y: 1004, z: 1.51, r: 0.6, k: 'd' },
    { t: 15.35, x: 400, y: 1225, z: 1.55, r: -0.8, k: 'g' },           // down to the chip
    { t: 16.85, x: 404, y: 1228, z: 1.56, r: -0.8, k: 'd' },
    { t: 17.60, x: 540, y: 960, z: 1.00, r: 0.0, k: 'g' },             // the whole page
    { t: FULL, x: 540, y: 958, z: 1.00, r: 0.0, k: 'd' }];
  CAM.forEach((b, i) => { if (i && (b.k === 'g' || b.k === 'p') && b.t > CAM[i - 1].t) SFX.push({ t: CAM[i - 1].t, type: b.k === 'p' ? 'punch' : 'gesture', d: b.t - CAM[i - 1].t, pan: 0 }); });
  SFX.push({ t: CUE.collapse, type: 'collapse', d: 0, pan: 0.2 }, { t: CUE.tick, type: 'tick', d: 0, pan: 0.3 });
}
