// "Delhi me UP, Mumbai me DOWN?! Entanglement" — Howzat Tech reel, Stick-figure Explainer (Lemo-Opuscar, Sketch & Board).
// One paper world under one camera (TREATMENT.md): Tum in Delhi, Dost in Mumbai, each holding one particle of a pair;
// the accent line joins the two particles. Tum measures UP, the same instant Dost's shows DOWN; always opposite. A message
// can't ride the link (each result is random); a thief who touches the link breaks it and the alarm goes off.
// The accent (#EB4A2A) means one thing only: the entangled link (and what disturbs it). window.render(t) depends on t only.
// ?cover=1 draws the cover; ?nosubs hides the captions.
(function () {
const Q = new URLSearchParams(location.search), COVER = Q.get('cover') === '1', NOSUBS = Q.has('nosubs') || COVER;
const TL = window.TL;
const CK = s => { const c = TL.chunks.find(c => c.text.startsWith(s)); if (!c) throw new Error('chunk ' + s); return c.s; };
const LS = i => TL.lines[i].s;
const DUR = +(TL.dur + 1.4).toFixed(3);

// ---------------- marks (seconds; voice starts at 0) ----------------
const M = {
  delhi: CK('Tum Delhi'), mumbai: CK('dost Mumbai'), paas: CK('dono ke paas'), jude: CK('jude'),
  naapa: CK('Tumne naapa'), usi: CK('Usi pal'), down: CK('DOWN'), ulta: CK('Hamesha'),
  ise: CK('Ise kehte'), ent: CK('entanglement'), msg: CK('Par message'), random: CK('result random'),
  lock: CK('Isse lock'), chori: CK('jo chori'), fol0: LS(6), raaz: CK('aise raaz'), follow: CK('follow'),
};
M.up = M.naapa + .62;                 // Tum's particle shows UP
M.dn = M.down + .02;                  // Dost's shows DOWN
M.cross = M.msg + .85;                // the message is crossed out
M.flick0 = M.random + .05; M.flick1 = M.random + .85;
M.chor = M.lock + .35; M.alarm = M.chori + .12;
M.tick = M.follow + .22;

// ---------------- the world ----------------
const GY = 1260, S = 500;
const TUM = { x: 250, gy: GY, S }, DOST = { x: 830, gy: GY, S }, CHOR = { x: 540, gy: GY, S: 380 };
const HOLD_T = [TUM.x + .36 * S, GY - .6 * S], HOLD_D = [DOST.x - .36 * S, GY - .6 * S];
const LIFT_T = [TUM.x + .3 * S, GY - .9 * S];
const LINK_SAG = 120;

// ---------------- the three figures (spring-driven) ----------------
const STARTLE = (p, k) => { p.la = lerp(p.la, -.9, k); p.lb = lerp(p.lb, -1.75, k); p.ra = lerp(p.ra, .9, k); p.rb = lerp(p.rb, 1.75, k); };
function holdArm(f, p, side, pt, k) {
  if (k <= 0) return;
  const j = joints(f, p), A = armTo(j.Sh, pt, f.S, side);
  if (side < 0) { p.ra = lerp(p.ra, A.a, k); p.rb = lerp(p.rb, A.b, k); } else { p.la = lerp(p.la, A.a, k); p.lb = lerp(p.lb, A.b, k); }
}
function target(i, t) {
  if (i === 0) {                                   // Tum (left): holds with his right hand (screen right)
    const p = idle(3, t);
    p.head += .1;
    const h = ss(seg(t, M.paas - .1, M.paas + .35));
    const lift = ss(seg(t, M.naapa - .05, M.naapa + .4)) * (1 - ss(seg(t, M.usi, M.usi + .5)));
    const pt = L2D(HOLD_T, LIFT_T, lift);
    holdArm(TUM, p, -1, pt, h);
    p.head -= .18 * lift; p.lean -= .03 * lift;
    const st = bell(t, M.alarm - .02, M.alarm + .6); p.lean -= .08 * st; p.hy -= .01 * st;
    const fc = ss(seg(t, M.fol0 - .2, M.fol0 + .3)); p.head -= .1 * fc;
    const T0 = M.follow - .1;
    if (t > T0 - .3) {
      const up = ss(seg(t, T0 - .25, T0 + .05)) * (1 - ss(seg(t, T0 + 1.35, T0 + 1.7)));
      const wv = Math.sin(2 * Math.PI * 1.7 * (t - T0)) * ss(seg(t, T0, T0 + .25)) * (1 - ss(seg(t, T0 + 1.05, T0 + 1.35)));
      p.la = lerp(p.la, -2.25 - .15 * wv, up); p.lb = lerp(p.lb, -.5 - .7 * wv, up);
    }
    return p;
  }
  if (i === 1) {                                   // Dost (right): holds with his left hand (screen left)
    const p = idle(9, t);
    p.head -= .1;
    const h = ss(seg(t, M.paas + .1, M.paas + .55));
    holdArm(DOST, p, 1, HOLD_D, h);
    const fl = ss(seg(t, M.dn - .02, M.dn + .1)) * (1 - ss(seg(t, M.ulta + .2, M.ulta + .6)));
    p.lean += .09 * fl; p.hy -= .012 * fl; p.ra = lerp(p.ra, .95, fl); p.rb = lerp(p.rb, 1.6, fl);
    const st = bell(t, M.alarm - .02, M.alarm + .6); p.lean += .08 * st; p.hy -= .01 * st;
    return p;
  }
  const p = idle(17, t);                           // the thief: reaches up to the link
  const r = ss(seg(t, M.chor + .2, M.chori - .1));
  holdArm(CHOR, p, -1, [CHOR.x + 40, GY - .62 * S - 20], r);
  p.lean += .06 * r; p.head += .12 * r;
  const jolt = bell(t, M.alarm - .02, M.alarm + .5); p.lean -= .16 * jolt; p.hy -= .02 * jolt; STARTLE(p, .7 * jolt);
  return p;
}
const SIM = simulate(3, target, -1.5, DUR + .2);
const appear = [M.delhi, M.mumbai, M.chor];

// ---------------- particles and the link ----------------
function handPos(f, p, side) { const j = joints(f, p); return side < 0 ? j.aR[1] : j.aL[1]; }
function arrowIn(cx, cy, r, dir, col, a = 1) {          // dir +1 = UP, -1 = DOWN
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  const L = r * .62; g.beginPath(); g.moveTo(cx, cy + dir * L); g.lineTo(cx, cy - dir * L);
  g.moveTo(cx - L * .55, cy - dir * L * .35); g.lineTo(cx, cy - dir * L); g.lineTo(cx + L * .55, cy - dir * L * .35); g.stroke(); g.restore();
}
function qmark(cx, cy, a) { if (a > 0) text('?', cx, cy + 16, { size: 46, w: 600, align: 'center', col: C.mute, a }); }
const RAND = [1, -1, 1, 1, -1, 1, -1, -1];             // the flicker: random, but always opposite; settles on DOWN for Tum
function results(T) {
  // returns [tumDir, dostDir, alpha]; 0 = unknown
  if (T < M.up) return [0, 0];
  if (T < M.flick0) return [1, T >= M.dn ? -1 : 0];
  if (T < M.flick1) { const k = Math.floor((T - M.flick0) / (M.flick1 - M.flick0) * RAND.length); const d = RAND[Math.min(k, RAND.length - 1)]; return [d, -d]; }
  return [-1, 1];
}
function particle(cx, cy, dir, pop, shake = 0) {
  if (pop <= .01) return;
  const r = 34 * pop;
  g.save(); g.translate(cx + shake, cy);
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = C.fill; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  g.restore();
  if (dir === 0) qmark(cx + shake, cy, pop); else arrowIn(cx + shake, cy, r, dir, C.ink, pop);
}
function linkPts(A, B, sag, n = 40) { const o = []; for (let i = 0; i <= n; i++) { const u = i / n; o.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u) + sag * Math.sin(Math.PI * u)]); } return o; }
function drawLink(A, B, T) {
  const u = eio(seg(T, M.jude - .05, M.jude + .55)); if (u <= 0) return;
  const pts = linkPts(A, B, LINK_SAG), n = Math.max(2, Math.round(u * (pts.length - 1)));
  const broken = ss(seg(T, M.alarm - .05, M.alarm + .15)), pulse = bell(T, M.ent - .05, M.ent + .5) + bell(T, M.dn - .02, M.dn + .35);
  g.save(); g.strokeStyle = C.sig; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 7 + 5 * pulse;
  g.setLineDash([22, 16]); g.lineDashOffset = -T * 60;
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    let [x, y] = pts[i];
    if (broken > 0) { const m = Math.abs(i - pts.length / 2); if (m < 7) { y += broken * (i % 2 ? -22 : 22) * (1 - m / 7); } }
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke(); g.restore();
}
function envelope(x, y, sc, a) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(sc, sc); g.lineWidth = 6; g.strokeStyle = C.ink; g.fillStyle = C.paper; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-44, -30, 88, 60, 8); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-40, -26); g.lineTo(0, 6); g.lineTo(40, -26); g.stroke(); g.restore();
}
function cross(x, y, s, u) {
  if (u <= 0) return;
  g.save(); g.strokeStyle = C.ink; g.lineWidth = 10; g.lineCap = 'round';
  const a = Math.min(1, u * 2), b = clamp(u * 2 - 1);
  g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x - s + 2 * s * a, y - s + 2 * s * a); g.stroke();
  if (b > 0) { g.beginPath(); g.moveTo(x + s, y - s); g.lineTo(x + s - 2 * s * b, y - s + 2 * s * b); g.stroke(); }
  g.restore();
}
function alarm(x, y, T) {
  const pop = popS(T - M.alarm, 18, .4); if (pop <= .01) return;
  g.save(); g.translate(x, y); g.scale(pop, pop);
  g.beginPath(); g.moveTo(0, -62); g.lineTo(58, 40); g.lineTo(-58, 40); g.closePath(); g.fillStyle = C.sig; g.fill();
  g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = C.sig; g.stroke(); g.restore();
  text('!', x, y + 30 * pop, { size: 78 * pop, w: 700, align: 'center', col: C.paper });
}
function ground(x0, x1, y) { g.save(); g.lineCap = 'round'; g.strokeStyle = C.tint; g.lineWidth = LW; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.restore(); }

function drawWorld(T) {
  const P = SIM.at(T);
  ground(-600, 1700, GY + 44);
  // city labels under each figure and the distance between them
  text('DELHI', TUM.x, GY + 120, { size: 40, w: 600, align: 'center', track: 4, a: eo(seg(T, M.delhi + .1, M.delhi + .5)) });
  text('MUMBAI', DOST.x, GY + 120, { size: 40, w: 600, align: 'center', track: 4, a: eo(seg(T, M.mumbai + .1, M.mumbai + .5)) });
  const da = eo(seg(T, M.mumbai + .5, M.mumbai + .9)) * (1 - ss(seg(T, M.naapa - .2, M.naapa + .2)) * (1 - ss(seg(T, M.ulta + .4, M.ulta + .9))));
  if (da > 0) { g.save(); g.globalAlpha = da; g.strokeStyle = C.mute; g.lineWidth = 4; g.setLineDash([10, 10]); g.beginPath(); g.moveTo(TUM.x + 110, GY + 108); g.lineTo(DOST.x - 140, GY + 108); g.stroke(); g.restore();
    text('~1,150 km', 540, GY + 170, { size: 32, w: 500, align: 'center', col: C.mute, a: da }); }
  // figures
  const figs = [TUM, DOST, CHOR];
  const HJ = [];
  figs.forEach((f, i) => {
    const sc = popS(T - appear[i]); if (sc <= .01) { HJ.push(null); return; }
    const al = i === 2 ? 1 - ss(seg(T, M.fol0 + .2, M.fol0 + .7)) : 1;
    g.save(); g.globalAlpha = al;
    figure({ x: f.x, gy: f.gy, S: f.S * sc, col: C.ink, fill: C.paper, lwk: clamp(sc * 1.6) }, P[i]);
    g.restore();
    HJ.push(i === 2 ? null : handPos({ ...f, S: f.S * sc }, P[i], i === 0 ? -1 : 1));
  });
  // the link between the two particles (behind them), then the particles
  const pT = popS(T - (M.paas + .2), 18, .5), pD = popS(T - (M.paas + .4), 18, .5);
  if (HJ[0] && HJ[1]) drawLink([HJ[0][0] + 20, HJ[0][1] - 26], [HJ[1][0] - 20, HJ[1][1] - 26], T);
  const [dT, dD] = results(T);
  const shake = T > M.flick0 && T < M.flick1 ? 3 * Math.sin(T * 90) : 0;
  if (HJ[0]) particle(HJ[0][0] + 20, HJ[0][1] - 26, dT, pT * (1 + .25 * bell(T, M.up - .05, M.up + .3)), shake);
  if (HJ[1]) particle(HJ[1][0] - 20, HJ[1][1] - 26, dD, pD * (1 + .25 * bell(T, M.dn - .05, M.dn + .3)), -shake);
  // the message tries to ride the link, stops halfway, crossed out
  if (T > M.msg && T < M.lock && HJ[0] && HJ[1]) {
    const A = [HJ[0][0] + 20, HJ[0][1] - 26], B = [HJ[1][0] - 20, HJ[1][1] - 26], u = .1 + .38 * eio(seg(T, M.msg + .05, M.cross - .05));
    const x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u) + LINK_SAG * Math.sin(Math.PI * u) - 60;
    const a = 1 - ss(seg(T, M.random - .2, M.random + .2));
    envelope(x, y, .9, a); if (a > 0) { g.save(); g.globalAlpha = a; cross(x, y, 50, seg(T, M.cross, M.cross + .25)); g.restore(); }
  }
  // the thief breaks the link: the alarm
  if (T > M.alarm - .1) { const al = 1 - ss(seg(T, M.fol0 + .2, M.fol0 + .7)); g.save(); g.globalAlpha = al; alarm(540, GY - .62 * S - 150 + LINK_SAG * .0, T); g.restore(); }
}

// ---------------- camera ----------------
const K = {
  tum: { x: 330, y: 1010, z: 1.3 }, both: { x: 540, y: 1000, z: 1.0 }, tumM: { x: 380, y: 960, z: 1.25 }, dost: { x: 700, y: 960, z: 1.25 },
  both2: { x: 540, y: 1010, z: 1.0 }, wide: { x: 540, y: 1020, z: .95 }, follow: { x: 540, y: 1030, z: .92 },
};
function camLerp(a, b, u) { return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerpZ(a.z, b.z, u) }; }
function camAt(T) {
  if (T < M.mumbai) return K.tum;
  if (T < M.naapa - .1) return camLerp(K.tum, K.both, eio(seg(T, M.mumbai, M.mumbai + 1.1)));
  if (T < M.usi - .1) return camLerp(K.both, K.tumM, eio(seg(T, M.naapa - .1, M.naapa + .6)));
  if (T < M.ulta) return camLerp(K.tumM, K.dost, eio(seg(T, M.usi - .1, M.usi + .55)));
  if (T < M.lock) return camLerp(K.dost, K.both2, eio(seg(T, M.ulta, M.ulta + .8)));
  if (T < M.fol0) return camLerp(K.both2, K.wide, eio(seg(T, M.lock, M.lock + .8)));
  return camLerp(K.wide, K.follow, eio(seg(T, M.fol0, M.fol0 + 1.2)));
}

// ---------------- screen type: left on a 90 px margin, slides up, leaves by fading ----------------
const X0 = 90;
function drawHud(T) {
  if (T > M.naapa && T < M.ise) {
    const out = M.ise - .15;
    hud('TUMNE NAAPA', X0, 332, { size: 30, w: 500, col: C.mute, track: 4 }, M.naapa + .05, out);
    hud('UP', X0 - 6, 470, { size: 150, w: 600, track: -3 }, M.up, out, 22);
    if (T > M.usi) { const w = Math.max(measure('UP', 150, 600, -3), measure('TUMNE NAAPA', 30, 500, 4)) + 70; hud('DOST KA', X0 + w, 332, { size: 30, w: 500, col: C.mute, track: 4 }, M.usi + .05, out); hud('DOWN', X0 + w - 6, 470, { size: 150, w: 600, track: -3 }, M.dn, out, 22); }
    hud('HAMESHA ULTA', X0, 548, { size: 56, w: 600, col: C.sig, track: 1 }, M.ulta + .05, out);
  }
  if (T > M.ise && T < M.msg) {
    const out = M.msg - .1;
    hud('ISE KEHTE HAIN', X0, 332, { size: 30, w: 500, col: C.mute, track: 4 }, M.ise + .05, out);
    hud('ENTANGLEMENT', X0 - 4, 448, { size: 98, w: 600, track: -2 }, M.ent + .05, out, 22);
    hud('jodi ek hi quantum state share karti hai', X0, 506, { size: 30, w: 500, col: C.mute }, M.ent + .3, out);
  }
  if (T > M.msg && T < M.lock) {
    const out = M.lock - .1;
    hud('PAR', X0, 332, { size: 30, w: 500, col: C.mute, track: 4 }, M.msg + .05, out);
    hud('MESSAGE NAHI JAATA', X0 - 4, 420, { size: 70, w: 600, track: -1 }, M.msg + .1, out, 22);
    hud('har result random: UP ya DOWN, 50-50', X0, 486, { size: 36, w: 600 }, M.random + .05, out);
  }
  if (T > M.lock && T < M.fol0 + .3) {
    const out = M.fol0 - .05;
    hud('ISSE BANTA HAI', X0, 332, { size: 30, w: 500, col: C.mute, track: 4 }, M.lock + .05, out);
    hud('QUANTUM LOCK', X0 - 4, 440, { size: 98, w: 600, track: -2 }, M.lock + .3, out, 22);
    hud('chori = turant pakdi', X0, 512, { size: 56, w: 600, col: C.sig, track: -1 }, M.chori + .1, out);
    hud('DRDO + IIT Delhi, June 2025: 1 km+, free space', X0, 558, { size: 26, w: 500, col: C.mute }, M.chori + .3, out);
  }
  if (T > M.fol0) {
    hud('QUANTUM KE AISE RAAZ', X0, 332, { size: 30, w: 500, col: C.mute, track: 4 }, M.fol0 + .1);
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
  const c = { x: 540, y: 620, z: .95 }; BOOST = 1;
  g.setTransform(c.z, 0, 0, c.z, W / 2 - c.x * c.z, H / 2 - c.y * c.z);
  // the state just after DOWN: both particles shown, the link drawn
  const T = M.ulta + .3; T_NOW = T;
  const P = SIM.at(T);
  ground(-600, 1700, GY + 44);
  figure({ ...TUM, col: C.ink, fill: C.paper }, P[0]); figure({ ...DOST, col: C.ink, fill: C.paper }, P[1]);
  const A = handPos(TUM, P[0], -1), B = handPos(DOST, P[1], 1);
  drawLink([A[0] + 20, A[1] - 26], [B[0] - 20, B[1] - 26], T);
  particle(A[0] + 20, A[1] - 26, 1, 1.15); particle(B[0] - 20, B[1] - 26, -1, 1.15);
  text('DELHI', TUM.x, GY + 120, { size: 40, w: 600, align: 'center', track: 4 });
  text('MUMBAI', DOST.x, GY + 120, { size: 40, w: 600, align: 'center', track: 4 });
  g.setTransform(1, 0, 0, 1, 0, 0);
  text('Delhi me UP,', X0 - 6, 650, { size: 108, w: 600, track: -3 });
  text('Mumbai me DOWN?!', X0 - 6, 766, { size: 98, w: 600, track: -3 });
  const pw = measure('ENTANGLED!', 64, 600, 3) + 64;
  g.save(); g.fillStyle = C.sig; g.beginPath(); g.roundRect(X0, 812, pw, 96, 48); g.fill(); g.restore();
  text('ENTANGLED!', X0 + 32, 882, { size: 64, w: 600, col: C.paper, track: 3 });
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
  cue('pop', M.delhi, { pan: -.5 }); cue('pop', M.mumbai, { pan: .55 }); cue('pdist', M.mumbai + .5);
  cue('hold', M.paas + .2, { pan: -.3 }); cue('hold', M.paas + .4, { pan: .3 });
  cue('link', M.jude - .05, { d: .6 });
  cue('lift', M.naapa - .05, { pan: -.3 }); cue('up', M.up, { pan: -.3 });
  cue('pan', M.usi - .1, { d: .65 }); cue('down', M.dn, { pan: .3 }); cue('ulta', M.ulta + .05);
  cue('title', M.ent + .05);
  cue('msg', M.msg + .05, { d: M.cross - M.msg - .1 }); cue('cross', M.cross);
  const n = 8; for (let k = 0; k < n; k++) cue('flick', M.flick0 + k * (M.flick1 - M.flick0) / n, { k });
  cue('settle', M.flick1);
  cue('chor', M.chor); cue('reach', M.chor + .2, { d: M.chori - M.chor - .3 }); cue('alarm', M.alarm);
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
