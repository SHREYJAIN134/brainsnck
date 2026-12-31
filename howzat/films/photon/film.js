// Marker on Paper · «Tez laal roshni FAIL... halki neeli PASS?! Photon» — Howzat Tech reel, 1080×1920, 21.2 s (TREATMENT.md).
// window.render(t): seconds of the whole reel. ?nosubs=1 hides the caption slip. ?cover=1 draws the cover sheet.
//
// Four sheets of paper. Each element = one pen action [t0, t1] holding strokes and/or laid-out letters, drawn in
// registration order; every sheet is built three times (boil 0/1/2) with the same seeds and time is held on twos.
// The camera moves over the paper: strokes, letters and the paper itself are drawn THROUGH it, then the ink is laid on.
// Transitions: three peels (①→②, ②→③, ③→④). Red marker = red light, blue marker = blue light; black for everything else.
// Engine (camera, peel, element timeline) adapted from the library's Marker on Paper demo film.js (via ../free-delivery).
import { clamp, lerp, mulberry, TAU } from '/core/lib.js';
import { W, H, Ink, Stroke, line, poly, curve, arc, circle, rect, arrow, arrow2, wavy, dashed, hatch, makePaper, composeOn, paperCanvas, reseed, setBoil, setGlyphs } from './pen.js';

const Q = new URLSearchParams(location.search);
const FILM = 21.2;
const SUBS = !Q.has('nosubs'), COVER = Q.has('cover');
const cv = document.getElementById('c'), X = cv.getContext('2d');
const K = 'black', RD = 'red', BL = 'blue';
const ink = new Ink();
const eio = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eo = t => 1 - Math.pow(1 - clamp(t), 3), ei = t => Math.pow(clamp(t), 2.6);

// transitions and music cues (whole-reel seconds; mix.py reads them from events.json)
const PEELS = [{ a: 6.95, b: 7.40, from: 0, to: 1 }, { a: 12.62, b: 13.04, from: 1, to: 2 }, { a: 16.80, b: 17.20, from: 2, to: 3 }];
const CUE = { fail: 2.56, out: 5.30, photon: 9.00, blue: 10.80, red: 11.62, nobel: 13.40, solar: 15.10, tick: 19.17 };

// ───────── sheets
const SHEETS = [];
let CUR = null, B = 0, NI = 0;
const lenOf = it => it.T ? it.T.L : it.len;
function E(t0, t1, kind, items) {
  items = [items].flat(4);
  if (B === 0) {
    const xs = items.map(it => it.T ? it.T.x + (it.T.w / 2) * (it.T.align === 'right' ? -1 : it.T.align === 'center' ? 0 : 1) : (it.start[0] + it.end[0]) / 2);
    CUR.EL.push({ t0, t1, kind, color: items[0].T ? items[0].T.color : items[0].color, x: xs.reduce((a, b) => a + b, 0) / xs.length });
  }
  CUR.BUILD[B][NI++] = items;
}
const T = (s, x, y, o = {}) => { const L = ink.layout(s, x, y, { font: 'Kalam', ...o }); L.align = o.align; return { T: L }; };
function TL(parts, x, y, o = {}) {
  const out = []; let cx = x;
  for (const [s, col] of parts) { const t = T(s, cx, y, { ...o, color: col }); out.push(t); cx += t.T.w; }
  out.right = cx; return out;
}
function pageNo(n, t) {
  E(t, t + .2, 'line', circle(975, 336, 40, { w: 5, a0: -2.6, lap: .3 }));
  E(t + .21, t + .3, 'write', T(String(n), 975, 358, { size: 58, align: 'center', jit: .3 }));
}
function sheet(def) { SHEETS.push({ EL: [], BUILD: [[], [], []], ...def }); }
function tick(x, y, s = 1, o = {}) { return poly([[x, y], [x + 30 * s, y + 36 * s], [x + 86 * s, y - 44 * s]], { w: 9, jitter: .3, pool: .6, ...o }); }
function cross(x, y, s = 1, o = {}) { return [line(x - 40 * s, y - 40 * s, x + 40 * s, y + 40 * s, { w: 9, ...o }), line(x + 40 * s, y - 40 * s, x - 40 * s, y + 40 * s, { w: 9, ...o })]; }
// a torch: barrel + head; the beam comes out of (cx, cy + 90)
function torch(cx, cy) {
  return [...rect(cx - 34, cy - 120, 68, 110, { w: 8 }), poly([[cx - 34, cy - 10], [cx - 62, cy + 60], [cx + 62, cy + 60], [cx + 34, cy - 10]], { w: 8 }),
          line(cx - 62, cy + 60, cx + 62, cy + 60, { w: 6 }), line(cx - 20, cy - 92, cx + 20, cy - 92, { w: 5 })];
}
// the metal plate: a slab, hatched; electrons sit on top
function plate(x, y, w) { const P = [[x, y], [x + w, y], [x + w, y + 70], [x, y + 70]]; return [...rect(x, y, w, 70, { w: 8 }), ...hatch(P, { w: 5, spacing: 22, angle: -.8 })]; }
function electron(cx, cy, o = {}) { return [circle(cx, cy, 22, { w: 6, a0: -2, lap: .25, ...o })]; }
// one light packet: a short wave squiggle in a bundle (wl = wavelength)
function packet(x, y, len, wl, amp, color, w = 7) {
  const p = []; for (let s = 0; s <= len; s += 3) { const env = Math.sin(Math.PI * s / len); p.push([x + s, y + Math.sin(s / wl * TAU) * amp * env]); }
  return curve(p, { color, w, jitter: .3 });
}

// ═════════ sheet ①  0–7.4: the experiment. Bright red light: nothing. Faint blue light: an electron flies out.
sheet({
  id: 1, a: 0, b: 7.4, seed: 9,
  build() {
    reseed(111);
    // left: the red torch, thick red beams (bright), on a metal plate
    E(0.04, 0.50, 'line', torch(270, 560));
    E(0.50, 1.05, 'line', [line(230, 640, 170, 1010, { color: RD, w: 22, jitter: .2, over: 0 }), line(270, 640, 270, 1010, { color: RD, w: 22, jitter: .2, over: 0 }), line(310, 640, 370, 1010, { color: RD, w: 22, jitter: .2, over: 0 })]);
    E(1.05, 1.45, 'write', T('TEZ', 120, 420, { size: 84, color: RD }));
    E(1.64, 2.02, 'line', plate(90, 1040, 380));
    E(2.02, 2.30, 'line', [...electron(170, 1010), ...electron(270, 1012), ...electron(370, 1010)]);
    E(2.30, 2.50, 'write', T('METAL', 280, 1190, { size: 56, align: 'center' }));
    E(CUE.fail, 2.86, 'line', cross(270, 1300, .9));
    E(2.86, 3.18, 'write', T('0', 380, 1330, { size: 80 }));
    pageNo(1, 3.10);
    // right: the blue torch, one thin blue beam (faint)
    E(3.74, 4.16, 'line', torch(810, 560));
    E(4.16, 4.50, 'line', line(810, 640, 810, 1010, { color: BL, w: 6, jitter: .3, over: 0 }));
    E(4.50, 4.92, 'write', T('HALKI', 700, 420, { size: 84, color: BL }));
    E(4.92, 5.22, 'line', plate(630, 1040, 380));
    E(5.22, 5.30, 'line', [...electron(720, 1010), ...electron(900, 1010)]);
    // FATAAK: an electron jumps off the plate, out of frame right, with speed marks
    E(CUE.out, 5.62, 'line', arrow(810, 1000, 980, 800, { w: 8, head: 26, via: [860, 860] }));
    E(5.62, 5.80, 'line', electron(990, 770, { w: 7 }));
    E(5.80, 6.00, 'line', [line(930, 760, 900, 780, { w: 5 }), line(940, 800, 905, 818, { w: 5 })]);
    E(6.00, 6.50, 'write', T('FATAAK!', 820, 1310, { size: 96, align: 'center' }));
    E(6.50, 6.70, 'line', line(660, 1336, 980, 1330, { color: BL, w: 8 }));
  },
  cam() {
    return [
      [0.00, 300, 700, 1.45], [1.60, 300, 820, 1.45, 0, 'eio'], [2.50, 290, 960, 1.30, 0, 'eio'],     // follow the red side down
      [3.40, 290, 960, 1.30], [3.90, 760, 760, 1.40, 0, 'eio'],                                       // across to the blue torch
      [5.10, 780, 900, 1.40, 0, 'eio'], [6.20, 760, 960, 1.20, 0, 'eio'],
      [6.70, 540, 960, 1.0, 0, 'eio'], [7.40, 540, 960, 1.0],                                         // the whole sheet before the peel
    ];
  },
});

// ═════════ sheet ②  6.95–13.04: why. Light comes in packets (photons); a blue packet carries more energy than a red one.
sheet({
  id: 2, a: 6.95, b: 13.04, seed: 16,
  build() {
    reseed(222);
    // a stream of packets: red (long waves) on top, blue (short waves) below
    E(7.24, 7.62, 'line', [packet(110, 560, 170, 46, 26, RD), packet(330, 560, 170, 46, 26, RD), packet(550, 560, 170, 46, 26, RD)]);
    E(7.62, 7.80, 'line', arrow(760, 560, 900, 560, { w: 7, head: 22 }));
    E(7.82, 8.20, 'line', [packet(110, 700, 170, 20, 26, BL), packet(330, 700, 170, 20, 26, BL), packet(550, 700, 170, 20, 26, BL)]);
    E(8.20, 8.34, 'line', arrow(760, 700, 900, 700, { w: 7, head: 22 }));
    E(8.30, 8.80, 'write', T('packets', 110, 440, { size: 72 }));
    E(CUE.photon, 9.40, 'write', T('= PHOTON', 400, 440, { size: 86 }));
    E(9.40, 9.66, 'line', rect(392, 360, 384, 104, { w: 7, over: 6 }));
    pageNo(2, 9.60);
    // energy bars per packet, with the metal's need as a dashed line (sodium ≈ 2.3 eV)
    const base = 1300, k = 190;                     // 1 eV = 190 px
    E(9.98, 10.10, 'line', line(100, base, 980, base, { w: 6, over: 0 }));
    E(10.10, 10.30, 'line', packet(600, base + 70, 170, 20, 22, BL));
    E(CUE.blue, 11.06, 'line', line(685, base - 6, 685, base - 2.7 * k, { color: BL, w: 60, jitter: .2, over: 0 }));
    E(11.06, 11.40, 'write', T('2.7 eV', 780, base - 2.7 * k + 30, { size: 60, color: BL }));
    E(11.40, 11.58, 'line', packet(220, base + 70, 170, 46, 22, RD));
    E(CUE.red, 11.84, 'line', line(305, base - 6, 305, base - 1.9 * k, { color: RD, w: 60, jitter: .2, over: 0 }));
    E(11.84, 12.10, 'write', T('1.9 eV', 360, base - 1.9 * k + 30, { size: 60, color: RD }));
    E(12.10, 12.40, 'dash', dashed([[110, base - 2.3 * k], [970, base - 2.3 * k]], { w: 5, dash: 22, gap: 14 }));
    E(12.40, 12.60, 'write', T('chahiye ~2.3', 110, base - 2.3 * k - 22, { size: 44, weight: 400 }));
  },
  cam() {
    return [
      [6.95, 540, 960, 1.0], [7.30, 520, 640, 1.35, 0, 'eio'], [8.30, 520, 600, 1.35],                 // the packets
      [8.90, 540, 540, 1.30, 0, 'eio'], [9.70, 540, 560, 1.30],                                       // PHOTON
      [10.15, 540, 1050, 1.12, 0, 'eio'], [12.62, 540, 1040, 1.12],                                   // the energy bars
    ];
  },
});

// ═════════ sheet ③  12.62–17.2: the payoff. Einstein's Nobel (a medal, no face) and a solar panel.
sheet({
  id: 3, a: 12.62, b: 17.2, seed: 23,
  build() {
    reseed(333);
    E(13.04, 13.40, 'write', T('Einstein', 110, 520, { size: 88 }));
    E(CUE.nobel, 13.70, 'line', [circle(780, 560, 110, { w: 8, a0: -2.4, lap: .3 }), circle(780, 560, 80, { w: 5, a0: -2, lap: .2 })]);
    E(13.70, 13.90, 'line', [line(730, 460, 690, 340, { color: RD, w: 14 }), line(830, 460, 870, 340, { color: RD, w: 14 })]);
    E(13.90, 14.30, 'write', T('NOBEL', 780, 580, { size: 56, align: 'center' }));
    E(14.30, 14.62, 'write', T('1921', 110, 640, { size: 80, color: RD }));
    pageNo(3, 14.62);
    // the solar panel: a tilted grid; blue packets land on it; a wire to a bulb
    const P = [[180, 1060], [700, 1000], [760, 1260], [240, 1330]];
    E(15.08, 15.40, 'line', poly([...P, P[0]], { w: 8 }));
    E(15.40, 15.66, 'line', [line(350, 1040, 410, 1306, { w: 5 }), line(525, 1020, 585, 1284, { w: 5 }), line(210, 1195, 730, 1130, { w: 5 })]);
    E(15.66, 15.90, 'line', [line(240, 1330, 230, 1420, { w: 7 }), line(700, 1270, 690, 1400, { w: 7 })]);
    E(15.90, 16.30, 'line', [...wavy(300, 760, 380, 1000, { color: BL, w: 6 }), ...wavy(500, 740, 520, 990, { color: BL, w: 6 })]);
    E(16.30, 16.70, 'line', [curve([[760, 1180], [860, 1180], [900, 1060]], { w: 6 }), circle(900, 1000, 50, { w: 7 }), line(880, 1050, 920, 1050, { w: 6 })]);
    E(16.40, 16.70, 'write', T('bijli', 830, 1460, { size: 62, color: RD }));
  },
  cam() {
    return [
      [12.62, 540, 960, 1.0], [13.10, 520, 560, 1.35, 0, 'eio'], [14.70, 520, 580, 1.35],             // the medal
      [15.20, 540, 1150, 1.25, 0, 'eio'], [16.80, 540, 1150, 1.25],                                   // the panel
    ];
  },
});

// ═════════ sheet ④  16.8–21.2: the end page. @howzat.tech, a FOLLOW box, the red tick on «follow».
sheet({
  id: 4, a: 16.8, b: FILM, seed: 36,
  build() {
    reseed(444);
    pageNo(4, 17.24);
    E(17.30, 17.76, 'write', T('@howzat.tech', 540, 900, { size: 100, align: 'center' }));
    E(17.76, 17.98, 'line', [...rect(300, 1000, 480, 130, { w: 8 }), ...rect(334, 1027, 76, 76, { w: 6, over: 4 })]);
    E(17.98, 18.24, 'write', T('FOLLOW', 600, 1092, { size: 76, align: 'center' }));
    E(CUE.tick, 19.40, 'line', tick(338, 1060, .95, { color: RD, w: 10 }));
  },
  cam() { return [[16.8, 540, 960, 1.0], [19.5, 540, 960, 1.0], [20.3, 540, 1000, 1.12, 0, 'eio'], [FILM, 540, 1000, 1.12]]; },
});

// ═════════ the cover (?cover=1): the key picture and the title, all drawn
sheet({
  id: 9, a: 99, b: 100, seed: 41, cover: true,
  build() {
    reseed(909);
    const w1 = ink.measure('Laal roshni ', { size: 104 }), w2 = ink.measure('FAIL,', { size: 104 });
    E(0, .1, 'write', TL([['Laal roshni ', K], ['FAIL,', RD]], 540 - (w1 + w2) / 2, 690, { size: 104 }));
    const w3 = ink.measure('neeli ', { size: 104 }), w4 = ink.measure('PASS?!', { size: 104 });
    E(.1, .2, 'write', TL([['neeli ', K], ['PASS?!', BL]], 540 - (w3 + w4) / 2, 820, { size: 104 }));
    E(.2, .3, 'line', [packet(170, 960, 200, 46, 26, RD, 9), packet(710, 960, 200, 20, 26, BL, 9)]);
    E(.3, .4, 'line', cross(270, 1080, .6));
    E(.4, .5, 'line', tick(780, 1080, .8));
    E(.5, .6, 'write', T('PHOTON!', 540, 1250, { size: 104, color: RD, align: 'center' }));
    E(.6, .7, 'line', circle(540, 1214, 260, { color: RD, w: 8, ry: 84, a0: -2.7, lap: .3 }));
    E(.7, .8, 'line', circle(975, 336, 40, { w: 5, a0: -2.6, lap: .3 }));
    E(.8, .9, 'write', T('1', 975, 358, { size: 58, align: 'center', jit: .3 }));
  },
  cam() { return [[0, 540, 960, 1.0]]; },
});

// ───────── camera: keys [t, cx, cy, zoom, rot, ease]; zoom eases in log space
function camAt(S, t) {
  const k = S.keys;
  if (t <= k[0][0]) return k[0];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) {
    const a = k[i - 1], b = k[i], ef = { eio, eo, ei }[b[5] || 'eio'], u = ef((t - a[0]) / (b[0] - a[0]));
    return [t, lerp(a[1], b[1], u), lerp(a[2], b[2], u), Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u)), lerp(a[4] || 0, b[4] || 0, u)];
  }
  return k[k.length - 1];
}
function matrix([, cx, cy, z, r = 0]) {
  if (z >= 1 && !r) { const hw = W / 2 / z, hh = H / 2 / z; cx = clamp(cx, hw, W - hw); cy = clamp(cy, hh, H - hh); }
  const a = z * Math.cos(r), b = z * Math.sin(r), c = -b, d = a;
  return [a, b, c, d, W / 2 - (a * cx + c * cy), H / 2 - (b * cx + d * cy)];
}

// ───────── draw one sheet at one moment into an ImageData
const LIFT = 22;
const pcv = document.createElement('canvas'); pcv.width = W; pcv.height = H;
const px = pcv.getContext('2d', { willReadFrequently: true });
function drawSheet(S, t, out) {
  const f = Math.floor(t * 12 + 1e-6), tq = f / 12, boil = f % 3;
  const M = matrix(camAt(S, t));
  ink.clear(); ink.setCamera(M);
  S.EL.forEach((e, i) => {
    const p = clamp((tq - e.t0) / (e.t1 - e.t0));
    if (p <= 0) return;
    const items = S.BUILD[boil][i], lens = items.map(lenOf), tot = lens.reduce((a, b) => a + b, 0) + LIFT * (items.length - 1);
    let left = p >= 1 ? Infinity : p * tot;
    for (let k = 0; k < items.length && left > 0; k++) {
      const it = items[k];
      if (it.T) ink.write(it.T, left); else ink.stroke(it, left);
      left -= lens[k] + LIFT;
    }
  });
  px.setTransform(1, 0, 0, 1, 0, 0); px.fillStyle = '#f8f7f3'; px.fillRect(0, 0, W, H);
  px.setTransform(...M); px.imageSmoothingQuality = 'high'; px.drawImage(S.paperC, 0, 0); px.setTransform(1, 0, 0, 1, 0, 0);
  composeOn(px.getImageData(0, 0, W, H).data, ink, out);
  return out;
}

// ───────── the peel: the corner lifts, a fold line sweeps from bottom-right to top-left, the sheet is pulled away
const imA = X.createImageData(W, H), imB = X.createImageData(W, H);
const cA = document.createElement('canvas'); cA.width = W; cA.height = H;
const cB = document.createElement('canvas'); cB.width = W; cB.height = H;
const V = (a, b) => [b[0] - a[0], b[1] - a[1]];
const nrm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const P = (o, u, s) => [o[0] + u[0] * s, o[1] + u[1] * s];
function peelFrame(t, PL) {
  const SA = SHEETS[PL.from], SB = SHEETS[PL.to];
  const u = eio((t - PL.a) / (PL.b - PL.a));
  drawSheet(SA, Math.min(t, PL.a), imA); cA.getContext('2d').putImageData(imA, 0, 0);
  drawSheet(SB, t, imB); cB.getContext('2d').putImageData(imB, 0, 0);
  const n = nrm([-W, -H]), BR = [W, H], diag = Math.hypot(W, H), s = lerp(-20, diag + 260, u);
  const F = P(BR, n, s), tv = [-n[1], n[0]];
  const half = (sign) => { X.beginPath(); const L = 5000; const a = P(F, tv, -L), b = P(F, tv, L); X.moveTo(...a); X.lineTo(...b); X.lineTo(...P(b, n, sign * L)); X.lineTo(...P(a, n, sign * L)); X.closePath(); };
  X.drawImage(cB, 0, 0);
  X.save(); half(-1); X.clip();
  let g = X.createLinearGradient(...F, ...P(F, n, -46)); g.addColorStop(0, 'rgba(70,63,51,.14)'); g.addColorStop(1, 'rgba(70,63,51,0)');
  X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore();
  X.save(); half(1); X.clip(); X.drawImage(cA, 0, 0); X.restore();
  const refl = p => { const d = (p[0] - F[0]) * n[0] + (p[1] - F[1]) * n[1]; return P(p, n, -2 * d * .86); };
  const corners = [[0, 0], [W, 0], [W, H], [0, H]], poly2 = [];
  for (let i = 0; i < 4; i++) {
    const p = corners[i], q = corners[(i + 1) % 4], dp = (p[0] - F[0]) * n[0] + (p[1] - F[1]) * n[1], dq = (q[0] - F[0]) * n[0] + (q[1] - F[1]) * n[1];
    if (dp < 0) poly2.push(p);
    if ((dp < 0) !== (dq < 0)) { const r = dp / (dp - dq); poly2.push([lerp(p[0], q[0], r), lerp(p[1], q[1], r)]); }
  }
  if (poly2.length > 2) {
    const fl = poly2.map(refl);
    X.save(); X.beginPath(); fl.forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.closePath();
    X.save(); X.shadowColor = 'rgba(60,52,40,.16)'; X.shadowBlur = 18; X.shadowOffsetX = -4; X.shadowOffsetY = -3;
    const g2 = X.createLinearGradient(...F, ...P(F, n, 520)); g2.addColorStop(0, '#e2e0d9'); g2.addColorStop(.35, '#efede8'); g2.addColorStop(1, '#f7f6f2');
    X.fillStyle = g2; X.fill(); X.restore();
    X.strokeStyle = 'rgba(150,142,128,.35)'; X.lineWidth = 1; X.stroke(); X.restore();
  }
}

// ───────── captions: a torn slip of the same paper over the bottom; Hinglish, written on chunk by chunk, one line at a time
let TLM = null, CAP = [];
const CAP_SIZE = 52, CAP_ROW = 64, CAP_W = 960;
function buildCaptions() {
  const lines = TLM.lines, ch = TLM.chunks;
  X.save(); X.font = `700 ${CAP_SIZE}px "Kalam"`;
  CAP = lines.map((L, i) => {
    const cs = ch.filter(c => c.line === L.i);
    const t1 = Math.min(i + 1 < lines.length ? lines[i + 1].s - .06 : FILM, L.e + .7);
    const rows = [[]]; let w = 0;
    for (const c of cs) {
      const cw = X.measureText((rows[rows.length - 1].length ? ' ' : '') + c.text).width;
      if (w + cw > CAP_W && rows[rows.length - 1].length) { rows.push([]); w = 0; }
      const lead = rows[rows.length - 1].length ? X.measureText(' ').width : 0;
      rows[rows.length - 1].push({ ...c, x: w + lead, w: X.measureText(c.text).width }); w += lead + X.measureText(c.text).width;
    }
    rows.forEach(r => { r.width = r.length ? r[r.length - 1].x + r[r.length - 1].w : 0; });
    return { t0: L.s, t1, rows, width: Math.max(...rows.map(r => r.width)) };
  });
  X.restore();
}
function drawSub(t) {
  const c = CAP.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const al = Math.min(1, (t - c.t0) / .1, (c.t1 - t) / .12);
  const nr = c.rows.length, w = c.width + 72, x0 = (W - w) / 2, y0 = 1450, y1 = y0 + 40 + nr * CAP_ROW;
  const R = mulberry(Math.round(c.t0 * 100) * 31 + 7);
  X.save(); X.globalAlpha = clamp(al);
  X.beginPath(); X.moveTo(x0, y0); X.lineTo(x0 + w, y0);
  for (let y = y0; y <= y1; y += 7) X.lineTo(x0 + w + (R() - .5) * 8, y);
  X.lineTo(x0, y1);
  for (let y = y1; y >= y0; y -= 7) X.lineTo(x0 + (R() - .5) * 8, y);
  X.closePath();
  X.fillStyle = 'rgba(251,250,247,.96)'; X.fill();
  X.strokeStyle = 'rgba(70,63,51,.18)'; X.lineWidth = 1; X.stroke();
  X.fillStyle = '#1B1C20'; X.font = `700 ${CAP_SIZE}px "Kalam"`; X.textBaseline = 'alphabetic';
  c.rows.forEach((r, ri) => {
    const rx = (W - r.width) / 2, ry = y0 + 20 + CAP_ROW * (ri + 1) - 14;
    for (const k of r) {
      if (t < k.s) continue;
      const u = clamp((t - k.s) / Math.min(.28, Math.max(.12, (k.e - k.s) * .6)));       // written on, left to right
      X.save(); X.beginPath(); X.rect(rx + k.x - 6, ry - CAP_SIZE, (k.w + 12) * u, CAP_SIZE * 1.5); X.clip();
      X.fillText(k.text, rx + k.x, ry); X.restore();
    }
  });
  X.restore();
}

const IM = X.createImageData(W, H);
function sheetAt(t) {
  let i = 0; while (i < PEELS.length && t >= PEELS[i].a) i++;
  return SHEETS[i];
}
function renderFilm(t) {
  if (COVER) { drawSheet(SHEETS[4], 99, IM); X.putImageData(IM, 0, 0); return; }
  const PL = PEELS.find(p => t >= p.a && t < p.b);
  if (PL) peelFrame(t, PL);
  else { drawSheet(sheetAt(t), t, IM); X.putImageData(IM, 0, 0); }
  if (SUBS) drawSub(t);
}

async function boot() {
  const fonts = [
    new FontFace('Kalam', 'url(fonts/Kalam-Bold.ttf)', { weight: '700' }),
    new FontFace('Kalam', 'url(fonts/Kalam-Regular.ttf)', { weight: '400' }),
  ];
  for (const f of fonts) { await f.load(); document.fonts.add(f); }
  setGlyphs(await (await fetch('glyphs.json')).json());
  TLM = await (await fetch('timings.json')).json();
  buildCaptions();
  for (const S of SHEETS) {
    if (S.cover && !COVER) continue;
    if (!S.cover && COVER) continue;
    CUR = S;
    for (B = 0; B < 3; B++) { NI = 0; setBoil(B); S.build(); }
    setBoil(0);
    S.keys = S.cam();
    S.paperC = paperCanvas(makePaper(S.seed));
  }
  window.DUR = FILM;
  window.render = t => renderFilm(t);
  const ev = [];
  for (const S of SHEETS) {
    if (S.cover) continue;
    S.EL.forEach((e, i) => {
      const items = S.BUILD[0][i], lens = items.map(lenOf), tot = lens.reduce((a, b) => a + b, 0) + LIFT * (items.length - 1);
      let acc = 0;
      items.forEach((it, k) => {
        const a = e.t0 + (e.t1 - e.t0) * acc / tot, b = e.t0 + (e.t1 - e.t0) * (acc + lens[k]) / tot;
        const segs = it.T ? it.T.gl.map(g => ({ t: a + (b - a) * g.L0 / it.T.L, d: (b - a) * g.len / it.T.L * .9, v: g.len / Math.max(1e-3, (b - a) * g.len / it.T.L) })) : [{ t: a, d: b - a, v: lens[k] / Math.max(1e-3, b - a) }];
        if (e.t1 - e.t0 > .02) for (const g of segs) ev.push({ t: +g.t.toFixed(4), d: +g.d.toFixed(4), type: e.kind, col: e.color, v: Math.round(g.v), pan: +clamp(e.x / W * 2 - 1, -1, 1).toFixed(3), sheet: S.id });
        acc += lens[k] + LIFT;
      });
    });
  }
  for (const p of PEELS) ev.push({ t: p.a, type: 'peel', d: p.b - p.a });
  for (const [k, v] of Object.entries(CUE)) ev.push({ t: v, type: 'cue', name: k });
  window.EV = ev.filter(e => e.t > -1e-6 && e.t < FILM).sort((a, b) => a.t - b.t);
  window.READY = true;
}
boot();
