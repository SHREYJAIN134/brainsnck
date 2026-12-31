// "Hawk-Eye kar leta hai... electron pe NAHI?! Uncertainty" — the whole reel as data: every stroke with its time, the one
// wipe, the camera, the subtitle chunks and the sound events. World units: the board's slate (x 0…6400, y 0…1700); FL panel
// x 0…3200, FR panel x 3200…6400 (the seam at 3200). Portrait 1080×1920: camera s = screen px per world unit.
// Voice: ElevenLabs Bunty, one take (bunty.mp3); chunk times come from TL (timings.js, aligned to Bunty's pauses).
import { clamp, lerp, eio } from '/core/lib.js';
import { Stroke, catmull, rng } from './chalk.js';
import { writeLatin, latinWidth } from './hand.js';

const CAP = 630;

export function build(W = 1080, H = 1920, cover = false) {
  const S = [], EV = [], TX = [];
  const TL = window.TL, CH = TL.chunks, LS = i => TL.lines[i].s, CK = txt => CH.find(c => c.text === txt);
  const add = (arr, extra = {}) => { arr.forEach(s => { Object.assign(s, extra); S.push(s); }); return arr; };
  const text = (id, txt, strokes, t1 = 1e9, pad = 8) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of strokes) for (const [x, y] of s.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    TX.push({ id, text: txt, box: [x0 - pad, y0 - pad, x1 + pad, y1 + pad], t0: strokes[0].t0, t1 });
  };
  const cue = (name, t) => EV.push({ t: +t.toFixed(3), type: 'cue', name });
  const ln = (pts, o, t0, dur, smooth = false) => {
    const s = new Stroke(smooth ? catmull(pts, 10) : pts, { kind: 'write', w: 8, taper: .18, taperLen: .2, land: .6, skip: .12, endSpecks: true, specks: .6, wob: 1.2, wav: 220, ...o });
    s.t0 = t0; s.t1 = t0 + dur; return s;
  };
  const word = (txt, x, by, cap, t, o = {}) => writeLatin(txt, x, by, cap * CAP / 630, t, { lspeed: 60, ...o });
  const wid = (txt, cap) => latinWidth(txt, cap);
  const circ = (cx, cy, rx, ry, a0 = -2.2, turn = 1.05, n = 44) => { const P = []; for (let k = 0; k <= n; k++) { const a = a0 + k / n * Math.PI * 2 * turn; P.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return P; };
  const tick = (x, y, sz, t, color = 'white') => ln([[x, y], [x + sz * .35, y + sz * .4], [x + sz, y - sz * .55]], { w: 8, taper: .3, color }, t, .16);
  // the symbols the single-line font lacks, as chalk strokes in a cap-high box: Δ, ≥, ħ
  const delta = (x, by, cap, t, o = {}) => { const w = cap * .78; const s = ln([[x + w / 2, by - cap], [x, by], [x + w, by], [x + w / 2 - 4, by - cap - 4]], { w: cap * .06, color: o.color || 'white', taper: .1 }, t, .13); return { s, x: x + w + cap * .12, end: t + .13 }; };
  const geq = (x, by, cap, t) => { const w = cap * .62, m = by - cap * .55; const a = ln([[x, m - cap * .32], [x + w, m], [x, m + cap * .32]], { w: cap * .055, taper: .1 }, t, .14);
    const b = ln([[x, m + cap * .5], [x + w, m + cap * .5]], { w: cap * .055, taper: .1 }, t + .16, .08); return { s: [a, b], x: x + w + cap * .2, end: t + .25 }; };

  if (cover) return buildCover();

  // ───────── 1 · "Hawk-Eye ball ki jagah aur speed dono naapta hai." — the ball, its path, two ticks
  const T = {};
  const he = add(word('HAWK-EYE', 170, 430, 110, .08, { seed: 3, lspeed: 130 }));
  text('he', 'HAWK-EYE', he); cue('he', .08);
  const BC = [330, 820], BR = 86;
  const ball = add([ln(circ(BC[0], BC[1], BR, BR), { w: 9, taper: .06 }, he.end + .04, .3, true)]);
  add([ln([[BC[0] - 44, BC[1] - 72], [BC[0] - 18, BC[1] - 20], [BC[0] - 18, BC[1] + 24], [BC[0] - 46, BC[1] + 74]], { w: 5, taper: .2 }, ball[0].t1 + .02, .12, true),
       ln([[BC[0] + 40, BC[1] - 76], [BC[0] + 16, BC[1] - 22], [BC[0] + 16, BC[1] + 22], [BC[0] + 42, BC[1] + 76]], { w: 5, taper: .2 }, ball[0].t1 + .14, .12, true)]);
  cue('ball', ball[0].t0);
  // the tracked path: a dotted arc to the stumps, written as the voice says "jagah aur speed"
  const path = []; for (let k = 0; k <= 9; k++) { const u = k / 9; path.push([lerp(BC[0] + 130, 1260, u), BC[1] - 40 - 250 * Math.sin(Math.PI * u * .8) + 260 * u * u]); }
  T.path = CK('jagah aur speed').s;
  path.forEach((p, k) => { if (k % 1 === 0) add([ln([[p[0] - 16, p[1]], [p[0] + 16, p[1] + 2]], { w: 7, taper: .2 }, T.path + k * .05, .035)]); });
  const XC = path[9];
  const xh = add([ln(circ(XC[0], XC[1], 46, 46), { w: 6, taper: .1, color: 'orange' }, T.path + .55, .22, true),
    ln([[XC[0] - 70, XC[1]], [XC[0] + 70, XC[1]]], { w: 5, color: 'orange', taper: .1 }, T.path + .78, .06), ln([[XC[0], XC[1] - 70], [XC[0], XC[1] + 70]], { w: 5, color: 'orange', taper: .1 }, T.path + .85, .06)]);
  cue('cross', T.path + .55);
  const jg = add(word('JAGAH', 660, 1250, 96, T.path + .95, { seed: 5, lspeed: 140 }));
  add([tick(jg.x + 50, 1215, 70, jg.end + .03)]); text('jg', 'JAGAH', jg);
  T.both = CK('dono naapta hai.').s;
  const sp = add(word('SPEED', 660, 1420, 96, T.both + .02, { seed: 6, lspeed: 140 }));
  add([tick(sp.x + 50, 1385, 70, sp.end + .03)]); text('sp', 'SPEED', sp);
  cue('tick1', jg.end + .03); cue('tick2', sp.end + .03);

  // ───────── 2 · "Electron ki? Dono ek saath NAHI!" — a tiny dot, and the board says no
  T.el = LS(1);
  const EC = [2050, 800];
  const eDot = add([ln(circ(EC[0], EC[1], 26, 26, 0, 1.2, 24), { w: 12, taper: .05 }, T.el + .05, .14, true)]);
  const eo = add([ln(circ(EC[0], EC[1], 240, 100, -2.6), { w: 5, taper: .1 }, T.el + .22, .42, true)]);
  const el = add(word('ELECTRON?', 1700, 450, 104, T.el + .35, { seed: 8, lspeed: 150 }));
  text('el', 'ELECTRON?', el); cue('el', T.el + .05);
  T.nahi = CK('Dono ek saath NAHI!').s;
  const js = add(word('JAGAH + SPEED', 1680, 1180, 86, T.nahi + .02, { seed: 9, lspeed: 170 }));
  const nh = add(word('NAHI!', 1900, 1420, 150, Math.max(js.end + .02, T.nahi + .62), { seed: 10, lspeed: 70, color: 'orange' }));
  text('js', 'JAGAH + SPEED', js); text('nh', 'NAHI!', nh); cue('nahi', nh[0].t0);

  // ───────── 3 · "Jagah jitni pakki, speed utni dhundhli." — two bumps across the seam: one sharp, one smeared
  T.whip = LS(2) - .05; cue('whip', T.whip);
  const AX0 = 3490, AX1 = 4830, AY = 960;
  const axis = add([ln([[AX0, AY], [AX1, AY + 4]], { w: 8, taper: .04 }, LS(2) + .2, .3)]);
  const bump = (cx, hw, h, n = 26) => { const P = []; for (let k = 0; k <= n; k++) { const u = k / n * 2 - 1; P.push([cx + u * hw * 1.6, AY - h * Math.exp(-u * u * 4)]); } return P; };
  const bA = add([ln(bump(3770, 110, 430), { w: 8, taper: .08 }, axis[0].t1 + .05, .4, true)]);
  const la = add(word('JAGAH', 3630, 1090, 78, bA[0].t1 + .04, { seed: 12, lspeed: 150 }));
  const pk = add(word('PAKKI', 3870, 480, 80, la.end + .03, { seed: 13, lspeed: 140, color: 'orange' }));
  text('la', 'JAGAH', la); text('pk', 'PAKKI', pk); cue('bumpA', bA[0].t0);
  T.blur = CK('speed utni dhundhli.').s;
  const bB = add([ln(bump(4410, 300, 150, 40), { w: 8, taper: .06 }, T.blur + .02, .55, true)]);
  // the smear: chalk dust under the wide bump (short horizontal hatch, orange)
  for (let k = 0; k < 7; k++) { const x = 4070 + k * 100, h = 150 * Math.exp(-Math.pow((x - 4410) / 330, 2) * 4) * .7; add([ln([[x, AY - 10], [x + 24, AY - 10 - h]], { w: 5, color: 'orange', taper: .2 }, bB[0].t1 + k * .04, .04)]); }
  const lb = add(word('SPEED', 4250, 1090, 78, bB[0].t1 + .3, { seed: 14, lspeed: 150 }));
  const dh = add(word('DHUNDHLI', 4190, 720, 80, lb.end + .03, { seed: 15, lspeed: 150, color: 'orange' }));
  text('lb', 'SPEED', lb); text('dh', 'DHUNDHLI', dh); cue('bumpB', bB[0].t0);

  // ───────── 4 · "Ye galti nahi, nature ka rule hai." — write the wrong idea, one wipe, the rule in its place
  const RX = 3530, RY = 1380, RC = 92;
  T.galti = LS(3) + .05;
  const g1 = add(word('MACHINE KI GALTI?', RX, RY, RC, T.galti, { seed: 20, lspeed: 150 }), { wiped: true });
  text('galti', 'MACHINE KI GALTI?', g1, 1e9); cue('galti', T.galti);
  const gw = wid('MACHINE KI GALTI?', RC);
  const tWipe = Math.max(g1.end + .05, CK('nature ka rule hai.').s - .45);
  const wipe = { t0: tWipe, t1: tWipe + .5, w: 200, path: catmull([[RX - 60, RY - 50], [RX + gw * .5, RY - 64], [RX + gw + 70, RY - 52]], 12) };
  TX[TX.length - 1].t1 = tWipe + .3;
  cue('wipe', tWipe);
  const rule = add(word('NATURE KA RULE!', RX, RY, RC, Math.max(wipe.t1 + .06, CK('nature ka rule hai.').s + .1), { seed: 21, lspeed: 110, color: 'orange' }));
  text('rule', 'NATURE KA RULE!', rule); cue('rule', rule[0].t0);

  // ───────── 5 · "Heisenberg ka uncertainty principle!" — the name and the rule as a formula
  T.heis = LS(4);
  const hz = add(word('HEISENBERG', 4960, 440, 96, T.heis + .05, { seed: 30, lspeed: 230 }));
  text('hz', 'HEISENBERG', hz); cue('heis', T.heis + .05);
  const FC = 140, FY = 780; let fx = 4960, ft = hz.end + .03;
  const d1 = delta(fx, FY, FC, ft); S.push(d1.s); const x1 = add(word('x', d1.x, FY, FC * .78, d1.end + .02, { seed: 31, lspeed: 130 }));
  const dot = add([ln(circ(x1.x + 40, FY - FC * .4, 8, 8, 0, 1, 10), { w: 10, taper: .05 }, x1.end + .02, .05, true)]);
  const d2 = delta(x1.x + 90, FY, FC, x1.end + .1); S.push(d2.s); const p1 = add(word('p', d2.x, FY, FC * .78, d2.end + .02, { seed: 32, lspeed: 130 }));
  const ge = geq(p1.x + 40, FY, FC, p1.end + .04); add(ge.s);
  const hb = add(word('h', ge.x, FY, FC, ge.end + .02, { seed: 33, lspeed: 130 }));
  add([ln([[ge.x - 10, FY - FC * .72], [ge.x + FC * .55, FY - FC * .86]], { w: FC * .05, taper: .1 }, hb.end + .02, .07)]);
  const h2 = add(word('/2', hb.x + 10, FY, FC, hb.end + .1, { seed: 34, lspeed: 130 }));
  T.formEnd = h2.end; cue('formula', d1.s.t0);
  T.up = CK('uncertainty principle!').s;
  const u1 = add(word('UNCERTAINTY', 4960, 1000, 100, Math.max(T.up, h2.end + .02), { seed: 35, lspeed: 240, color: 'orange' }));
  const u2 = add(word('PRINCIPLE!', 4960, 1140, 100, u1.end + .03, { seed: 36, lspeed: 240, color: 'orange' }));
  const fw = h2.x - 4960;
  const box = add([ln([[4920, FY - FC - 50], [4960 + fw + 50, FY - FC - 56], [4960 + fw + 56, FY + 50], [4916, FY + 54], [4922, FY - FC - 58]], { w: 7, taper: .05 }, u2.end + .04, .4)]);
  text('u1', 'UNCERTAINTY', u1); text('u2', 'PRINCIPLE!', u2); text('form', 'Δx·Δp ≥ ħ/2', [d1.s, ...x1, d2.s, ...p1, ...hb, ...h2]);
  cue('up', u1[0].t0); cue('box', box[0].t0);

  // ───────── 6 · "Ball bhaari hai, farak nahi dikhta." — a ball by the rule: heavy, the blur ~0
  T.heavy = LS(5);
  const B2 = [4990, 1380], B2R = 72;
  const b2 = add([ln(circ(B2[0], B2[1], B2R, B2R), { w: 9, taper: .06 }, T.heavy + .05, .26, true)]);
  add([ln([[B2[0] - 36, B2[1] - 62], [B2[0] - 14, B2[1] - 16], [B2[0] - 14, B2[1] + 18], [B2[0] - 38, B2[1] + 64]], { w: 5, taper: .2 }, b2[0].t1 + .02, .1, true)]);
  const bh = add(word('BHAARI', 5110, 1360, 84, b2[0].t1 + .14, { seed: 40, lspeed: 150 }));
  text('bh', 'BHAARI', bh); cue('heavy', b2[0].t0);
  T.zero = CK('farak nahi dikhta.').s;
  const fz = add(word('FARAK ~ 0', 5110, 1500, 84, Math.max(bh.end + .04, T.zero + .05), { seed: 41, lspeed: 140, color: 'orange' }));
  text('fz', 'FARAK ~ 0', fz); cue('zero', fz[0].t0);

  // ───────── 7 · "Quantum ke aise raaz... follow karo!" — pull back over the board, the handle, a follow box ticked
  T.pull = LS(6) - .05; cue('pull', T.pull);
  const hx = 3560;
  const hd = add(word('@howzat.tech', hx, 1620, 96, T.pull + .35, { seed: 50, lspeed: 140 }));
  text('hd', '@howzat.tech', hd); cue('handle', hd[0].t0);
  const bxL = hd.x + 70, bxT = 1505, bs = 110;
  const fb = add([ln([[bxL, bxT], [bxL + bs, bxT + 3], [bxL + bs - 2, bxT + bs], [bxL + 2, bxT + bs - 2], [bxL, bxT - 4]], { w: 8, taper: .05 }, hd.end + .08, .3)]);
  const fl = add(word('FOLLOW', bxL + bs + 40, bxT + bs - 10, 96, fb[0].t1 + .05, { seed: 51, lspeed: 140 }));
  text('fl', 'FOLLOW', fl); cue('fbox', fb[0].t0);
  const tTick = Math.max(fl.end + .05, CK('follow karo!').s + .2);
  add([ln([[bxL + 16, bxT + 60], [bxL + 46, bxT + 96], [bxL + 132, bxT - 26]], { w: 10, taper: .3 }, tTick, .2)]);
  cue('check', tTick);
  T.DUR = +(TL.dur + 1.4).toFixed(2);

  // ───────── camera: shots of keys [t, cx, cy, s]
  const shots = [
    { t0: 0, keys: [[0, 420, 700, 1.15], [1.2, 560, 780, 1.02], [T.path + .2, 760, 880, .86], [LS(1), 780, 900, .84]] },
    { t0: LS(1), keys: [[LS(1), 900, 900, .84], [LS(1) + .5, 2200, 900, .84], [T.nahi + .6, 2230, 920, .86], [LS(2), 2240, 930, .86]] },
    { t0: T.whip, keys: [[T.whip, 2800, 930, .86], [T.whip + .3, 3850, 900, .9], [T.blur - .2, 3950, 860, .9], [T.blur + .6, 4210, 880, .86], [LS(3), 4190, 960, .82]] },
    { t0: LS(3), keys: [[LS(3), 4190, 960, .82], [LS(3) + .4, 4140, 1150, .86], [LS(4) - .1, 4150, 1160, .86]] },
    { t0: LS(4) - .1, keys: [[LS(4) - .1, 4150, 1160, .86], [LS(4) + .45, 5540, 820, .86], [T.formEnd, 5560, 820, .88], [LS(5) - .1, 5540, 900, .84]] },
    { t0: LS(5) - .1, keys: [[LS(5) - .1, 5540, 900, .84], [LS(5) + .4, 5400, 1200, .9], [LS(6), 5400, 1210, .9]] },
    { t0: LS(6) - .05, keys: [[LS(6) - .05, 5400, 1210, .9], [LS(6) + .9, 4770, 1000, .43], [T.DUR, 4776, 1000, .43]] },
  ];
  shots.forEach((s, i) => s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : 1e9);
  const camAt = t => camFrom(shots, t);
  chalkEvents(camAt);
  EV.sort((a, b) => a.t - b.t);
  return { S, EV, TX, T, wipe, camAt, shots, DUR: T.DUR, CLOCK: { x: 5200, y: -520 } };

  // ───────── cover (?cover=1): the hook and the formula, all written
  function buildCover() {
    const done = arr => { arr.forEach(s => { s.t0 = -2; s.t1 = -1; }); return add(arr); };
    const TC = 900, tc = 116, w1 = wid('Jagah ya speed?', tc), w2 = wid('Dono NAHI!', 140);
    done(word('Jagah ya speed?', TC - w1 / 2, 470, tc, 0, { seed: 3 }));
    const r1 = done(word('Dono ', TC - w2 / 2, 720, 140, 0, { seed: 4 }));
    done(word('NAHI!', r1.x, 720, 140, 0, { seed: 5, color: 'orange' }));
    const cw = wid('UNCERTAINTY!', 104), cx0 = TC - cw / 2;
    done(word('UNCERTAINTY!', cx0, 960, 104, 0, { seed: 7 }));
    done([ln([[cx0 - 50, 820], [cx0 + cw + 50, 824], [cx0 + cw + 46, 1010], [cx0 - 46, 1006], [cx0 - 50, 815]], { w: 8 }, 0, 1)]);
    // the ball and the electron side by side, small
    done([ln(circ(560, 1230, 70, 70), { w: 9 }, 0, 1, true), ln([[524, 1172], [546, 1214], [546, 1246], [522, 1290]], { w: 5 }, 0, 1, true)]);
    done(word('?', 660, 1270, 110, 0, { seed: 8, color: 'orange' }));
    done([ln(circ(1180, 1230, 22, 22, 0, 1.2, 20), { w: 12 }, 0, 1, true), ln(circ(1180, 1230, 170, 70, -2.6), { w: 5 }, 0, 1, true)]);
    const camAt = () => ({ cx: 900, cy: 860, s: .7, shot: 0 });
    return { S, EV, TX, T: {}, wipe: null, camAt, shots: [], DUR: 1, CLOCK: { x: 900, y: -520 } };
  }

  function camFrom(shots, t) {
    let i = 0; while (i + 1 < shots.length && t >= shots[i + 1].t0) i++;
    const K = shots[i].keys; let k = 0; while (k + 1 < K.length - 1 && t > K[k + 1][0]) k++;
    const a = K[k], b = K[Math.min(K.length - 1, k + 1)], u = b[0] > a[0] ? eio(clamp((t - a[0]) / (b[0] - a[0]))) : 1;
    return { cx: lerp(a[1], b[1], u), cy: lerp(a[2], b[2], u), s: lerp(a[3], b[3], u), shot: i };
  }
  function chalkEvents(camAt) {
    for (const st of S) {
      if (st.t1 <= 0) continue;
      const c = camAt((st.t0 + st.t1) / 2), p = st.at(st.len / 2), sx = (p[0] - c.cx) * c.s / 540;
      if (Math.abs(sx) > 1.3) continue;
      EV.push({ t: +st.t0.toFixed(3), type: 'chalk', d: +(st.t1 - st.t0).toFixed(3), len: Math.round(st.len * c.s), color: st.color, pan: +clamp(sx * .6, -.7, .7).toFixed(2), big: st.w > 12 ? 1 : 0 });
    }
  }
}
