// "Electron deewar ke PAAR?!" — Howzat Tech reel (quantum tunnelling), Whiteboard Explainer, 1080x1920, 30 fps.
// One continuous board, no hands. Voice = Bunty (ElevenLabs, one take); chunk times come from timings.js
// (howzat/engine/align.py). render(t) depends on t only. ?cover=1 draws the cover; ?nosubs hides the captions.
import * as W from './engine/wb.js';
import { clamp, lerp, TAU, mulberry } from '/core/lib.js';

const { INK, VW, VH, HX, HY } = W;
const Q = new URLSearchParams(location.search), COVER = Q.get('cover') === '1', NOSUBS = Q.has('nosubs') || COVER;

export async function build() {
  await W.loadFont('tech', 'fonts/EMSTech.json');
  const TLd = window.TL, CH = TLd.chunks, LN = TLd.lines;
  const ck = txt => { const c = CH.find(c => c.text === txt); if (!c) throw new Error('chunk ' + txt); return c; };
  const cs = txt => ck(txt).s, ce = txt => ck(txt).e;
  const END = +(TLd.dur + 1.42).toFixed(2);                // voice + ~1.4 s

  const tl = new W.Timeline();
  const K = new W.Pen('black', INK.black, { park: [1300, 1560] });
  const K2 = new W.Pen('black2', INK.black, { park: [-260, 1500] });
  const O = new W.Pen('orange', INK.orange, { park: [1320, 640] });
  const B = new W.Pen('blue', INK.blue, { park: [-240, 560] });
  const PENS = [K, K2, O, B];
  const T = W.text;
  const D = (pen, shapes, a, b, o = {}) => tl.draw(pen, shapes, a, { by: b, ...o });
  const cue = (t, name, extra = {}) => tl.cue(t, 'cue', { name, ...extra });

  // ───────── layout (world units; ≈ screen px at zoom 1)
  const CX = 3000, CY = 4000;
  const WL = CX - 40, WR = CX + 40, WT = CY - 300, FL = CY + 240;     // wall left/right/top, floor
  const WY = CY - 60, A = 80, LAM = 150, a = A * .28;                  // wave baseline, amplitudes, wavelength
  const KD = Math.log(A / a) / (WR - WL);                              // decay rate inside the wall
  const EL = [CX - 330, WY], ER = [CX + 300, WY];                      // electron left / far side
  const BR = 62, BL0 = [CX - 380, FL - BR], BHIT = [WL - BR, FL - BR];  // ball
  const ER_R = 36;

  // ghosts of old lessons (faint)
  const ghosts = [], gR = mulberry(2212);
  for (let i = 0; i < 40; i++) {
    const x = 600 + gR() * 4800, y = 600 + gR() * 7400, k = gR();
    const o = { w: 12, alpha: .05 + gR() * .05, color: gR() < .25 ? '#8aa0c8' : '#9aa0a8' };
    if (k < .3) ghosts.push(...T(['x = 4', 'v = d/t', 'TUE', 'q.2', 'f(x)', 'ok!', '2x + 1', 'due mon', '= 12'][i % 9], x, y, { h: 50 + gR() * 40, ...o }));
    else if (k < .55) ghosts.push(W.circle(x, y, 40 + gR() * 110, o));
    else if (k < .8) ghosts.push(...W.arrow(x, y, x + (gR() - .5) * 500, y + (gR() - .5) * 300, o));
    else ghosts.push(W.line(x, y, x + 200 + gR() * 500, y + (gR() - .5) * 80, o));
  }

  // ═════════ 1 · BALL vs WALL (0–2.76)
  const wall = (dx, dy, o = {}) => [W.line(CX - 520 + dx, FL + dy, CX + 520 + dx, FL + dy, { w: 9, ...o }), ...W.rect(WL + dx, WT + dy, WR - WL, FL - WT, { w: 10, over: 5, ...o })];
  const wallHatch = (dx, dy, o = {}) => W.hatch([[WL + 8 + dx, WT + 8 + dy], [WR - 8 + dx, WT + 8 + dy], [WR - 8 + dx, FL - 8 + dy], [WL + 8 + dx, FL - 8 + dy]], { spacing: 30, alpha: .35, w: 6, ...o });
  D(K, wall(0, 0), .02, .62, { minGap: .02, maxGap: .05 });
  D(K, wallHatch(0, 0), .64, .9);
  D(K2, W.arrow(CX - 470, CY + 70, CX - 150, CY + 70, { w: 8, head: 26 }), cs('maaro...') + .05, cs('maaro...') + .5);
  D(K2, W.arrow(CX - 150, FL + 70, CX - 470, FL + 70, { w: 8, head: 26 }), cs('wapas aayegi.') + .08, cs('wapas aayegi.') + .6);

  // ═════════ 2 · ELECTRON goes through (2.76–5.61)
  const eDrop = cs('Par electron?') + .04, eSlide0 = eDrop + .3, eSink0 = 3.38, eSink1 = 3.62, eOut = 4.07;
  const paarT = cs('Deewar ke PAAR!');
  const paar = T('PAAR!', CX + 255, CY - 200, { h: 84, w: 12, align: 'center' });
  D(O, paar, paarT + .95, paarT + 1.5);

  // ═════════ 3 · ELECTRON = WAVE (5.61–7.34)
  const eBack0 = cs('Electron') + .02, eBack1 = eBack0 + .45;
  const waveL = []; for (let x = CX - 500; x <= WL; x += 6) waveL.push([x, WY - A * Math.cos(TAU * (x - WL) / LAM)]);
  const w0 = cs('wave jaisa hai.') - .12;
  D(B, W.curve(waveL, { w: 10, smooth: 1, jitter: .5 }), w0, w0 + .62);
  D(B, T('wave', CX - 330, CY - 210, { h: 62, w: 9, align: 'center' }), w0 + .66, ce('wave jaisa hai.') + .05);

  // ═════════ 4 · THIN WALL, THE LEAK (7.34–9.80)
  const pT = cs('Patli deewar se');
  const patli = [...W.arrow(CX - 170, WT - 70, WL - 10, WT - 70, { w: 7, head: 20 }), ...W.arrow(CX + 170, WT - 70, WR + 10, WT - 70, { w: 7, head: 20 })];
  const patliT = T('patli', CX, WT - 120, { h: 58, w: 8, align: 'center' });
  D(K, patli, pT + .02, pT + .42);
  D(K, patliT, pT + .45, pT + .86);
  const decay = []; for (let x = WL; x <= WR; x += 4) decay.push([x, WY - A * Math.exp(-KD * (x - WL))]);
  D(B, W.curve(decay, { w: 10, smooth: 1, jitter: .3 }), pT + .5, pT + .88);
  const waveR = []; for (let x = WR; x <= CX + 520; x += 6) waveR.push([x, WY - a * Math.cos(TAU * (x - WR) / LAM)]);
  const tw = cs('thodi wave');
  D(O, W.curve(waveR, { w: 10, smooth: 1, jitter: .4 }), tw - .02, ce('thodi wave') + .02);
  D(O, T('leak', CX + 300, CY + 70, { h: 60, w: 9, align: 'center' }), cs('leak hoti hai...') + .05, cs('leak hoti hai...') + .55);

  // ═════════ 5 · SOMETIMES THE ELECTRON IS THERE — TUNNELLING (9.80–12.87)
  const eDrop2 = cs('us paar!') + .02;
  const tuT = cs('Ye hai tunnelling.');
  const tunT = T('TUNNELLING!', CX, CY + 470, { h: 100, w: 13, align: 'center' });
  D(K, tunT, tuT + .12, tuT + 1.05, { minGap: .02, maxGap: .06 });
  D(O, W.curve([[CX - 440, CY + 505], [CX, CY + 515], [CX + 440, CY + 500]], { w: 12, over: 18 }), tuT + 1.08, tuT + 1.33);

  // ═════════ 6 · PULL BACK: ONE WALL → A CHIP FULL OF THEM (12.87–14.86)
  const mT = cs('Phone ki memory'), pull0 = mT - .02, pull1 = mT + 1.05;
  const GX = 1150, GY = 950, cells = [];
  for (const dy of [-1, 0, 1]) for (const dx of [-1, 0, 1]) if (dx || dy) cells.push([dx * GX, dy * GY]);
  cells.sort((p, q) => Math.hypot(...p) - Math.hypot(...q));
  const cellWall = ([dx, dy]) => W.roundRect(WL + dx, WT + dy, WR - WL, FL - WT, 8, { w: 22 });
  D(K, cells.map(cellWall), pull0 + .05, pull0 + .9, { minGap: .02, maxGap: .04 });
  const cellWave = ([dx, dy]) => { const p = []; for (let x = CX - 440; x <= WL; x += 12) p.push([x + dx, WY + dy - A * Math.cos(TAU * (x - WL) / LAM)]); return W.curve(p, { w: 22, smooth: 1 }); };
  D(B, cells.map(cellWave), pull0 + .3, pull0 + 1.15, { minGap: .02, maxGap: .04 });
  D(O, cells.map(([dx, dy]) => W.circle(ER[0] + dx, ER[1] + dy, 34, { w: 22, lap: .4 })), pull0 + .45, pull0 + 1.2, { minGap: .02, maxGap: .04 });
  const chip = { x: CX - 1800, y: CY - 1500, w: 3600, h: 3150 };
  D(K, W.roundRect(chip.x, chip.y, chip.w, chip.h, 140, { w: 30 }), pull0 + .95, pull0 + 1.4);
  const pins = [];
  for (let i = 0; i < 5; i++) {
    const y = chip.y + 380 + i * (chip.h - 760) / 4, x = chip.x + 480 + i * (chip.w - 960) / 4;
    pins.push(W.line(chip.x - 8, y, chip.x - 200, y, { w: 28, bow: 0 }), W.line(chip.x + chip.w + 8, y, chip.x + chip.w + 200, y, { w: 28, bow: 0 }));
    pins.push(W.line(x, chip.y - 8, x, chip.y - 160, { w: 28, bow: 0 }), W.line(x, chip.y + chip.h + 8, x, chip.y + chip.h + 160, { w: 28, bow: 0 }));
  }
  D(K2, T('PHONE MEMORY', CX, chip.y - 260, { h: 230, w: 30, align: 'center' }), mT + .32, ce('Phone ki memory') + .12, { minGap: .015, maxGap: .04 });
  D(K2, pins, ce('Phone ki memory') + .16, ce('Phone ki memory') + .72, { minGap: .008, maxGap: .02 });

  // ═════════ 7 · FOLLOW (14.86–END)
  const FY = chip.y + chip.h + 600;
  const qT = cs('Quantum ke'), fT = cs('follow karo!');
  D(K, T('@howzat.tech', CX, FY, { h: 190, w: 26, align: 'center' }), qT + .3, cs('aise raaz...') + .75, { minGap: .02, maxGap: .05 });
  const BX = CX - 620, BY = FY + 200, BW = 1240, BH = 320;
  D(K2, W.roundRect(BX, BY, BW, BH, 60, { w: 26 }), cs('aise raaz...') + .1, cs('aise raaz...') + .45);
  D(K2, T('FOLLOW', BX + 90, BY + 235, { h: 150, w: 22 }), cs('aise raaz...') + .5, fT - .12, { minGap: .02, maxGap: .05 });
  D(K2, W.roundRect(BX + BW - 290, BY + 70, 180, 180, 26, { w: 22 }), fT - .1, fT + .08);
  D(O, W.poly([[BX + BW - 262, BY + 150], [BX + BW - 205, BY + 225], [BX + BW - 90, BY + 30]], { w: 30 }), fT + .1, fT + .3);
  tl.cue(fT + .1, 'cue', { name: 'tick' });
  tl.cue(END - .9, 'cue', { name: 'capOn' });

  // cover-only strokes: the hook title (drawn complete)
  const cover = [];
  if (COVER) {
    cover.push(...T('Electron deewar', CX, CY - 610, { h: 170, w: 24, align: 'center' }));
    const wk = T('ke ', 0, 0, { h: 170 }).width, wp = T('PAAR?!', 0, 0, { h: 170 }).width, x0 = CX - (wk + wp) / 2;
    cover.push(...T('ke ', x0, CY - 390, { h: 170, w: 24 }), ...T('PAAR?!', x0 + wk, CY - 390, { h: 170, w: 24, color: INK.orange }));
  }
  tl.end();
  for (const s of cover) { s.t0 = -2; s.t1 = -1; s.epoch = 0; s.color = s.color || INK.black; tl.strokes.push(s); }
  if (COVER) { for (const s of [...patli, ...patliT, ...paar]) s.hide = () => true; for (const s of tunT) s.color = INK.orange; }

  // ───────── magnets: the ball and the electron (the only things that move on the board)
  const ss = u => u * u * (3 - 2 * u);
  const ball = t => {
    const d0 = cs('Ball deewar pe') + .01, s0 = cs('maaro...') + .12, hit = 1.53, b0 = cs('wapas aayegi.') + .02, b1 = b0 + .75;
    if (t < d0) return null;
    if (t < d0 + .22) { const u = (t - d0) / .22; return { x: BL0[0], y: BL0[1], lift: 1 - u * u }; }
    if (t < s0) return { x: BL0[0], y: BL0[1], lift: 0 };
    if (t < hit) { const u = (t - s0) / (hit - s0), e = u * u; return { x: lerp(BL0[0], BHIT[0], e), y: BL0[1], lift: .12 * Math.sin(Math.PI * u), rot: e * 2.4 }; }
    if (t < b0) { const u = (t - hit) / (b0 - hit); return { x: BHIT[0] - 10 * Math.sin(Math.PI * u), y: BL0[1], lift: 0, rot: 2.4, squash: Math.max(0, 1 - u * 4) }; }
    if (t < b1) { const u = (t - b0) / (b1 - b0), e = 1 - (1 - u) ** 2; return { x: lerp(BHIT[0], BL0[0], e), y: BL0[1], lift: .1 * Math.sin(Math.PI * u), rot: 2.4 - e * 2.4 }; }
    if (t < pull0) return { x: BL0[0], y: BL0[1], lift: 0 };
    if (t < pull0 + .45) { const u = (t - pull0) / .45; return { x: BL0[0] - u * u * 300, y: BL0[1] - u * u * 900, lift: Math.min(1, u * 3) }; }
    return null;
  };
  const sinkEdge = [WL - ER_R * .55, WY];
  const electron = t => {
    if (COVER) return { x: ER[0], y: ER[1], lift: 0 };
    if (t < eDrop) return null;
    if (t < eDrop + .2) { const u = (t - eDrop) / .2; return { x: EL[0], y: EL[1], lift: 1 - u * u }; }
    if (t < eSlide0) return { x: EL[0], y: EL[1], lift: 0 };
    if (t < eSink0) { const u = (t - eSlide0) / (eSink0 - eSlide0), e = ss(u); return { x: lerp(EL[0], sinkEdge[0], e), y: WY, lift: .1 * Math.sin(Math.PI * u) }; }
    if (t < eSink1) { const u = (t - eSink0) / (eSink1 - eSink0); return { x: sinkEdge[0] + u * 30, y: WY, lift: 0, sunk: ss(u) }; }
    if (t < eOut) return null;                                          // inside the wall: silence
    if (t < eOut + .26) { const u = (t - eOut) / .26; return { x: ER[0] - (1 - u) * 160, y: WY, lift: Math.sin(Math.PI * u) * .9, sunk: 1 - ss(u) }; }
    if (t < eBack0) return { x: ER[0], y: ER[1], lift: 0 };
    if (t < eBack0 + .3) { const u = (t - eBack0) / .3; return { x: ER[0], y: ER[1] - u * u * 1400, lift: Math.min(1, u * 3) }; }   // lifted off the board…
    if (t < w0 - .05) return null;
    if (t < w0 + .2) { const u = (t - w0 + .05) / .25; return { x: EL[0], y: EL[1], lift: 1 - u * u }; }                      // …and back on the left
    if (t < w0 + .55) { const u = (t - w0 - .2) / .35; return { x: EL[0], y: EL[1], lift: 0, sunk: ss(u) }; }                   // melts into the wave
    if (t < eDrop2 - .12) return null;
    if (t < eDrop2 + .12) { const u = (t - eDrop2 + .12) / .24; return { x: ER[0], y: ER[1], lift: (1 - u) * (1 - u) }; }
    if (t < pull0 + .5) return { x: ER[0], y: ER[1], lift: 0 };
    if (t < pull0 + .95) { const u = (t - pull0 - .5) / .45; return { x: ER[0] + u * u * 400, y: ER[1] - u * u * 1200, lift: Math.min(1, u * 3) }; }
    return null;
  };
  cue(cs('Ball deewar pe') + .23, 'ballDrop'); cue(cs('maaro...') + .12, 'ballRoll', { d: 1.53 - cs('maaro...') - .12 }); cue(1.53, 'ballHit');
  cue(cs('wapas aayegi.') + .02, 'ballRoll', { d: .75, back: 1 });
  cue(eDrop + .2, 'eDrop'); cue(eSlide0, 'eSlide', { d: eSink0 - eSlide0 }); cue(eSink0, 'eSink'); cue(eOut, 'eOut'); cue(eOut + .26, 'eLand');
  cue(eBack0, 'magOff'); cue(w0 + .2, 'eDrop', { soft: 1 }); cue(w0 + .2, 'eMelt'); cue(eDrop2 + .12, 'eDrop', { big: 1 });
  cue(pull0, 'pull', { d: pull1 - pull0 }); cue(pull0, 'magOff'); cue(pull0 + .5, 'magOff');
  cue(qT, 'pan', { d: .95 }); cue(tuT, 'tunnel'); cue(1.53, 'hit');
  cue(3.62, 'silence'); cue(4.07, 'ping'); cue(11.30, 'hush'); cue(mT, 'keyUp'); cue(fT, 'follow');

  function drawRoundMagnet(ctx, m, c, o) {
    if (!m) return;
    const [sx, sy] = W.toScreen(c, m.x, m.y), sunk = m.sunk || 0, k = (1 - sunk * .75), r = o.r * c.z * k * (1 + (m.lift || 0) * .1);
    if (r < .5) return;
    const up = (m.lift || 0) * 34 * c.z, sq = m.squash || 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1 - sunk * .85;
    ctx.save(); ctx.filter = `blur(${(6 + (m.lift || 0) * 14) * c.z}px)`; ctx.fillStyle = `rgba(40,35,40,${.32 - (m.lift || 0) * .14})`;
    ctx.beginPath(); ctx.ellipse(sx + 7 * c.z + up * .7, sy + 10 * c.z + up, r * (1 + sq * .12), r * (1 - sq * .08), 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(sx, sy - up); ctx.scale(1 - sq * .14, 1 + sq * .06);
    const g = ctx.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r);
    g.addColorStop(0, o.hi); g.addColorStop(.5, o.col); g.addColorStop(1, o.lo);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    if (o.seam) {                                                      // a ball's seam, turning as it rolls
      ctx.rotate(m.rot || 0); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1, r * .07);
      ctx.beginPath(); ctx.arc(-r * 1.25, 0, r * 1.05, -.62, .62); ctx.stroke(); ctx.beginPath(); ctx.arc(r * 1.25, 0, r * 1.05, Math.PI - .62, Math.PI + .62); ctx.stroke();
      ctx.rotate(-(m.rot || 0));
    }
    if (o.minus) { ctx.fillStyle = '#fff8f2'; ctx.beginPath(); ctx.roundRect(-r * .45, -r * .1, r * .9, r * .2, r * .1); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-r * .38, -r * .5, r * .26, r * .13, -.6, 0, TAU); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }

  // ───────── camera (t, x, y, zoom, rot, ease)
  const cam = new W.Camera([
    [0, CX - 210, CY + 130, 1.34],
    [2.62, CX - 190, CY + 115, 1.42, 0, 's'],                 // slow push on the ball
    [3.15, CX, CY + 75, 1.0, 0, 'io'],                        // widen: the far side comes in
    [4.06, CX + 5, CY + 75, 1.01, 0, 'l'],
    [4.22, CX + 18, CY + 66, 1.035, -.012, 'o'],              // a small jolt on the lift-off
    [5.45, CX + 5, CY + 75, 1.02, 0, 'io'],
    [7.2, CX - 200, CY + 40, 1.3, 0, 'io'],                   // push into the wave
    [9.7, CX + 190, CY + 40, 1.26, 0, 'io'],                  // track along it, through the wall
    [10.55, CX, CY + 95, 1.0, 0, 'io'],                       // the whole wall again
    [pull0, CX, CY + 100, 1.01, 0, 'l'],
    [pull1, CX, CY + 230, .255, 0, 'io'],                     // signature: pull back ×4
    [qT - .05, CX, CY + 250, .25, 0, 'l'],
    [qT + 1.0, CX, CY + 1780, .42, 0, 'io'],                  // down to the follow call
    [END, CX, CY + 1800, .44, 0, 'l'],
  ]);
  const coverCam = new W.Camera([[0, CX, CY - 210, .5]]);

  const board = new W.Board(tl, { ghosts, W: 6000, H: 9000 });
  board.objs.push({ draw: (ctx, t, c) => drawRoundMagnet(ctx, COVER ? null : ball(t), c, { r: BR, col: '#3a3d44', hi: '#9097a3', lo: '#15171b', seam: 1 }) });
  board.objs.push({ draw: (ctx, t, c) => drawRoundMagnet(ctx, electron(t), c, { r: ER_R, col: INK.orange, hi: '#f6b49a', lo: '#9e4127', minus: 1 }) });
  if (!COVER && !Q.has('nopens')) board.objs.push({ draw: (ctx, t, c) => { for (const p of PENS) W.drawMarker(ctx, p, W.penPose(p, t, cam), c, t); } });

  // ───────── captions: one spoken line at a time, written on chunk by chunk
  const FONT = '60px AD';
  const meas = document.createElement('canvas').getContext('2d'); meas.font = FONT;
  const caps = LN.map((L, i) => {
    const toks = [];
    for (const c of CH.filter(c => c.line === i)) for (const w of c.text.split(' ')) toks.push({ w, s: c.s, kw: w.replace(/[^\w]/g, '').toLowerCase() === (c.kw || '').toLowerCase() && c.col !== 'y' && c.col });
    const full = toks.map(t => t.w).join(' ');
    let rows = [toks];
    if (meas.measureText(full).width > 900) {
      let best = 1, bd = 1e9;
      for (let j = 1; j < toks.length; j++) { const d = Math.abs(meas.measureText(toks.slice(0, j).map(t => t.w).join(' ')).width - meas.measureText(toks.slice(j).map(t => t.w).join(' ')).width); if (d < bd) { bd = d; best = j; } }
      rows = [toks.slice(0, best), toks.slice(best)];
    }
    const t0 = Math.max(0, L.s - .06), t1 = i + 1 < LN.length ? LN[i + 1].s - .03 : END;
    return { rows, t0, t1, wid: Math.max(...rows.map(r => meas.measureText(r.map(t => t.w).join(' ')).width)) };
  });
  if (!NOSUBS) board.overlays.push({
    draw: (ctx, t) => {
      const cp = caps.find(c => t >= c.t0 && t < c.t1); if (!cp) return;
      const a = Math.min(1, (t - cp.t0) / .1, (cp.t1 - t) / .08);
      ctx.font = FONT; ctx.textBaseline = 'middle';
      const w = cp.wid + 76, h = 92 + (cp.rows.length - 1) * 70, y0 = 1560 - h / 2;
      ctx.globalAlpha = a * .92; ctx.fillStyle = '#fdfcf8'; ctx.shadowColor = 'rgba(30,30,40,.2)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 5;
      ctx.beginPath(); ctx.roundRect(HX - w / 2, y0, w, h, 18); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.globalAlpha = a; ctx.fillStyle = INK.orange; ctx.fillRect(HX - w / 2 + 26, y0 + h - 14, 44, 5);
      cp.rows.forEach((row, ri) => {
        const rw = meas.measureText(row.map(t => t.w).join(' ')).width; let x = HX - rw / 2; const y = y0 + 48 + ri * 70;
        for (const tk of row) {
          const ww = meas.measureText(tk.w).width, u = clamp((t - tk.s + .02) / .12);
          if (u > 0) {
            ctx.globalAlpha = a * u; ctx.fillStyle = '#23262c'; ctx.textAlign = 'left'; ctx.fillText(tk.w, x, y + (1 - u) * 6);
            if (tk.kw) { ctx.fillStyle = INK.orange; ctx.globalAlpha = a * u * .9; ctx.beginPath(); ctx.roundRect(x - 2, y + 30, (ww + 4) * clamp((t - tk.s) / .25), 7, 3.5); ctx.fill(); }
          }
          x += ww + meas.measureText(' ').width;
        }
      });
      ctx.globalAlpha = 1;
    }
  });

  // ───────── frame render with camera motion blur on fast moves
  const off = new OffscreenCanvas(VW, VH), oc = off.getContext('2d');
  function render(ctx, t) {
    if (COVER) { board.render(ctx, pull0 - .02, coverCam); return; }
    const dt = 1 / 30, A0 = cam.at(t), B0 = cam.at(Math.max(0, t - dt));
    const sp = Math.hypot((A0.x - B0.x) * A0.z, (A0.y - B0.y) * A0.z) + Math.abs(Math.log(A0.z / B0.z)) * 1100;
    const N = sp > 14 ? Math.min(10, Math.ceil(sp * .5 / 4)) : 1;
    if (N === 1) { board.render(ctx, t, cam); return; }
    const ov = board.overlays; board.overlays = [];
    for (let i = 0; i < N; i++) { board.render(oc, t - dt * .5 * i / (N - 1), cam); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(off, 0, 0); }
    ctx.globalAlpha = 1; board.overlays = ov;
    for (const o of ov) { ctx.save(); o.draw(ctx, t); ctx.restore(); }
  }

  const ev = tl.ev.slice().sort((p, q) => p.t - q.t);
  for (const e of ev) if (e.x != null) { const c = cam.at(e.t), [px, py] = W.toScreen(c, e.x, e.y); e.pan = +clamp((px - HX) / 900, -.7, .7).toFixed(2); e.z = +c.z.toFixed(2); e.on = px > -100 && px < VW + 100 && py > -100 && py < VH + 100 ? 1 : 0; }
  const texts = t => {                                                // on-screen captions for readcheck
    const cp = caps.find(c => t >= c.t0 && t < c.t1); if (!cp) return [];
    return [{ id: 'cap' + caps.indexOf(cp), text: cp.rows.flat().map(t => t.w).join(' '), x0: HX - cp.wid / 2, y0: 1510, x1: HX + cp.wid / 2, y1: 1610 }];
  };
  return { dur: END, render, ev, texts };
}
