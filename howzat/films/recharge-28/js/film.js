// "Mahina 30 din ka... recharge 28 ka?!" — the whole reel as data: every stroke with its time, the one wipe, the camera,
// the subtitle chunks and the sound events. World units: the board's slate (x 0…6400, y 0…1700); FL panel x 0…3200,
// FR panel x 3200…6400 (the seam at 3200). Portrait 1080×1920: camera s = screen px per world unit for a 1080-wide frame.
// Voice: ElevenLabs Bunty, one take (bunty.mp3); chunk times come from TL (timings.js, aligned to Bunty's pauses).
import { clamp, lerp, eio } from '/core/lib.js';
import { Stroke, catmull, rng } from './chalk.js';
import { writeLatin, latinWidth, writeChar } from './hand.js';

const CAP = 630;                                             // real cap height of EMS Readability in font units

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
  // one chalk line (shapes, ticks, the long thread). o.w = half width in units
  const ln = (pts, o, t0, dur, smooth = false) => {
    const s = new Stroke(smooth ? catmull(pts, 10) : pts, { kind: 'write', w: 8, taper: .18, taperLen: .2, land: .6, skip: .12, endSpecks: true, specks: .6, wob: 1.2, wav: 220, ...o });
    s.t0 = t0; s.t1 = t0 + dur; return s;
  };
  // Latin through the single-line font; o.lspeed sets the hand's speed; returns strokes with .end and .x
  const word = (txt, x, by, cap, t, o = {}) => writeLatin(txt, x, by, cap * CAP / 630, t, { lspeed: 60, ...o });
  const wid = (txt, cap) => latinWidth(txt, cap);
  // ₹ as four chalk strokes in a cap-high box (the font has no rupee sign)
  const rupee = (x, by, cap, t, o = {}) => {
    const w = cap * .62, top = by - cap, P = (u, v) => [x + u * w, top + v * cap];
    const parts = [[P(0, 0), P(1, 0)], [P(0, .3), P(1, .3)], catmull([P(.02, 0), P(.55, .02), P(.8, .15), P(.62, .42), P(.05, .5)], 6), [P(.08, .52), P(.85, 1)]];
    const out = []; let tt = t;
    for (const p of parts) { const s = ln(p, { w: cap * .068, color: o.color || 'white', taper: .12 }, tt, .06); out.push(s); tt += .075; }
    out.end = tt; out.x = x + w + cap * .25; return out;
  };

  if (cover) return buildCover();

  // ───────── 1 · "Ek tareekh ko recharge... aur 29 ko PHIR?!" — the time line of days
  const LX0 = 300, LX1 = 1150, LY = 960, dayX = d => LX0 + (d - 1) * (LX1 - LX0) / 27;
  const one = add(word('1', LX0 - 40, LY - 70, 170, .06, { seed: 3, lspeed: 30 }));
  const rec1 = add(word('RECHARGE', LX0 - 105, LY + 120, 56, one.end + .08, { seed: 4, lspeed: 150 }));
  text('one', '1', one); text('rec1', 'RECHARGE', rec1);
  const T = {}; T.line0 = Math.max(rec1.end + .03, .95); T.line1 = 2.7;
  const tline = add([ln([[LX0, LY], [LX1, LY + 6]], { w: 9, taper: .05, wob: 1.6 }, T.line0, T.line1 - T.line0)])[0];
  tline.ease = u => u;                                        // a steady hand: the days pass evenly
  const atX = x => T.line0 + (T.line1 - T.line0) * (x - LX0) / (LX1 - LX0);
  cue('line', T.line0);
  for (const d of [7, 14, 21]) {
    const x = dayX(d), t = atX(x);
    add([ln([[x, LY - 26], [x + 1, LY + 26]], { w: 6, taper: .1 }, t, .05)]);
    add(word(String(d), x - wid(String(d), 52) / 2, LY + 105, 52, t + .07, { seed: 10 + d, lspeed: 160 }));
    cue('tick', t);
  }
  const bar = add([ln([[LX1 + 2, LY - 60], [LX1 + 4, LY + 62]], { w: 9, taper: .1 }, T.line1 + .02, .1)]);
  const n28 = add(word('28', LX1 - wid('28', 52) / 2, LY + 105, 52, T.line1 + .14, { seed: 30, lspeed: 160 }));
  cue('bar', T.line1 + .02);
  const tPhir = CK('aur 29 ko PHIR?!').s;
  const n29 = add(word('29', LX1 + 60, LY - 70, 150, Math.max(n28.end + .02, tPhir + .2), { seed: 31, lspeed: 34, color: 'orange' }));
  const phir = add(word('PHIR?!', LX1 - 40, LY + 330, 130, n29.end + .04, { seed: 32, lspeed: 64 }));
  text('n29', '29', n29); text('phir', 'PHIR?!', phir); cue('n29', n29[0].t0); cue('phir', phir[0].t0);

  // ───────── 2 · "Kyunki ye 'mahina' 30 nahi... 28 din ka hai!" — write, wipe, rewrite in place
  const CY = 440, CC = 100, CX0 = 200;
  T.claim = LS(1) + .08;
  const c1 = add(word('1 MAHINA = ', CX0, CY, CC, T.claim, { seed: 40, lspeed: 95 }));
  const x30 = c1.x;
  const c30 = add(word('30', x30, CY, CC, c1.end + .02, { seed: 41, lspeed: 80 }), { wiped: true });
  const c3 = add(word(' DIN', c30.x, CY, CC, c30.end + .02, { seed: 42, lspeed: 95 }));
  text('claim', '1 MAHINA = 30 DIN', [...c1, ...c30, ...c3], 1e9);
  cue('claim', T.claim);
  const tWipe = Math.max(c3.end + .05, CK('30 nahi...').s + .05);
  const w30 = wid('30', CC);
  const wipe = { t0: tWipe, t1: tWipe + .5, w: 190, path: catmull([[x30 - 70, CY - 50], [x30 + w30 * .5, CY - 66], [x30 + w30 + 80, CY - 56]], 12) };
  cue('wipe', tWipe);
  const c28 = add(word('28', x30, CY, CC, Math.max(wipe.t1 + .08, CK('28 din ka hai!').s + .02), { seed: 43, lspeed: 70, color: 'orange' }));
  text('c28', '28', c28); cue('n28', c28[0].t0);

  // ───────── 3 · "Har mahine 2 din kam... saal me 13 recharge!" — the two days, then a year of tallies
  const t3 = LS(2) + .15;
  const n30 = add(word('30', LX1 + 340, LY - 70, 150, t3 + .1, { seed: 50, lspeed: 34, color: 'orange' }));
  const bx0 = LX1 + 40, bx1 = LX1 + 590, by = LY - 260;
  const brk = add([ln([[bx0, by + 50], [bx0 + 10, by], [bx1 - 10, by], [bx1, by + 50]], { w: 7, color: 'orange', taper: .1 }, n30.end + .06, .3)]);
  const m2 = add(word('-2 DIN', bx0 + 110, by - 50, 80, brk[0].t1 + .05, { seed: 51, lspeed: 110, color: 'orange' }));
  text('m2', '-2 DIN', m2); cue('n30', n30[0].t0); cue('bracket', brk[0].t0); cue('m2', m2[0].t0);
  T.whip = CK('saal me 13 recharge!').s - .05;
  cue('whip', T.whip);
  const BX = 1880;
  const m12 = add(word('12 MAHINE', BX, 400, 110, T.whip + .22, { seed: 60, lspeed: 120 }));
  text('m12', '12 MAHINE', m12);
  const tal = []; let tt = m12.end + .05;
  const TX0 = BX + 20, TY0 = 560, TY1 = 830, TD = 66;
  for (let i = 0; i < 13; i++) {
    const x = TX0 + i * TD + (i === 12 ? 46 : 0) + (i % 3 - 1) * 2, col = i === 12 ? 'orange' : 'white';
    const s = add([ln([[x + 6, TY0 + (i % 2) * 6], [x - 4, TY1 - (i % 3) * 5]], { w: 9, color: col, taper: .25 }, tt, .055)])[0];
    tal.push(s); cue('tally' + i, tt); tt += i === 11 ? .16 : .072;
  }
  T.tal13 = tal[12];
  const eq13 = add(word('= 13 RECHARGE', BX, 1010, 84, tt + .04, { seed: 61, lspeed: 150 }));
  text('eq13', '= 13 RECHARGE', eq13); cue('eq13', eq13[0].t0);

  // ───────── 4 · "299 wala plan? Ek recharge EXTRA!"
  const t4 = CK('299 wala plan?').s + .15;
  const rs = add(rupee(BX, 1230, 90, Math.max(t4, eq13.end + .05)));
  const p299 = add(word('299 PLAN', rs.x, 1230, 90, rs.end + .02, { seed: 70, lspeed: 120 }));
  text('p299', '₹299 PLAN', [...rs, ...p299]); cue('p299', rs[0].t0);
  const x13 = TX0 + 12 * TD + 46, ringC = [x13, (TY0 + TY1) / 2];
  const tRing = CK('Ek recharge').s + .05;
  const ringPts = []; for (let k = 0; k <= 40; k++) { const a = -2.2 + k / 40 * 6.6; ringPts.push([ringC[0] + Math.cos(a) * 92, ringC[1] + Math.sin(a) * 190]); }
  const ring = add([ln(ringPts, { w: 7, color: 'orange', taper: .3, wob: 2 }, tRing, .38, true)]);
  cue('ring', tRing);
  const ex = add(word('EXTRA!', BX + 700, 1230, 96, Math.max(CK('EXTRA!').s - .02, ring[0].t1 + .05), { seed: 71, lspeed: 90, color: 'orange' }));
  text('extra', 'EXTRA!', ex); cue('extra', ex[0].t0);

  // ───────── 5 · "Wo 299... seedha company ki jeb me!" — the orange line sews the boards: the extra recharge into the company's pocket
  const PK = { x0: 3620, x1: 4300, y0: 700, y1: 1330 };            // the pocket (FR)
  const tTh = LS(4) + .12, dTh = 1.45;
  const TH = [[x13 + 70, ringC[1] - 150], [x13 + 210, 610], [3200, 680], [3450, 715], [3680, 790], [(PK.x0 + PK.x1) / 2 - 40, 930]];
  const thread = add([ln(TH, { w: 8, color: 'orange', taper: .06, wob: 1.4, wav: 300 }, tTh, dTh, true)])[0];
  thread.ease = u => u;
  cue('thread', tTh); cue('seam', tTh + dTh * .45);
  const tCo = Math.max(tTh + dTh + .05, CK('seedha company').s);
  const co = add(word('COMPANY', 3560, 560, 104, tCo, { seed: 80, lspeed: 150 }));
  text('co', 'COMPANY', co); cue('company', tCo);
  // a jeans back pocket: top hem, two sides, a soft V bottom; a row of stitches under the hem
  const pk = [], P = PK; let tp = co.end + .04;
  const pocketParts = [
    [[P.x0, P.y0], [P.x1, P.y0]],
    [[P.x0, P.y0], [P.x0 + 20, P.y1 - 130], [(P.x0 + P.x1) / 2, P.y1], [P.x1 - 20, P.y1 - 130], [P.x1, P.y0]],
  ];
  pocketParts.forEach((p, i) => { pk.push(ln(p, { w: 9, taper: .08 }, tp, i ? .42 : .14, i === 1)); tp += i ? .44 : .16; });
  add(pk); cue('pocket', pk[0].t0);
  const st = []; for (let k = 0; k < 7; k++) { const x = P.x0 + 50 + k * ((P.x1 - P.x0 - 100) / 6); st.push(ln([[x, P.y0 + 50], [x + 34, P.y0 + 50]], { w: 5, taper: .1 }, tp + k * .022, .02)); }
  add(st); tp += 7 * .022;
  const pv = add(word('299', P.x0 + 150, P.y0 + 400, 150, Math.max(tp + .03, CK('ki jeb me!').s + .02), { seed: 81, lspeed: 70, color: 'orange' }));
  text('pv', '299', pv); cue('jeb', pv[0].t0);

  // ───────── 6 · "Business ke aise raaz... follow karo!" — the room, the handle, a follow box ticked
  T.pull = LS(5) - .05; cue('pull', T.pull);
  const hx = 4470;
  const hd = add(word('@howzat.tech', hx, 820, 130, T.pull + .35, { seed: 90, lspeed: 120 }));
  text('hd', '@howzat.tech', hd); cue('handle', hd[0].t0);
  const bxL = hx, bxT = 960, bs = 130;
  const box = add([ln([[bxL, bxT], [bxL + bs, bxT + 3], [bxL + bs - 2, bxT + bs], [bxL + 2, bxT + bs - 2], [bxL, bxT - 4]], { w: 8, taper: .05 }, hd.end + .08, .3)]);
  const fl = add(word('FOLLOW', bxL + bs + 50, bxT + bs - 12, 104, box[0].t1 + .05, { seed: 91, lspeed: 120 }));
  text('fl', 'FOLLOW', fl); cue('box', box[0].t0);
  const tTick = Math.max(fl.end + .05, CK('follow karo!').s + .2);
  const tick = add([ln([[bxL + 18, bxT + 70], [bxL + 52, bxT + 112], [bxL + 150, bxT - 30]], { w: 10, taper: .3 }, tTick, .2)]);
  cue('check', tTick);
  T.DUR = +(TL.dur + 1.4).toFixed(2);

  // ───────── camera: shots of keys [t, cx, cy, s]; s = screen px per world unit (1080-wide frame)
  const shots = [
    { t0: 0, keys: [[0, 560, 900, 1.06], [.9, 570, 900, 1.04], [T.line1 - .1, 1080, 920, .82], [LS(1), 1100, 925, .8]] },
    { t0: LS(1), keys: [[LS(1), 1100, 925, .8], [LS(1) + .5, 880, 660, .72], [LS(2), 885, 660, .72]] },
    { t0: LS(2), keys: [[LS(2), 885, 660, .72], [LS(2) + .55, 1440, 820, .95], [T.whip, 1450, 820, .95]] },
    { t0: T.whip, keys: [[T.whip, 1700, 790, .9], [T.whip + .25, 2380, 790, .86], [tal[0].t0, 2370, 790, .86], [tal[12].t1 + .1, 2430, 790, .86], [LS(3) + .3, 2470, 800, .8], [LS(4), 2470, 800, .8]] },
    { t0: LS(4), keys: [[LS(4), 2470, 800, .8], [tTh + .25, 2560, 800, .79], [tTh + dTh * .55, 3050, 810, .76], [tTh + dTh + .1, 3580, 820, .73], [tCo + .4, 3700, 820, .72], [LS(5), 3720, 820, .72]] },
    { t0: LS(5), keys: [[LS(5), 3720, 820, .72], [LS(5) + .9, 4600, 870, .47], [T.DUR, 4610, 870, .47]] },
  ];
  shots.forEach((s, i) => s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : 1e9);
  const camAt = t => camFrom(shots, t);
  chalkEvents(camAt);
  EV.sort((a, b) => a.t - b.t);
  return { S, EV, TX, T, wipe, camAt, shots, DUR: T.DUR, CLOCK: { x: 4680, y: -520 } };

  // ───────── cover (?cover=1): the time line with the orange days and the title in chalk, all written
  function buildCover() {
    const done = arr => { arr.forEach(s => { s.t0 = -2; s.t1 = -1; }); return add(arr); };
    const LX0 = 300, LX1 = 1150, LY = 1190;
    const TC = 900, tc = 116, w1 = wid('Mahina 30 ka...', tc), w2 = wid('recharge 28 ka?!', tc);
    done(word('Mahina 30 ka...', TC - w1 / 2, 470, tc, 0, { seed: 3 }));
    const r1 = done(word('recharge ', TC - w2 / 2, 700, tc, 0, { seed: 4 }));
    const r2 = done(word('28', r1.x, 700, tc, 0, { seed: 5, color: 'orange' }));
    done(word(' ka?!', r2.x, 700, tc, 0, { seed: 6 }));
    const cw = wid('CHAAL!', 120), cx0 = TC - cw / 2;
    done(word('CHAAL!', cx0, 940, 120, 0, { seed: 7 }));
    done([ln([[cx0 - 50, 790], [cx0 + cw + 50, 794], [cx0 + cw + 46, 990], [cx0 - 46, 986], [cx0 - 50, 785]], { w: 8 }, 0, 1)]);
    done([ln([[LX0, LY], [LX1, LY + 5]], { w: 9 }, 0, 1)]);
    done(word('1', LX0 - 30, LY - 50, 110, 0, { seed: 8 }));
    for (const d of [7, 14, 21]) { const x = LX0 + (d - 1) * (LX1 - LX0) / 27; done([ln([[x, LY - 22], [x, LY + 22]], { w: 6 }, 0, 1)]); }
    done([ln([[LX1 + 2, LY - 50], [LX1 + 3, LY + 52]], { w: 9 }, 0, 1)]);
    done(word('28', LX1 - 40, LY + 110, 60, 0, { seed: 9 }));
    done(word('29', LX1 + 50, LY - 50, 110, 0, { seed: 10, color: 'orange' }));
    done(word('30', LX1 + 270, LY - 50, 110, 0, { seed: 11, color: 'orange' }));
    const camAt = () => ({ cx: 900, cy: 840, s: .7, shot: 0 });
    return { S, EV, TX, T: {}, wipe: null, camAt, shots: [], DUR: 1, CLOCK: { x: 900, y: -520 } };
  }

  function camFrom(shots, t) {
    let i = 0; while (i + 1 < shots.length && t >= shots[i + 1].t0) i++;
    const K = shots[i].keys; let k = 0; while (k + 1 < K.length - 1 && t > K[k + 1][0]) k++;
    const a = K[k], b = K[Math.min(K.length - 1, k + 1)], u = b[0] > a[0] ? eio(clamp((t - a[0]) / (b[0] - a[0]))) : 1;
    return { cx: lerp(a[1], b[1], u), cy: lerp(a[2], b[2], u), s: lerp(a[3], b[3], u), shot: i };
  }
  // chalk events for the sound: one per stroke on screen, with length, colour and pan
  function chalkEvents(camAt) {
    for (const st of S) {
      if (st.t1 <= 0) continue;
      const c = camAt((st.t0 + st.t1) / 2), p = st.at(st.len / 2), sx = (p[0] - c.cx) * c.s / 540;
      if (Math.abs(sx) > 1.3) continue;
      EV.push({ t: +st.t0.toFixed(3), type: 'chalk', d: +(st.t1 - st.t0).toFixed(3), len: Math.round(st.len * c.s), color: st.color, pan: +clamp(sx * .6, -.7, .7).toFixed(2), big: st.w > 12 ? 1 : 0 });
    }
  }
}
