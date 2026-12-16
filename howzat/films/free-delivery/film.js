// Marker on Paper · «49 aur daalo... delivery FREE?» — Howzat Tech reel, 1080×1920, 23.7 s (TREATMENT.md has the shot list).
// window.render(t): seconds of the whole reel. ?nosubs=1 hides the caption slip. ?cover=1 draws the cover sheet.
//
// Five sheets of paper. Each element = one pen action [t0, t1] holding strokes and/or laid-out letters, drawn in
// registration order; every sheet is built three times (boil 0/1/2) with the same seeds and time is held on twos.
// The camera moves over the paper: strokes, letters and the paper itself are drawn THROUGH it, then the ink is laid on.
// Transitions: peel ①→②, push through the scooter's wheel ②→③ (match cut on the number line's dot), peel ③→④, peel ④→⑤.
// Engine (camera, peel, element timeline) adapted from the library's Marker on Paper demo film.js.
import { clamp, lerp, mulberry, TAU } from '/core/lib.js';
import { W, H, Ink, Stroke, line, poly, curve, arc, circle, rect, arrow, arrow2, dashed, makePaper, composeOn, paperCanvas, reseed, setBoil, setGlyphs } from './pen.js';

const Q = new URLSearchParams(location.search);
const FILM = 23.7;
const SUBS = !Q.has('nosubs'), COVER = Q.has('cover');
const cv = document.getElementById('c'), X = cv.getContext('2d');
const K = 'black', RD = 'red', BL = 'blue';
const ink = new Ink();
const eio = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eo = t => 1 - Math.pow(1 - clamp(t), 3), ei = t => Math.pow(clamp(t), 2.6);

// transitions and music cues (whole-reel seconds; mix.py reads them from events.json)
const PEELS = [{ a: 7.00, b: 7.50, from: 0, to: 1 }, { a: 16.25, b: 16.65, from: 2, to: 3 }, { a: 20.30, b: 20.72, from: 3, to: 4 }];
const PUSH = { a: 11.35, cut: 11.84 };
const CUE = { gap: 3.75, fill: 5.95, same: 10.66, moved: 14.15, flag: 14.6, circle: 19.15, tick: 21.62 };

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
function TL(parts, x, y, o = {}) {           // a line of mixed colours, written left to right: [[text, colour], ...]
  const out = []; let cx = x;
  for (const [s, col] of parts) { const t = T(s, cx, y, { ...o, color: col }); out.push(t); cx += t.T.w; }
  out.right = cx; return out;
}
function pageNo(n, t) {
  E(t, t + .2, 'line', circle(975, 336, 40, { w: 5, a0: -2.6, lap: .3 }));
  E(t + .21, t + .3, 'write', T(String(n), 975, 358, { size: 58, align: 'center', jit: .3 }));
}
function question(s, t0, t1) { E(t0, t1, 'write', T(s, 80, 380, { size: 96 })); }
function sheet(def) { SHEETS.push({ EL: [], BUILD: [[], [], []], ...def }); }

// a shopping cart, origin = basket top-left, s = scale
function cart(ox, oy, s, w = 9) {
  const p = (x, y) => [ox + x * s, oy + y * s], o = { w: w * Math.sqrt(s) };
  return {
    basket: [line(...p(0, 0), ...p(680, 0), { ...o, over: 7 * s }), line(...p(680, 0), ...p(610, 300), { ...o, over: 6 * s }),
             line(...p(610, 300), ...p(80, 300), { ...o, over: 6 * s }), line(...p(80, 300), ...p(0, 0), { ...o, over: 6 * s })],
    rim: line(...p(14, 46), ...p(668, 46), { w: o.w * .6, bow: .01 }),
    handle: [line(...p(0, 0), ...p(-80, -80), o), line(...p(-80, -80), ...p(-132, -80), { ...o, over: 0 })],
    rail: poly([p(80, 300), p(92, 360), p(622, 360)], o),
    wheels: [circle(...p(160, 410), 34 * s, { ...o, a0: -1.2 }), circle(...p(540, 410), 34 * s, { ...o, a0: -1.2 })],
    center: p(340, 190),
  };
}
// a shopping bag: top edge centred on cx
function bag(cx, top, w, h) {
  const k = w * .08;
  return [poly([[cx - w / 2, top], [cx + w / 2, top], [cx + w / 2 + k, top + h], [cx - w / 2 - k, top + h], [cx - w / 2, top]], { w: 8 }),
          arc(cx, top, w * .24, Math.PI * 1.02, Math.PI * 1.98, { w: 7 })];
}
// a delivery scooter: front wheel at (cx + 70, y), radius 34 (the push-through target on sheet ②)
function scooter(cx, y) {
  const o = { w: 7 };
  return [circle(cx - 70, y, 30, { ...o, a0: -1.5 }), circle(cx + 70, y, 34, { ...o, a0: -1.5 }),
          line(cx - 70, y - 42, cx + 48, y - 42, { ...o, over: 4 }), line(cx + 48, y - 42, cx + 84, y - 150, o),
          line(cx + 62, y - 152, cx + 112, y - 158, { ...o, over: 0 }), line(cx + 70, y - 2, cx + 84, y - 150, { w: 5 }),
          ...rect(cx - 118, y - 128, 84, 70, { w: 7 }), line(cx - 76, y - 58, cx - 70, y - 42, { w: 6 })];
}
function tick(x, y, s = 1, o = {}) { return poly([[x, y], [x + 30 * s, y + 36 * s], [x + 86 * s, y - 44 * s]], { w: 9, jitter: .3, pool: .6, ...o }); }
function scribble(x0, y0, x1, y1, n = 13) {
  const zz = [];
  for (let i = 0; i <= n; i++) zz.push([x0 + (x1 - x0) * (i / n) + (i % 2 ? 10 : -10), (i % 2 ? y1 : y0) + Math.sin(i * 1.7) * 6]);
  return curve(zz, { w: 7, jitter: .3, pool: .6, smooth: 1 });
}

// ═════════ sheet ①  0–7.5: the problem. Cart ₹150 (blue), the free line at ₹199, the gap in red; chocolate in, gap filled red.
const G1 = {};
sheet({
  id: 1, a: 0, b: 7.5, seed: 8,
  build() {
    reseed(101);
    const C = cart(220, 600, 1);
    E(0.04, 0.80, 'line', C.basket);
    E(0.80, 0.92, 'line', C.rim);
    E(0.92, 1.12, 'line', C.handle);
    E(1.12, 1.45, 'line', [C.rail, ...C.wheels]);
    E(1.48, 1.92, 'write', T('₹150', 540, 836, { size: 112, color: BL, align: 'center' }));
    question('Delivery FREE?', 2.30, 2.86);
    // the track, the blue part we have, the free line
    const x0 = 120, x199 = 960, x150 = x0 + (x199 - x0) * 150 / 199, by = 1160;
    E(2.90, 3.02, 'line', line(x0, by, x199, by, { w: 6, bow: .003, over: 0 }));
    E(3.02, 3.22, 'line', line(x0, by, x150, by, { color: BL, w: 34, jitter: .2, bow: 0, over: 0 }));
    E(3.24, 3.38, 'dash', dashed([[x199, 1095], [x199, 1240]], { w: 6, dash: 22, gap: 14 }));
    E(3.40, 3.70, 'write', [T('₹199', x199, 990, { size: 52, align: 'center' }), T('FREE', x199, 1066, { size: 72, align: 'center' })]);
    // red: what the app wants from you
    E(3.75, 3.92, 'line', arrow2(x150 + 8, 1214, x199 - 8, 1214, { color: RD, w: 6, head: 18, spread: 2.5 }));
    E(3.94, 4.42, 'write', T('+₹49 ?', (x150 + x199) / 2, 1304, { size: 84, color: RD, align: 'center' }));
    pageNo(1, 4.30);
    E(4.62, 4.90, 'line', rect(872, 1002, 176, 84, { w: 6, over: 6 }));          // «delivery FREE!»: boxed
    // the chocolate goes in (black), then the gap is filled: the answer, the last red stroke
    const cx = 728, cy = 676, a = -.12, ca = Math.cos(a), sa = Math.sin(a);
    const R = (x, y) => [cx + x * ca - y * sa, cy + x * sa + y * ca];
    E(5.42, 5.80, 'line', [poly([R(-72, -34), R(72, -34), R(72, 34), R(-72, 34), R(-72, -34)], { w: 7 }),
      line(...R(0, -34), ...R(0, 34), { w: 5 }), line(...R(-72, 0), ...R(72, 0), { w: 5 }), line(...R(-36, -34), ...R(-36, 34), { w: 4 }), line(...R(36, -34), ...R(36, 34), { w: 4 })]);
    E(5.80, 5.93, 'line', arrow(880, 470, 790, 600, { w: 6, head: 22, via: [860, 545] }));
    E(5.95, 6.30, 'line', line(x150 + 4, by, x199 - 2, by, { color: RD, w: 34, jitter: .2, bow: 0, over: 0 }));
    Object.assign(G1, { by });
  },
  cam() {
    return [
      [0.00, 330, 700, 1.55], [0.80, 732, 760, 1.55], [1.12, 400, 660, 1.55], [1.45, 560, 960, 1.55],
      [1.95, 540, 860, 1.55], [2.35, 540, 960, 1.0, 0, 'eio'],               // pull back: the question, the track
      [5.30, 540, 960, 1.0], [5.75, 694, 1090, 1.4, 0, 'eio'],               // lean in: chocolate in, the gap filled (texts wholly in or out)
      [7.50, 694, 1090, 1.4],
    ];
  },
});

// ═════════ sheet ②  7.5–11.84: the reason. ₹100 and ₹300 (blue), the same scooter under each, red ≈ same.
const G2 = { wheel: [430, 1040] };
sheet({
  id: 2, a: 7.5, b: PUSH.cut, seed: 15,
  build() {
    reseed(202);
    E(7.55, 7.92, 'line', bag(300, 560, 210, 220));
    E(7.92, 8.28, 'write', T('₹100', 300, 708, { size: 72, color: BL, align: 'center' }));
    E(8.32, 8.72, 'line', bag(780, 500, 300, 290));
    E(8.72, 9.12, 'write', T('₹300', 780, 690, { size: 92, color: BL, align: 'center' }));
    question('Kharcha?', 9.10, 9.50);
    pageNo(2, 9.50);
    E(9.78, 10.10, 'line', scooter(360, 1040));
    E(10.10, 10.36, 'line', scooter(780, 1040));
    E(10.36, 10.52, 'line', [line(250, 1180, 470, 1180, { w: 24, jitter: .2, bow: 0, over: 0 }), line(670, 1180, 890, 1180, { w: 24, jitter: .2, bow: 0, over: 0 })]);
    E(10.52, 10.64, 'write', [T('kharcha', 360, 1262, { size: 46, weight: 400, align: 'center' }), T('kharcha', 780, 1262, { size: 46, weight: 400, align: 'center' })]);
    E(10.66, 10.90, 'write', T('≈', 575, 1222, { size: 130, color: RD, align: 'center' }));
    E(10.92, 11.28, 'write', T('same!', 575, 1340, { size: 66, color: RD, align: 'center' }));
  },
  cam() {
    const zc = 16;
    return [
      [7.50, 540, 960, 1.0], [10.40, 540, 960, 1.0], [10.75, 520, 1209, 1.35, 0, 'eio'],   // lean in on the red ≈ (question wholly out)
      [PUSH.a, 520, 1209, 1.35], [PUSH.cut, G2.wheel[0], G2.wheel[1], zc, 0, 'ei'],        // push through the front wheel
    ];
  },
});

// ═════════ sheet ③  11.84–16.65: the proof. The wheel becomes the dot at ₹149; the blue FREE flag is scribbled out, red to ₹199.
sheet({
  id: 3, a: PUSH.cut, b: 16.65, seed: 22,
  build() {
    reseed(303);
    E(11.0, 11.01, 'line', circle(430, 1040, 34, { w: 7, a0: -1.5 }));               // already there when we arrive (match cut)
    question('FREE kab?', 11.90, 12.32);
    pageNo(3, 12.32);
    E(12.62, 12.92, 'line', arrow(80, 1040, 1000, 1040, { w: 7, head: 26 }));
    E(12.92, 13.04, 'line', [line(130, 1012, 130, 1068, { w: 6 }), line(730, 1012, 730, 1068, { w: 6 })]);
    E(13.04, 13.40, 'write', [T('₹99', 130, 1140, { size: 60, align: 'center' }), T('₹149', 430, 1140, { size: 60, align: 'center' }), T('₹199', 730, 1140, { size: 60, align: 'center' })]);
    E(13.40, 13.56, 'line', [line(430, 1004, 430, 800, { w: 7, over: 0 }), poly([[430, 800], [600, 800], [600, 880], [430, 880]], { color: BL, w: 7 })]);
    E(13.56, 13.76, 'write', T('FREE', 515, 862, { size: 54, color: BL, align: 'center' }));
    E(13.78, 14.12, 'line', scribble(420, 780, 616, 900));                            // «149 se...»: scribbled out
    E(14.15, 14.55, 'line', arrow(520, 762, 724, 770, { color: RD, w: 7, head: 24, via: [630, 640] }));
    E(14.60, 14.80, 'line', [line(730, 1004, 730, 800, { w: 7, over: 0 }), poly([[730, 800], [900, 800], [900, 880], [730, 880]], { color: RD, w: 7 })]);
    E(14.80, 15.05, 'write', T('FREE', 815, 862, { size: 54, color: RD, align: 'center' }));
    E(15.10, 15.50, 'line', circle(730, 1120, 84, { color: RD, w: 7, ry: 52, a0: -2.7, lap: .35 }));
  },
  cam() {
    return [
      [PUSH.cut, 430, 1040, 16], [12.55, 540, 960, 1.0, 0, 'eo'],                    // pull out of the dot
      [13.62, 540, 960, 1.0], [14.10, 600, 1150, 1.3, 0, 'eio'],                     // lean in on the move to ₹199 (₹99 and the question wholly out)
      [16.65, 600, 1150, 1.3],
    ];
  },
});

// ═════════ sheet ④  16.25–20.72: the verdict. TUM gets FREE delivery (black ✓); APP gets the bigger cart, circled red.
sheet({
  id: 4, a: 16.25, b: 20.72, seed: 29,
  build() {
    reseed(404);
    question('Fayda kiska?', 16.62, 17.08);
    pageNo(4, 17.08);
    E(17.10, 17.32, 'write', T('TUM:', 80, 560, { size: 80 }));
    const fd = T('FREE delivery', 80, 664, { size: 64 });
    E(17.34, 17.76, 'write', fd);
    E(17.78, 17.96, 'line', tick(80 + fd.T.w + 28, 630, .8));
    E(18.03, 18.22, 'write', T('APP:', 80, 860, { size: 80 }));
    const c1 = cart(170, 960, .3);
    E(18.22, 18.44, 'line', [...c1.basket, ...c1.handle, c1.rail, ...c1.wheels]);
    E(18.44, 18.58, 'write', T('₹150', 272, 1030, { size: 40, color: BL, align: 'center' }));
    E(18.58, 18.68, 'line', arrow(398, 1022, 472, 1022, { w: 6, head: 18 }));
    const c2 = cart(560, 900, .55);
    E(18.68, 18.94, 'line', [...c2.basket, ...c2.handle, c2.rail, ...c2.wheels]);
    E(18.94, 19.13, 'write', T('₹199+', 747, 1020, { size: 66, color: BL, align: 'center' }));
    E(19.15, 19.52, 'line', circle(712, 1010, 270, { color: RD, w: 8, ry: 205, a0: -2.6, lap: .3 }));   // the last red circle
  },
  cam() { return [[16.25, 540, 960, 1.0], [16.62, 540, 960, 1.0], [19.70, 540, 960, 1.08, 0, 'eio'], [20.72, 540, 960, 1.08]]; },
});

// ═════════ sheet ⑤  20.3–23.7: the end page. @howzat.tech, a FOLLOW box, the red tick on «follow».
sheet({
  id: 5, a: 20.3, b: FILM, seed: 36,
  build() {
    reseed(505);
    pageNo(5, 20.55);
    E(20.62, 21.08, 'write', T('@howzat.tech', 540, 900, { size: 100, align: 'center' }));
    E(21.08, 21.30, 'line', [...rect(300, 1000, 480, 130, { w: 8 }), ...rect(334, 1027, 76, 76, { w: 6, over: 4 })]);
    E(21.30, 21.56, 'write', T('FOLLOW', 600, 1092, { size: 76, align: 'center' }));
    E(21.62, 21.86, 'line', tick(338, 1060, .95, { color: RD, w: 10 }));
  },
  cam() { return [[20.3, 540, 960, 1.0], [21.95, 540, 960, 1.0], [22.65, 540, 1000, 1.12, 0, 'eio'], [FILM, 540, 1000, 1.12]]; },
});

// ═════════ the cover (?cover=1): the key picture and the title, all drawn
sheet({
  id: 9, a: 99, b: 100, seed: 41, cover: true,
  build() {
    reseed(909);
    E(0, .1, 'write', T('49 aur daalo...', 540, 690, { size: 116, align: 'center' }));
    const w1 = ink.measure('delivery ', { size: 116 }), w2 = ink.measure('FREE?', { size: 116 });
    E(.1, .2, 'write', TL([['delivery ', K], ['FREE?', RD]], 540 - (w1 + w2) / 2, 820, { size: 116 }));
    const c = cart(403, 905, .5);
    E(.2, .3, 'line', [...c.basket, c.rim, ...c.handle, c.rail, ...c.wheels]);
    E(.3, .4, 'write', T('₹150', 573, 1012, { size: 58, color: BL, align: 'center' }));
    E(.4, .5, 'write', T('TRAP!', 540, 1250, { size: 104, color: RD, align: 'center' }));
    E(.5, .6, 'line', circle(540, 1214, 170, { color: RD, w: 8, ry: 64, a0: -2.7, lap: .3 }));
    E(.6, .7, 'line', circle(975, 336, 40, { w: 5, a0: -2.6, lap: .3 }));
    E(.7, .8, 'write', T('1', 975, 358, { size: 58, align: 'center', jit: .3 }));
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
  if (t < PEELS[0].a) return SHEETS[0];
  if (t < PUSH.cut) return SHEETS[1];
  if (t < PEELS[1].a) return SHEETS[2];
  if (t < PEELS[2].a) return SHEETS[3];
  return SHEETS[4];
}
function renderFilm(t) {
  if (COVER) { drawSheet(SHEETS[5], 99, IM); X.putImageData(IM, 0, 0); return; }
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
  ev.push({ t: PUSH.a, type: 'push', d: PUSH.cut - PUSH.a });
  for (const [k, v] of Object.entries(CUE)) ev.push({ t: v, type: 'cue', name: k });
  window.EV = ev.filter(e => e.t > -1e-6 && e.t < FILM).sort((a, b) => a.t - b.t);
  window.READY = true;
}
boot();
