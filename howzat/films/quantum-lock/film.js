// "Quantum computer tumhare bank ka taala todega?!" — Howzat Tech reel, Whiteboard Explainer, 1080x1920, 30 fps.
// One continuous board, no hands. Voice = Bunty (ElevenLabs, one take); chunk times come from timings.js
// (howzat/engine/align.py, snapped to his pauses). render(t) depends on t only. ?cover=1 draws the cover; ?nosubs hides captions.
// The board: a phone with a bank padlock (black), the 617-digit number and a computer that can't factor it, a quantum
// computer (blue) whose orange arrow cracks the lock, two bars (today vs needed), a new quantum-proof lock, the follow call.
import * as W from './engine/wb.js';
import { clamp, lerp, TAU, mulberry } from '/core/lib.js';

const { INK, VW, VH, HX, HY } = W;
const Q = new URLSearchParams(location.search), COVER = Q.get('cover') === '1', NOSUBS = Q.has('nosubs') || COVER;

export async function build() {
  await W.loadFont('tech', 'fonts/EMSTech.json');
  const TLd = window.TL, CH = TLd.chunks, LN = TLd.lines;
  const ck = txt => { const c = CH.find(c => c.text === txt); if (!c) throw new Error('chunk ' + txt); return c; };
  const cs = txt => ck(txt).s, ce = txt => ck(txt).e;
  const END = +(TLd.dur + 1.42).toFixed(2);

  const tl = new W.Timeline();
  const K = new W.Pen('black', INK.black, { park: [1300, 1560] });
  const K2 = new W.Pen('black2', INK.black, { park: [-260, 1500] });
  const O = new W.Pen('orange', INK.orange, { park: [1320, 640] });
  const B = new W.Pen('blue', INK.blue, { park: [-240, 560] });
  const PENS = [K, K2, O, B];
  const T = W.text;
  const D = (pen, shapes, a, b, o = {}) => tl.draw(pen, shapes, a, { by: b, ...o });
  const cue = (t, name, extra = {}) => tl.cue(t, 'cue', { name, ...extra });

  // ghosts of old lessons (faint)
  const ghosts = [], gR = mulberry(3112);
  for (let i = 0; i < 34; i++) {
    const x = 200 + gR() * 3600, y = 600 + gR() * 5600, k = gR();
    const o = { w: 12, alpha: .05 + gR() * .05, color: gR() < .25 ? '#8aa0c8' : '#9aa0a8' };
    if (k < .3) ghosts.push(...T(['x = 4', 'p × q', 'mod n', 'q.3', 'f(x)', 'ok!', '2^n', 'due fri', '= 7'][i % 9], x, y, { h: 50 + gR() * 40, ...o }));
    else if (k < .55) ghosts.push(W.circle(x, y, 40 + gR() * 110, o));
    else if (k < .8) ghosts.push(...W.arrow(x, y, x + (gR() - .5) * 500, y + (gR() - .5) * 300, o));
    else ghosts.push(W.line(x, y, x + 200 + gR() * 500, y + (gR() - .5) * 80, o));
  }

  // ───────── layout (world units; ≈ screen px at zoom 1)
  const PH = { x: 1250, y: 1500, w: 500, h: 980 };           // the phone
  const LK = { x: 1500, y: 2010 };                           // the padlock's centre
  const lockShapes = (cx, cy, s = 1, o = {}) => [W.arc(cx, cy - 70 * s, 82 * s, Math.PI, TAU, { w: 13 * s, ...o }), W.line(cx - 82 * s, cy - 70 * s, cx - 82 * s, cy - 10 * s, { w: 13 * s, ...o }),
    W.line(cx + 82 * s, cy - 70 * s, cx + 82 * s, cy - 10 * s, { w: 13 * s, ...o }), W.roundRect(cx - 120 * s, cy - 10 * s, 240 * s, 190 * s, 22 * s, { w: 13 * s, ...o }),
    W.circle(cx, cy + 70 * s, 20 * s, { w: 10 * s, ...o }), W.line(cx, cy + 90 * s, cx, cy + 130 * s, { w: 10 * s, ...o })];

  // ═════════ 1 · "Tumhare bank app pe ganit ka taala hai." (0–2.9)
  D(K, W.roundRect(PH.x, PH.y, PH.w, PH.h, 60, { w: 12 }), .03, .45);
  D(K2, [W.line(PH.x + 200, PH.y + 50, PH.x + 300, PH.y + 50, { w: 9 }), W.circle(PH.x + PH.w / 2, PH.y + PH.h - 60, 26, { w: 8 })], .45, .7);
  D(K2, T('BANK', LK.x, PH.y + 210, { h: 80, w: 11, align: 'center' }), .72, 1.2);
  D(K, lockShapes(LK.x, LK.y), cs('ganit ka taala hai.') - .25, cs('ganit ka taala hai.') + .45);
  D(O, T('ganit', LK.x, LK.y + 340, { h: 74, w: 11, align: 'center' }), cs('ganit ka taala hai.') + .5, cs('ganit ka taala hai.') + .95);
  D(O, W.curve([[LK.x - 130, LK.y + 368], [LK.x, LK.y + 376], [LK.x + 130, LK.y + 364]], { w: 10 }), cs('ganit ka taala hai.') + .98, cs('ganit ka taala hai.') + 1.18);

  // ═════════ 2 · "Badi sankhya ke factor dhoondhna... computer ke bas ka nahi." (2.9–6.9)
  const BX = 2120, BYn = 1640;
  const t2 = cs('Badi sankhya ke');
  D(K, T('617 digit', BX, BYn, { h: 110, w: 14 }), t2 + .02, t2 + .62);
  D(K, T('ka number', BX, BYn + 150, { h: 80, w: 11 }), t2 + .64, cs('factor dhoondhna...') - .02);
  const f2 = cs('factor dhoondhna...');
  D(B, T('= ? × ?', BX, BYn + 330, { h: 120, w: 15 }), f2 + .02, f2 + .75);
  // a desk computer that sweats
  const CMP = { x: 2160, y: 2140, w: 420, h: 280 };
  const c3 = cs('computer ke bas');
  D(K, [W.roundRect(CMP.x, CMP.y, CMP.w, CMP.h, 24, { w: 12 }), W.line(CMP.x + CMP.w / 2, CMP.y + CMP.h, CMP.x + CMP.w / 2, CMP.y + CMP.h + 70, { w: 12 }), W.line(CMP.x + CMP.w / 2 - 110, CMP.y + CMP.h + 72, CMP.x + CMP.w / 2 + 110, CMP.y + CMP.h + 72, { w: 12 })], c3 - .05, c3 + .55);
  D(K2, [W.arc(CMP.x + 140, CMP.y + 130, 26, Math.PI * 1.1, Math.PI * 1.9, { w: 9 }), W.arc(CMP.x + 280, CMP.y + 130, 26, Math.PI * 1.1, Math.PI * 1.9, { w: 9 }), W.arc(CMP.x + 210, CMP.y + 230, 50, Math.PI * 1.15, Math.PI * 1.85, { w: 9 })], c3 + .45, c3 + .78);
  D(B, W.curve([[CMP.x + CMP.w + 30, CMP.y + 40], [CMP.x + CMP.w + 50, CMP.y + 90], [CMP.x + CMP.w + 30, CMP.y + 110], [CMP.x + CMP.w + 12, CMP.y + 88], [CMP.x + CMP.w + 30, CMP.y + 40]], { w: 9 }), c3 + .8, c3 + .95);
  const n4 = cs('ka nahi.');
  D(O, [W.line(CMP.x - 30, CMP.y - 30, CMP.x + CMP.w + 30, CMP.y + CMP.h + 30, { w: 16 }), W.line(CMP.x + CMP.w + 30, CMP.y - 30, CMP.x - 30, CMP.y + CMP.h + 30, { w: 16 })], n4, n4 + .35);

  // ═════════ 3 · "Par bada quantum computer ise tod sakta hai!" (6.9–9.9)
  const QC = { x: 2450, y: 2760 };                          // the dilution-fridge "chandelier"
  const t3 = cs('Par bada quantum computer');
  const discs = [[0, 300], [190, 240], [360, 180], [510, 120]];
  const qcS = [];
  discs.forEach(([dy, hw]) => qcS.push(W.arc(QC.x, QC.y + dy, hw, 0, TAU + .2, { w: 11, ry: hw * .18 })));
  for (const dx of [-140, -50, 50, 140]) qcS.push(W.line(QC.x + dx * .9, QC.y + 30, QC.x + dx * .5, QC.y + 500, { w: 8 }));
  qcS.push(W.curve([[QC.x - 40, QC.y + 520], [QC.x - 50, QC.y + 600], [QC.x, QC.y + 640], [QC.x + 50, QC.y + 600], [QC.x + 40, QC.y + 520]], { w: 10 }));
  D(B, qcS, t3 + .05, t3 + 1.2, { minGap: .02, maxGap: .05 });
  D(B, T('QUANTUM', 1650, 2960, { h: 90, w: 12, align: 'center' }), t3 + 1.0, t3 + 1.45);
  D(B, T('COMPUTER', 1650, 3080, { h: 90, w: 12, align: 'center' }), t3 + 1.45, cs('ise tod sakta hai!') - .02);
  const t4 = cs('ise tod sakta hai!');
  D(O, W.arrow(QC.x - 330, QC.y + 60, LK.x + 150, LK.y + 150, { w: 14, head: 46 }), t4 + .0, t4 + .4);
  D(O, W.poly([[LK.x - 40, LK.y - 10], [LK.x + 10, LK.y + 50], [LK.x - 30, LK.y + 100], [LK.x + 20, LK.y + 180]], { w: 13 }), t4 + .42, t4 + .62);
  D(O, T('Shor, 1994', 1690, 2560, { h: 60, w: 9, align: 'center' }), t4 + .66, t4 + 1.0);

  // ═════════ 4 · "Abhi machines chhoti hain, lakhon qubits chahiye." (9.9–13.3)
  const BR = { x0: 1300, y: 3680, x1: 2900 };
  const t5 = cs('Abhi machines');
  D(K, T('AAJ', BR.x0, BR.y - 30, { h: 76, w: 11 }), t5 + .02, t5 + .4);
  D(B, W.hatch([[BR.x0 + 230, BR.y - 90], [BR.x0 + 300, BR.y - 90], [BR.x0 + 300, BR.y - 10], [BR.x0 + 230, BR.y - 10]], { spacing: 14, w: 8 }), cs('chhoti hain,') + .02, cs('chhoti hain,') + .3);
  D(B, W.rect(BR.x0 + 230, BR.y - 90, 70, 80, { w: 9, over: 3 }), cs('chhoti hain,') + .32, cs('chhoti hain,') + .55);
  D(K, T('chhoti', BR.x0 + 340, BR.y - 30, { h: 60, w: 9 }), cs('chhoti hain,') + .58, cs('chhoti hain,') + .92);
  const t6 = cs('lakhon qubits chahiye.');
  D(K, T('CHAHIYE', BR.x0, BR.y + 170, { h: 76, w: 11 }), t6 + .02, t6 + .45);
  D(O, W.rect(BR.x0, BR.y + 210, BR.x1 - BR.x0, 90, { w: 11, over: 6 }), t6 + .48, t6 + .9);
  D(O, T('lakhon qubits', (BR.x0 + BR.x1) / 2, BR.y + 400, { h: 76, w: 11, align: 'center' }), t6 + .92, t6 + 1.5);

  // ═════════ 5 · "Ab quantum-proof taale lag rahe hain." (13.3–15.9)
  const NL = { x: 1560, y: 4420 };
  const t7 = cs('Ab quantum-proof');
  const shield = W.curve([[NL.x, NL.y - 260], [NL.x + 230, NL.y - 200], [NL.x + 220, NL.y + 60], [NL.x, NL.y + 260], [NL.x - 220, NL.y + 60], [NL.x - 230, NL.y - 200], [NL.x, NL.y - 260]], { w: 12 });
  D(B, shield, t7 + .02, t7 + .45);
  D(K, lockShapes(NL.x, NL.y + 10, .72), t7 + .47, t7 + .95);
  D(B, T('QUANTUM-PROOF', 1880, NL.y - 60, { h: 84, w: 12 }), cs('taale lag rahe hain.') - .1, cs('taale lag rahe hain.') + .55);
  D(K2, T('NIST, 2024', 1880, NL.y + 70, { h: 62, w: 9 }), cs('taale lag rahe hain.') + .58, cs('taale lag rahe hain.') + .95);
  D(O, W.poly([[1890, NL.y + 170], [1960, NL.y + 250], [2120, NL.y + 80]], { w: 16 }), cs('taale lag rahe hain.') + .98, cs('taale lag rahe hain.') + 1.15);

  // ═════════ 6 · FOLLOW (15.9–END)
  const FY = 4960, CX = 2120;
  const qT = cs('Quantum ke'), fT = cs('follow karo!');
  D(K, T('@howzat.tech', CX, FY, { h: 170, w: 24, align: 'center' }), qT + .3, cs('aise raaz...') + .7, { minGap: .02, maxGap: .05 });
  const FBX = CX - 560, FBY = FY + 180, FBW = 1120, FBH = 290;
  D(K2, W.roundRect(FBX, FBY, FBW, FBH, 56, { w: 24 }), cs('aise raaz...') + .1, cs('aise raaz...') + .42);
  D(K2, T('FOLLOW', FBX + 80, FBY + 215, { h: 136, w: 20 }), cs('aise raaz...') + .46, fT - .12, { minGap: .02, maxGap: .05 });
  D(K2, W.roundRect(FBX + FBW - 260, FBY + 64, 162, 162, 24, { w: 20 }), fT - .1, fT + .08);
  D(O, W.poly([[FBX + FBW - 234, FBY + 138], [FBX + FBW - 182, FBY + 206], [FBX + FBW - 78, FBY + 28]], { w: 28 }), fT + .1, fT + .3);
  tl.cue(fT + .1, 'cue', { name: 'tick' });

  // cover-only strokes: the hook title and the pill (drawn complete)
  const cover = [];
  if (COVER) {
    cover.push(...T('Quantum computer', 1500, 1090, { h: 104, w: 16, align: 'center' }));
    const wk = T('bank ka ', 0, 0, { h: 120 }).width, wp = T('taala?!', 0, 0, { h: 120 }).width, x0 = 1500 - (wk + wp) / 2;
    cover.push(...T('bank ka ', x0, 1250, { h: 120, w: 18 }), ...T('taala?!', x0 + wk, 1250, { h: 120, w: 18, color: INK.orange }));
    cover.push(W.roundRect(1270, 1310, 460, 130, 60, { w: 12, color: INK.orange }), ...T('HACK?!', 1500, 1410, { h: 90, w: 14, align: 'center', color: INK.orange }));
  }
  tl.end();
  for (const s of cover) { s.t0 = -2; s.t1 = -1; s.epoch = 0; s.color = s.color || INK.black; tl.strokes.push(s); }

  cue(t3, 'qc'); cue(t4, 'arrow'); cue(t4 + .42, 'crack'); cue(n4, 'cross'); cue(t6 + .48, 'bar'); cue(t7, 'shield');
  cue(cs('taale lag rahe hain.') + .98, 'check'); cue(qT - .05, 'pull', { d: 1.0 }); cue(fT, 'follow');
  cue(cs('ganit ka taala hai.') - .25, 'lock'); cue(c3 + .8, 'sweat'); cue(t6, 'big'); cue(t5, 'small');

  // ───────── camera (t, x, y, zoom, rot, ease)
  const cam = new W.Camera([
    [0, 1500, 1980, 1.05],
    [cs('ganit ka taala hai.') + .9, 1500, 2050, 1.08, 0, 's'],
    [t2 + .3, 2420, 2050, 1.0, 0, 'io'],                       // to the number and the computer
    [n4 + .5, 2440, 2080, 1.02, 0, 'l'],
    [t3 + .55, 2000, 2744, .68, 0, 'io'],                      // pull back: the quantum computer and the lock together
    [t4 + 1.0, 2000, 2740, .69, 0, 'l'],
    [t5 + .5, 2100, 3820, .62, 0, 'io'],                       // down to the bars
    [t7 - .1, 2105, 3825, .63, 0, 'l'],
    [t7 + .45, 1900, 4430, .85, 0, 'io'],                      // the new lock
    [qT - .05, 1905, 4435, .86, 0, 'l'],
    [qT + 1.0, 2100, 4003, .36, 0, 'io'],                      // signature: the whole board, the follow call above the captions
    [END, 2100, 4020, .365, 0, 'l'],
  ]);
  const coverCam = new W.Camera([[0, 1500, 1520, .68]]);

  const board = new W.Board(tl, { ghosts, W: 4400, H: 6400 });
  if (!COVER && !Q.has('nopens')) board.objs.push({ draw: (ctx, t, c) => { for (const p of PENS) W.drawMarker(ctx, p, W.penPose(p, t, cam), c, t); } });

  // ───────── captions: one spoken line at a time, written on chunk by chunk
  const FONT = '60px AD';
  const meas = document.createElement('canvas').getContext('2d'); meas.font = FONT;
  const caps = LN.map((L, i) => {
    const toks = [];
    for (const c of CH.filter(c => c.line === i)) for (const w of c.text.split(' ')) toks.push({ w, s: c.s, kw: w.replace(/[^\w]/g, '').toLowerCase() === (c.kw || '').replace(/[^\w]/g, '').toLowerCase() && c.col !== 'y' && c.col });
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
    if (COVER) { board.render(ctx, cs('Badi sankhya ke') - .05, coverCam); return; }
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
  const texts = t => {
    const cp = caps.find(c => t >= c.t0 && t < c.t1); if (!cp) return [];
    return [{ id: 'cap' + caps.indexOf(cp), text: cp.rows.flat().map(t => t.w).join(' '), x0: HX - cp.wid / 2, y0: 1510, x1: HX + cp.wid / 2, y1: 1610 }];
  };
  return { dur: END, render, ev, texts };
}
