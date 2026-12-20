// "Sirf 2 MINUTE bache... ya NAKLI timer?!" — Howzat Tech reel, Stick-figure Explainer (Lemo-Opuscar, Sketch & Board).
// One paper world under one camera (TREATMENT.md): Tum + a sale panel whose countdown ticks in the accent; the hurry
// reaches him as he presses BUY; pull back to a crowd of shoppers under small timers; push in on five who join hands;
// the accent run marks 2 of their 5 timers as fake; back to Tum: 00:00... snaps to 10:00, offer the same; verdict; follow.
// The accent (#EB4A2A) means one thing only: the manufactured hurry (the fake timer, the BUY press, whoever it reaches).
// window.render(t) depends on t only. ?cover=1 draws the cover; ?nosubs hides the captions.
(function () {
const Q = new URLSearchParams(location.search), COVER = Q.get('cover') === '1', NOSUBS = Q.has('nosubs') || COVER;
const TL = window.TL;
const CK = s => { const c = TL.chunks.find(c => c.text.startsWith(s)); if (!c) throw new Error('chunk ' + s); return c.s; };
const LS = i => TL.lines[i].s;
const DUR = +(TL.dur + 1.4).toFixed(3);

// ---------------- marks (seconds; voice starts at 0) ----------------
const M = {
  minute: CK('sirf 2'), bache: CK('bache'), ghabra: CK('Ghabra'), khareed: CK('khareed'),
  study: CK('Ek study'), hazaar: CK('11 hazaar'), sites: CK('shopping'),
  har5: CK('Har 5'), two: CK('2 timer'), nakli: CK('NAKLI'),
  zero: CK('Zero'), shuru: CK('phir se'), wahi: CK('offer'),
  yehai: CK('Ye hai'), urgency: CK('false'), banned: CK('India'),
  biz: CK('Business'), raaz: CK('aise'), follow: CK('follow'),
};
M.press = M.khareed + .25;                 // BUY NOW pressed
M.pull0 = M.study; M.pull1 = M.study + 1.75;
M.count0 = M.study + 1.05; M.count1 = M.study + 2.3;
M.push0 = M.har5; M.push1 = M.har5 + .62;
M.clasp = [0, 1, 2, 3].map(k => M.har5 + .28 + k * .2);
M.runAt = j => M.two + j * .15;            // the accent run reaches person j of the five
M.back0 = LS(4) - .3; M.back1 = LS(4) + .5;
M.race0 = M.zero + .05; M.race1 = M.zero + .8; // timer races to 00:00
M.snap = M.shuru + .04;                    // back to 10:00
M.drop = M.banned + .14;                   // digits fall off the panel
M.land = M.drop + .45;
M.fol0 = LS(6); M.tick = M.follow + .2;

// ---------------- world ----------------
const TUM = { x: 290, gy: 1250, S: 560 };
const P = { x0: 480, x1: 990, y0: 520, y1: 1110, cx: 735 };
const BTN = { x0: 515, x1: 955, y0: 962, y1: 1060 };
const PRESS_PT = [534, 1004];
const ROW0 = 1250, ROWG = 575, CS = 360;   // crowd rows: ground y, spacing, figure size
const LINE_DY = 44;
const FIVE_X = [140, 340, 540, 740, 940], FIVE_GY = ROW0 + 3 * ROWG;
const FAKE = [1, 3];

// ---------------- Tum: one spring-driven figure ----------------
const STARTLE = (p, k) => { p.la = lerp(p.la, -.9, k); p.lb = lerp(p.lb, -1.75, k); p.ra = lerp(p.ra, .9, k); p.rb = lerp(p.rb, 1.75, k); };
function tumTarget(i, t) {
  const p = idle(3, t);
  p.head += .16;                                                     // he watches the panel
  // "bache!": dip, then a startled jerk back with both hands up
  p.hy += .03 * bell(t, M.bache - .3, M.bache - .02);
  const fl = ss(seg(t, M.bache - .02, M.bache + .08)) * (1 - ss(seg(t, M.ghabra - .1, M.ghabra + .2)));
  p.lean -= .1 * fl; p.hy -= .012 * fl; STARTLE(p, fl);
  // "Ghabra ke": he leans in and steps towards the panel; "khareed liya?": reaches and presses BUY NOW
  const li = ss(seg(t, M.ghabra - .02, M.ghabra + .38)) * (1 - ss(seg(t, M.press + .4, M.press + .95)));
  p.lean += .26 * li; p.hx += .09 * li; p.hy += .035 * li; p.rfx += .12 * li; p.lfx += .05 * li; p.head += .04 * li;
  const r = ss(seg(t, M.khareed - .18, M.press - .05)) * (1 - ss(seg(t, M.press + .35, M.press + .8)));
  if (r > 0) { const j = joints(TUM, p), A = armTo(j.Sh, PRESS_PT, TUM.S, -1); p.ra = lerp(p.ra, A.a, r); p.rb = lerp(p.rb, A.b, r); }
  p.hy += .012 * bell(t, M.press - .05, M.press + .18);
  // the race to zero: he watches; at 00:00 a breath out
  const w = ss(seg(t, M.zero - .1, M.zero + .2)) * (1 - ss(seg(t, M.yehai, M.yehai + .4)));
  p.head += .04 * w; p.lean += .03 * w;
  const rel = bell(t, M.race1 - .02, M.race1 + .42);
  p.hy += .022 * rel; p.head -= .14 * rel; p.la -= .12 * rel; p.ra += .12 * rel;
  // the snap back to 10:00: startled again
  const sn = ss(seg(t, M.snap - .02, M.snap + .07)) * (1 - ss(seg(t, M.wahi - .15, M.wahi + .15)));
  p.lean -= .09 * sn; STARTLE(p, .8 * sn); p.hy -= .01 * sn;
  // "offer wahi!": a shrug, head tilted
  const sh = ss(seg(t, M.wahi - .05, M.wahi + .18)) * (1 - ss(seg(t, M.yehai - .1, M.yehai + .3)));
  p.la = lerp(p.la, -.42, sh); p.lb = lerp(p.lb, -1.15, sh); p.ra = lerp(p.ra, .42, sh); p.rb = lerp(p.rb, 1.15, sh);
  p.head += .14 * sh; p.hy -= .012 * sh;
  // verdict: the digits fall; he looks down at them, then straightens, free
  const dn = ss(seg(t, M.drop + .05, M.drop + .3)) * (1 - ss(seg(t, M.land + .45, M.land + .8)));
  p.head += .28 * dn; p.lean += .06 * dn; p.hy += .012 * dn;
  // follow: faces us, waves once on "follow karo"
  const fc = ss(seg(t, M.fol0 - .2, M.fol0 + .3)); p.head -= .16 * fc;
  const T0 = M.follow - .1;
  if (t > T0 - .3) {
    const up = ss(seg(t, T0 - .25, T0 + .05)) * (1 - ss(seg(t, T0 + 1.35, T0 + 1.7)));
    const wv = Math.sin(2 * Math.PI * 1.7 * (t - T0)) * ss(seg(t, T0, T0 + .25)) * (1 - ss(seg(t, T0 + 1.05, T0 + 1.35)));
    p.ra = lerp(p.ra, 2.25 + .15 * wv, up); p.rb = lerp(p.rb, .5 + .7 * wv, up); p.lean -= .03 * up;
    p.hy += .02 * bell(t, T0 - .3, T0 - .05);
  }
  return p;
}
const SIMT = simulate(1, tumTarget, -1.5, DUR + .2);
const tumCol = T => mix(mix(C.ink, C.sig, ss(seg(T, M.press, M.press + .14))), C.ink, ss(seg(T, M.drop + .1, M.drop + .45)));
function hurried(T) { return ss(seg(T, M.press, M.press + .14)) * (1 - ss(seg(T, M.drop + .1, M.drop + .45))); }

// ---------------- the five (spring-driven) ----------------
function fiveTarget(i, t) {
  const p = idle(20 + i * 3, t);
  const look = ss(seg(t, M.har5 - .05, M.har5 + .2)) * (1 - ss(seg(t, M.clasp[3] + .2, M.clasp[3] + .6)));
  p.head -= .16 * look * (i === 0 ? -1 : 1);
  for (let k = 1; k <= 4; k++) {
    let dir = 0; if (i === k - 1) dir = 1; else if (i === k) dir = -1; else continue;
    const c = M.clasp[k - 1]; p.lean -= dir * .035 * bell(t, c - .42, c - .2);
    const tug = bell(t, c - .04, c + .42); p.lean += dir * .07 * tug; p.hy += .006 * tug;
  }
  const ta = M.runAt(i);
  if (FAKE.includes(i)) {
    p.hy += .03 * bell(t, ta - .12, ta + .02);
    const h = Math.sin(Math.PI * seg(t, ta + .01, ta + .25)); if (h > 0) { p.lfy = p.rfy = .055 * h; p.hy -= .055 * h; }
    const lk = ss(seg(t, ta + .3, ta + .6)) * (1 - ss(seg(t, M.back0, M.back0 + .4))); p.head += .12 * lk;
  } else { p.hy += .02 * bell(t, ta - .03, ta + .24); p.head += .05 * bell(t, ta - .03, ta + .3); }
  return p;
}
const SIM5 = simulate(5, fiveTarget, -1.5, M.back1 + .6);

// ---------------- the crowd (analytic breathing and sway) ----------------
const CROWD = [];
{
  const rnd = mulberry(7), add = (x, row, five) => {
    const gy = ROW0 + row * ROWG, d = Math.hypot(x - TUM.x, gy - TUM.gy);
    CROWD.push({ x, gy, row, five, seed: CROWD.length, appear: M.study + .2 + d * .00042 + rnd() * .12, tag: 20 + Math.floor(rnd() * 280) });
  };
  for (let x = -1490; x <= -90; x += 200) add(x, 0, -1);
  for (let x = 1290; x <= 2590; x += 200) add(x, 0, -1);
  for (const row of [1, 2, 3, 4]) for (let k = 0; k <= 21; k++) {
    const x = (row % 2 ? -1460 : -1560) + 200 * k;
    const fk = row === 3 ? FIVE_X.indexOf(x) : -1;
    add(x, row, fk);
  }
}
const FIVE = CROWD.filter(c => c.five >= 0).sort((a, b) => a.five - b.five);
const FIVE_TAG = [137, 52, 248, 95, 176];
FIVE.forEach((c, i) => { c.tag = FIVE_TAG[i]; });
const crowdAlpha = T => 1 - ss(seg(T, M.back0 + .05, M.back0 + .45));
const focus = T => ss(seg(T, M.push0 + .05, M.push0 + .5));
const FIVE_P = FIVE.map((c, i) => ({ x: c.x, y: c.gy, S: CS, appear: c.appear, pose: T => SIM5.at(T)[i], col: () => C.ink, fill: () => C.paper }));
const FIVE_L = [1, 2, 3, 4].map(k => ({ a: k - 1, b: k, c: M.clasp[k - 1], sag: () => .17,
  over: [{ t0: M.runAt(k - 1), t1: M.runAt(k), f0: M.nakli + .3, f1: M.nakli + .7 }] }));

// ---------------- timer ----------------
function timerVal(T) {
  if (T < M.race0) return 119 - Math.floor(Math.max(0, T));
  const v0 = 119 - Math.floor(M.race0);
  if (T < M.race1) return Math.floor(v0 * (1 - ss(seg(T, M.race0, M.race1))));
  if (T < M.snap) return 0;
  return 600 - Math.floor(T - M.snap);
}
const mmss = v => String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0');
function digits(s, cx, base, size, col, { ang = 0, sc = 1, a = 1 } = {}) {
  g.save(); g.globalAlpha *= a; g.translate(cx, base - size * .36); g.rotate(ang); g.scale(sc, sc);
  g.font = `600 ${size}px ${EN}`; g.fillStyle = col; g.textBaseline = 'alphabetic'; g.textAlign = 'center';
  const dw = Math.max(...'0123456789'.split('').map(d => g.measureText(d).width)), cw = g.measureText(':').width * 1.15;
  const tw = [...s].reduce((a, ch) => a + (ch === ':' ? cw : dw), 0); let x = -tw / 2;
  for (const ch of s) { const w = ch === ':' ? cw : dw; g.fillText(ch, x + w / 2, size * .36); x += w; }
  g.restore();
}

// ---------------- panel (the sale page): a pale shape, its type centred in it ----------------
function drawPanel(T) {
  const a = 1 - ss(seg(T, M.fol0 + .05, M.fol0 + .45)); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  g.lineJoin = 'round'; g.lineWidth = LW * BOOST; g.strokeStyle = C.ink; g.fillStyle = C.fill;
  g.beginPath(); g.roundRect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0, 30); g.fill(); g.stroke();
  text('JACKET', P.cx, 600, { size: 30, w: 500, col: C.mute, align: 'center', track: 4 });
  const wb = bell(T, M.wahi - .02, M.wahi + .5), ss1 = 1 + .14 * wb;
  g.save(); g.translate(P.cx, 678); g.scale(ss1, ss1); text('SALE −50%', 0, 0, { size: 58, w: 600, align: 'center', track: -1 }); g.restore();
  if (wb > .01) { g.save(); g.strokeStyle = C.ink; g.lineWidth = 5; g.lineCap = 'round'; const u = ss(seg(T, M.wahi + .02, M.wahi + .3)) * (1 - ss(seg(T, M.yehai - .2, M.yehai)));
    g.beginPath(); g.moveTo(P.cx - 150, 700); g.lineTo(P.cx - 150 + 300 * u, 700); g.stroke(); g.restore(); }
  text('OFFER ENDS IN', P.cx, 765, { size: 24, w: 500, col: C.mute, align: 'center', track: 4 });
  // the countdown, in the accent; pulses on "2 MINUTE", pops on the snap; falls off the panel on "banned"
  const v = timerVal(Math.min(T, M.drop)), s = mmss(v);
  let sc = 1 + .1 * bell(T, M.minute - .02, M.minute + .55) + .06 * bell(T, M.race1 - .02, M.race1 + .3);
  if (T >= M.snap) sc += .14 * (1 - popS(T - M.snap, 20, .4));
  if (T < M.drop) digits(s, P.cx, 905, 140, C.sig, { sc });
  // BUY NOW: pressed by Tum (fills with the accent), released on the verdict
  const pr = ss(seg(T, M.press - .02, M.press + .06)) * (1 - ss(seg(T, M.drop + .1, M.drop + .4)));
  const push = 1 - .04 * bell(T, M.press - .02, M.press + .2);
  g.save(); g.translate((BTN.x0 + BTN.x1) / 2, (BTN.y0 + BTN.y1) / 2); g.scale(push, push);
  const bw = BTN.x1 - BTN.x0, bh = BTN.y1 - BTN.y0;
  g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 24); g.fillStyle = mix(C.paper, C.sig, pr); g.fill();
  g.lineWidth = 6 * BOOST; g.strokeStyle = mix(C.ink, C.sig, pr); g.stroke();
  text('BUY NOW', 0, 16, { size: 46, w: 600, align: 'center', track: 2, col: mix(C.ink, C.paper, pr) });
  g.restore();
  g.restore();
}


// the timer's digits, once they fall off the panel: they tumble to the ground line, grey, and stay there
function fallen(T) {
  if (T < M.drop) return;
  const s = mmss(timerVal(M.drop));
  const tau = T - M.drop, fall = Math.min(tau, M.land - M.drop), gy = 905 + .5 * 3400 * fall * fall;
  const after = Math.max(0, T - M.land), bounce = after > 0 ? 26 * Math.exp(-after * 9) * Math.abs(Math.sin(after * 15)) : 0;
  const ang = .22 * ss(seg(T, M.drop, M.land)) + (after > 0 ? .02 * Math.exp(-after * 6) * Math.sin(after * 18) : 0);
  const y = Math.min(gy, ROW0 + 2) - bounce, x = P.cx - 40 * ss(seg(T, M.drop, M.land));
  digits(s, x, y, 140 * lerp(1, .82, ss(seg(T, M.drop, M.land))), mix(C.sig, C.mute, ss(seg(T, M.land - .1, M.land + .3))), { ang });
}

// ---------------- crowd tag: a small pill with a countdown above a shopper's head ----------------
function tag(x, y, v, fake, sc, a) {
  if (sc <= .01 || a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(sc, sc);
  g.beginPath(); g.roundRect(-82, -32, 164, 64, 32); g.fillStyle = mix(C.tint, C.sig, fake); g.fill();
  g.restore();
  digits(mmss(Math.max(0, v)).replace(/^0/, ''), x, y + 15 * sc, 42 * sc, mix(C.ink, C.paper, fake), { a });
}

function ground(x0, x1, y, a = 1) {
  if (a <= 0 || x1 <= x0) return;
  g.save(); g.globalAlpha *= a; g.lineCap = 'round'; g.strokeStyle = C.tint; g.lineWidth = LW * BOOST;
  g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.restore();
}

function drawWorld(T) {
  const ca = crowdAlpha(T), fo = focus(T);
  // ground lines: Tum's row is there from the start; the crowd's rows draw out from the middle as they arrive
  ground(-1300, 2500, ROW0 + LINE_DY, 1);
  for (const row of [1, 2, 3, 4]) {
    const t0 = M.study + .2 + row * .12, u = eio(seg(T, t0, t0 + .8));
    ground(540 - 2200 * u, 540 + 2200 * u, ROW0 + row * ROWG + LINE_DY, ca * (u > 0 ? 1 : 0) * (row === 3 ? 1 : 1 - .92 * fo));
  }
  // nodes between the five: grow on each clasp, flash with the run, settle back
  if (ca > 0) for (let k = 1; k <= 4; k++) {
    const on = popS(T - M.clasp[k - 1], 20, .5); if (on <= 0) continue;
    const tp = M.runAt(k - .5), red = ss(seg(T, tp - .02, tp + .08)) * (1 - ss(seg(T, M.nakli + .3, M.nakli + .7)));
    g.save(); g.globalAlpha = ca; g.beginPath(); g.arc((FIVE_X[k - 1] + FIVE_X[k]) / 2, FIVE_GY + LINE_DY, (9.5 + 5 * bell(T, tp - .02, tp + .3)) * on * BOOST, 0, TAU);
    g.fillStyle = mix(C.tint, C.sig, red); g.fill(); g.restore();
  }
  // crowd
  if (ca > 0) {
    g.save(); g.globalAlpha = ca;
    for (const c of CROWD) {
      if (c.five >= 0) continue;
      const sc = popS(T - c.appear); if (sc <= .01) continue;
      const col = mix(C.ink, C.tint, fo * .85), fa = c.row === 3 ? 1 - .5 * fo : 1 - .92 * fo;
      g.save(); g.globalAlpha *= fa;
      figure({ x: c.x, gy: c.gy, S: CS * sc, col, fill: C.paper, lwk: clamp(sc * 1.6) }, idle(c.seed + 40, T));
      tag(c.x, c.gy - CS * sc - 66, c.tag - Math.floor(T), 0, sc, 1 - fo * .8);
      g.restore();
    }
    const { J } = drawGroup(FIVE_P, FIVE_L, T);
    FIVE.forEach((c, i) => {
      const j = J[i]; if (!j) return;
      const ta = M.runAt(i) + .01, fk = FAKE.includes(i) ? ss(seg(T, ta, ta + .1)) : 0;
      const pop = FAKE.includes(i) ? 1 + .3 * bell(T, ta, ta + .35) : 1;
      tag(c.x, c.gy - CS * j.sc - 66 - (j.p.lfy > 0 ? j.p.lfy * CS : 0), c.tag - Math.floor(T), fk, j.sc * pop, 1);
    });
    g.restore();
  }
  // the panel, then Tum in front of it
  drawPanel(T);
  const p = SIMT.at(T)[0], col = tumCol(T);
  figure({ ...TUM, col, fill: mix(C.paper, C.sig, hurried(T)) }, p);
  fallen(T);
}

// ---------------- camera (one world → screen function; zoom in log space) ----------------
const K = {
  tum: { x: 595, y: 905, z: 1.13 }, timer: { x: 615, y: 885, z: 1.19 }, reach: { x: 560, y: 930, z: 1.2 }, ver: { x: 595, y: 860, z: 1 },
  crowd: { x: 540, y: 1853, z: .27 }, crowd2: { x: 540, y: 1845, z: .28 }, five: { x: 540, y: 2670, z: .95 }, five2: { x: 540, y: 2665, z: .975 },
  follow: { x: 440, y: 930, z: .9 }, follow2: { x: 440, y: 935, z: .87 },
};
function camLerp(a, b, u) { return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerpZ(a.z, b.z, u) }; }
function camAt(T) {
  if (T < M.minute) return K.tum;
  if (T < M.ghabra) return camLerp(K.tum, K.timer, eio(seg(T, M.minute, M.minute + 1.0)));
  if (T < M.pull0) return camLerp(K.timer, K.reach, eio(seg(T, M.ghabra, M.ghabra + 1.0)));
  if (T < M.pull1) { const u = eio(seg(T, M.pull0, M.pull1)); return { x: lerp(K.reach.x, K.crowd.x, u), y: lerp(K.reach.y, K.crowd.y, Math.pow(u, .8)), z: lerpZ(K.reach.z, K.crowd.z, u) }; }
  if (T < M.push0) return camLerp(K.crowd, K.crowd2, seg(T, M.pull1, M.push0));
  if (T < M.push1) return camLerp(K.crowd2, K.five, eio(seg(T, M.push0, M.push1)));
  if (T < M.back0) return camLerp(K.five, K.five2, seg(T, M.push1, M.back0));
  if (T < M.back1) return camLerp(K.five2, K.tum, eio(seg(T, M.back0, M.back1)));
  if (T < M.yehai - .2) { const b = .022 * bell(T, M.snap - .02, M.snap + .3); return { x: K.tum.x + 5 * b / .022, y: K.tum.y, z: K.tum.z * (1 + b) }; }
  if (T < M.fol0) return camLerp(K.tum, K.ver, eio(seg(T, M.yehai - .2, M.yehai + .7)));
  if (T < M.fol0 + 1.4) return camLerp(K.ver, K.follow, eio(seg(T, M.fol0, M.fol0 + 1.4)));
  return camLerp(K.follow, K.follow2, seg(T, M.fol0 + 1.4, DUR));
}

// ---------------- screen type: left on a 90 px margin, slides up, leaves by fading ----------------
const X0 = 90;
function drawHud(T) {
  // the study
  if (T > M.study && T < M.push0 + .6) {
    const out = M.push0 - .1;
    hud('EK STUDY', X0, 332, { size: 30, w: 500, col: C.mute, track: 4 }, M.study + .05, out);
    const n = Math.round(11286 * eo(seg(T, M.count0, M.count1)));
    if (T >= M.count0) hud(n.toLocaleString('en-US'), X0 - 6, 482, { size: 150, w: 600, track: -3 }, M.count0, out, 22);
    hud('SHOPPING SITES', X0, 536, { size: 34, w: 500, track: 4 }, M.count0 + .1, out);
    hud('Princeton University study', X0, 578, { size: 26, w: 500, col: C.mute }, M.count0 + .3, out);
  }
  // 2 of 5
  if (T > M.har5 && T < M.back1) {
    const out = M.back0 + .05;
    hud('HAR 5 TIMER ME SE', X0, 332, { size: 30, w: 500, col: C.mute, track: 4 }, M.har5 + .1, out);
    const w2 = measure('2', 160, 600, -3);
    hud('2', X0 - 6, 492, { size: 160, w: 600, col: C.sig, track: -3 }, M.two + .05, out, 24);
    hud('/5', X0 - 6 + w2 + 6, 492, { size: 160, w: 600, track: -3 }, M.two + .12, out, 24);
    const w5 = measure('/5', 160, 600, -3);
    hud('NAKLI', X0 + w2 + w5 + 34, 492, { size: 96, w: 600, col: C.sig, track: -1 }, M.nakli + .05, out, 24);
    hud('157 of 393 countdown timers were fake', X0, 560, { size: 26, w: 500, col: C.mute }, M.nakli + .2, out);
  }
  // verdict
  if (T > M.yehai && T < M.fol0 + .5) {
    const out = M.fol0 + .05;
    hud('YE HAI', X0, 332, { size: 30, w: 500, col: C.mute, track: 4 }, M.yehai + .05, out);
    hud('FALSE URGENCY', X0 - 4, 436, { size: 96, w: 600, track: -2 }, M.urgency + .05, out, 22);
    hud('India me banned', X0, 506, { size: 56, w: 600, col: C.ink, track: -1 }, M.banned + .05, out);
    hud('CCPA dark-pattern guidelines, 2023', X0, 552, { size: 26, w: 500, col: C.mute }, M.banned + .25, out);
  }
  // follow
  if (T > M.fol0) {
    hud('BUSINESS KE AISE RAAZ', X0, 332, { size: 30, w: 500, col: C.mute, track: 4 }, M.biz + .1);
    hud('@howzat.tech', X0 - 4, 440, { size: 92, w: 600, track: -2 }, M.raaz);
    const a = eo(seg(T, M.follow - .35, M.follow)), dy = 18 * (1 - eo(seg(T, M.follow - .35, M.follow + .1)));
    if (a > 0) {
      g.save(); g.globalAlpha = a; g.lineJoin = 'round'; g.lineCap = 'round';
      const bx = X0, by = 492 + dy, bs = 76;
      g.lineWidth = 7; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(bx, by, bs, bs, 16); g.stroke();
      const u = ss(seg(T, M.tick, M.tick + .22));
      if (u > 0) { const pts = [[bx + 17, by + 40], [bx + 33, by + 56], [bx + 62, by + 20]], L1 = Math.hypot(16, 16), L2 = Math.hypot(29, 36), d = u * (L1 + L2);
        g.lineWidth = 10; g.beginPath(); g.moveTo(...pts[0]);
        if (d <= L1) g.lineTo(...L2D(pts[0], pts[1], d / L1)); else { g.lineTo(...pts[1]); g.lineTo(...L2D(pts[1], pts[2], (d - L1) / L2)); }
        g.stroke(); }
      g.restore();
      text('FOLLOW', bx + bs + 26, by + 60, { size: 62, w: 600, track: 2, a });
    }
  }
}

// ---------------- captions: Bunty's Hinglish, chunk by chunk, bottom-left with the accent bar ----------------
const CAP = { fs: 62, row: 78, maxw: 870, x: 116, base: 1606 };
let CAPL = null;
const mkCaps = () => TL.lines.map((L, i) => {
  const ch = TL.chunks.filter(c => c.line === i);
  const sp = measure(' ', CAP.fs, 600), rows = [[]]; let w = 0;
  for (const c of ch) { const cw = measure(c.text, CAP.fs, 600); if (rows[rows.length - 1].length && w + sp + cw > CAP.maxw) { rows.push([]); w = 0; } rows[rows.length - 1].push({ ...c, w: cw }); w += (w ? sp : 0) + cw; }
  const next = TL.lines[i + 1];
  return { t0: L.s - .06, t1: next ? next.s - .06 : TL.dur + .9, rows, sp };
});
function drawCaps(T) {
  if (NOSUBS) return;
  if (!CAPL) CAPL = mkCaps();
  const L = CAPL.find(q => T >= q.t0 && T < q.t1); if (!L) return;
  const keep = TXT; TXT = null;
  const n = L.rows.length, top = CAP.base - (n - 1) * CAP.row - CAP.fs * .78, bot = CAP.base + CAP.fs * .2;
  const a = ss(seg(T, L.t0, L.t0 + .08));
  g.save(); g.globalAlpha = a; g.fillStyle = C.sig; g.fillRect(X0, top, 5, bot - top); g.restore();
  L.rows.forEach((r, k) => {
    let x = CAP.x; const y = CAP.base - (n - 1 - k) * CAP.row;
    for (const c of r) { if (T >= c.s - .04) text(c.text, x, y, { size: CAP.fs, w: 600, a: ss(seg(T, c.s - .04, c.s + .06)) }); x += c.w + L.sp; }
  });
  TXT = keep;
}

// ---------------- cover: the key picture and the hook title ----------------
function drawCover() {
  paper();
  const c = { x: 620, y: 473, z: .85 }; BOOST = 1;
  g.setTransform(c.z, 0, 0, c.z, W / 2 - c.x * c.z, H / 2 - c.y * c.z);
  ground(-600, 1800, ROW0 + LINE_DY, 1);
  drawPanelCover();
  const p = SIMT.at(M.bache + .35)[0];
  figure({ ...TUM, col: C.ink, fill: C.paper }, p);
  g.setTransform(1, 0, 0, 1, 0, 0);
  text('Sirf 2 minute', X0 - 6, 700, { size: 108, w: 600, track: -3 });
  text('bache... sach?', X0 - 6, 816, { size: 108, w: 600, track: -3 });
  const pw = measure('NAKLI!', 64, 600, 3) + 64;
  g.save(); g.fillStyle = C.sig; g.beginPath(); g.roundRect(X0, 852, pw, 96, 48); g.fill(); g.restore();
  text('NAKLI!', X0 + 32, 922, { size: 64, w: 600, col: C.paper, track: 3 });
}
function drawPanelCover() {
  g.save(); g.lineJoin = 'round'; g.lineWidth = LW; g.strokeStyle = C.ink; g.fillStyle = C.fill;
  g.beginPath(); g.roundRect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0, 30); g.fill(); g.stroke(); g.restore();
  text('JACKET', P.cx, 600, { size: 30, w: 500, col: C.mute, align: 'center', track: 4 });
  text('SALE −50%', P.cx, 678, { size: 58, w: 600, align: 'center', track: -1 });
  text('OFFER ENDS IN', P.cx, 765, { size: 24, w: 500, col: C.mute, align: 'center', track: 4 });
  digits('02:00', P.cx, 905, 140, C.sig);
  g.save(); g.beginPath(); g.roundRect(BTN.x0, BTN.y0, BTN.x1 - BTN.x0, BTN.y1 - BTN.y0, 24); g.fillStyle = C.paper; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); g.restore();
  text('BUY NOW', (BTN.x0 + BTN.x1) / 2, (BTN.y0 + BTN.y1) / 2 + 16, { size: 46, w: 600, align: 'center', track: 2 });
}

// ---------------- frame ----------------
function render(T) {
  T_NOW = T;
  if (COVER) { drawCover(); return; }
  paper();
  const c = camAt(T); BOOST = clamp(.58 / c.z, 1, 1.75);
  g.setTransform(c.z, 0, 0, c.z, W / 2 - c.x * c.z, H / 2 - c.y * c.z);
  drawWorld(T);
  g.setTransform(1, 0, 0, 1, 0, 0); BOOST = 1;
  drawHud(T);
  drawCaps(T);
}

// ---------------- sound events (mix.py reads them from events.json) ----------------
function events() {
  const E = [], cue = (name, t, o = {}) => E.push({ t: +t.toFixed(3), type: 'cue', name, ...o });
  for (let s = 1; s <= Math.floor(M.study); s++) cue('tick', s, { pan: .35 });
  cue('stab', M.bache); cue('breath', M.bache - .05);
  cue('reach', M.khareed - .15); cue('press', M.press);
  cue('pull', M.pull0, { d: M.pull1 - M.pull0 });
  [...CROWD].filter(c => c.row > 0 || c.five < 0).forEach(c => { if (c.appear < M.pull1 + .3) cue('pop', c.appear, { pan: clamp((c.x - 540) / 2200, -1, 1), row: c.row }); });
  cue('count', M.count0, { d: M.count1 - M.count0 });
  cue('push', M.push0, { d: M.push1 - M.push0 });
  M.clasp.forEach((t, k) => { cue('creach', t - .3, { pan: (FIVE_X[k] + 100 - 540) / 540 }); cue('clasp', t, { k, pan: (FIVE_X[k] + 100 - 540) / 540 }); });
  cue('run', M.runAt(0), { d: M.runAt(4) - M.runAt(0) });
  for (let j = 0; j < 5; j++) cue('node', M.runAt(j), { k: j, pan: (FIVE_X[j] - 540) / 540, fake: FAKE.includes(j) ? 1 : 0 });
  cue('nakli', M.nakli);
  cue('back', M.back0, { d: M.back1 - M.back0 });
  const v0 = 119 - Math.floor(M.race0); let last = v0;
  for (let t = M.race0; t <= M.race1; t += 1 / 120) { const v = timerVal(t); if (last - v >= 12 || (v === 0 && last !== 0)) { cue('race', t, { pan: .35 }); last = v; } }
  cue('zero', M.race1); cue('snap', M.snap);
  for (let s = 1; M.snap + s < M.drop; s++) cue('tick', M.snap + s, { pan: .35 });
  cue('wahi', M.wahi); cue('hush', M.yehai - .25, { d: .45 }); cue('verdict', M.urgency + .05);
  cue('drop', M.drop); cue('land', M.land); cue('banned', M.banned);
  cue('fol', M.fol0); cue('handle', M.raaz); cue('box', M.follow - .3); cue('check', M.tick); cue('wave', M.follow - .1);
  return E.sort((a, b) => a.t - b.t);
}

window.DUR = DUR;
window.EV = events();
window.M = M;
window.render = render;
window.TEXTS = t => { TXT = []; render(t); const o = TXT; TXT = null; return o.filter(o => o.x1 > 0 && o.x0 < W && o.y1 > 0 && o.y0 < H); };
Promise.all([document.fonts.load(`600 40px ${EN}`), document.fonts.load(`500 40px ${EN}`)]).then(() => { render(+(Q.get('t') || 0)); window.READY = true; });
})();
