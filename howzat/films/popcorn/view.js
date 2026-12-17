// Camera, paper, captions, cover and the page contract (render, READY, EV, TEXTS).
const QS = new URLSearchParams(location.search), COVER = QS.get('cover') === '1', CLEAN = QS.get('clean') === '1';
const FULL = CUE.end;
let GLYPHS = null, VOC = null;

// ---------- camera: keys [t, x, y, zoom, ease] name the point shown at the middle of the free area (screen y 860) ----------
const FY = 860;
const CAM = [
  [0.0, 428, 462, 1.6], [0.8, 486, 470, 1.32], [1.7, 540, 476, 1.06], [3.0, 540, 478, 1.09],   // ride the top edge, ease back to the ticket
  [3.42, 345, 1215, 1.62, 'whip'], [3.72, 350, 1215, 1.6], [4.12, 548, 1213, 1.14], [4.5, 548, 1213, 1.16],   // whip down to the tub, open up for the tag
  [5.0, 540, 676, 1.04, 'whip'], [6.4, 540, 686, 1.06], [7.3, 540, 692, 1.08],                              // back up: the cut, then the film's half
  [7.9, 545, 1060, 1.07], [10.15, 545, 1058, 1.1],                                                        // down: popcorn and theatre
  [10.95, 340, 1335, 1.75], [12.5, 340, 1330, 1.84], [13.15, 566, 1330, 1.1], [14.1, 566, 1330, 1.12],    // into the stripes, then out to ₹75
  [15.0, 540, 982, 0.905], [17.3, 540, 984, 0.915],                                                         // the two roles
  [18.1, 540, 1062, 0.79], [FULL, 540, 1062, 0.79]];                                                      // the whole page
function cam(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = clamp((t - a[0]) / (b[0] - a[0]));
  u = b[4] === 'whip' ? (u < 0.5 ? 16 * u ** 5 : 1 - Math.pow(-2 * u + 2, 5) / 2) : b[4] === 'lin' ? u : (u * u * (3 - 2 * u));
  const z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u) + (H / 2 - FY) / z, z };
}
const toScreen = (c, x, y) => [(x - c.x) * c.z + W / 2, (y - c.y) * c.z + H / 2];

// ---------- paper: warm white, faint grain, dot grid in page units ----------
let GRAIN = null; const GX0 = -300, GY0 = -300, GS = 1.2;
function makeGrain() {
  GRAIN = document.createElement('canvas'); GRAIN.width = Math.round(1700 * GS); GRAIN.height = Math.round(2900 * GS);
  const g = GRAIN.getContext('2d'); SEED = 17;
  for (let i = 0; i < 70000; i++) { g.fillStyle = `rgba(90,80,60,${rr(0.015, 0.05)})`; g.fillRect(rr(0, GRAIN.width), rr(0, GRAIN.height), rr(0.8, 2.6), rr(0.8, 2.6)); }
}
function paper(c) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(c.z, 0, 0, c.z, W / 2 - c.x * c.z, H / 2 - c.y * c.z);
  ctx.drawImage(GRAIN, GX0, GY0, GRAIN.width / GS, GRAIN.height / GS);
  const x0 = c.x - W / 2 / c.z, x1 = c.x + W / 2 / c.z, y0 = c.y - H / 2 / c.z, y1 = c.y + H / 2 / c.z, st = 40;
  ctx.fillStyle = DOT;
  for (let y = Math.floor((y0 - 20) / st) * st + 20; y < y1 + st; y += st) for (let x = Math.floor((x0 - 20) / st) * st + 20; x < x1 + st; x += st) { ctx.beginPath(); ctx.arc(x, y, 2.1, 0, TAU); ctx.fill(); }
}

// ---------- captions: a paper slip with a strip of grey tape; words arrive chunk by chunk, one spoken line at a time ----------
const CF = 60, CLH = 76, CMAX = 930, CY = 1556, LAY = {};
function capLayout(i) {
  if (LAY[i]) return LAY[i];
  const chunks = VOC.chunks.filter(c => c.line === i), words = [];
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `${CF}px KB`;
  chunks.forEach((c, ci) => c.text.split(' ').forEach(w => words.push({ w, ci, c, hi: c.col === 'y' && c.kw && w.replace(/[.,!?]/g, '').toLowerCase() === c.kw.toLowerCase(), wd: ctx.measureText(w).width })));
  ctx.restore();
  const sp = CF * 0.27, wid = r => r.reduce((a, o) => a + o.wd + sp, -sp);
  let rows = [words];
  if (wid(words) > 760) {      // two rows, broken between spoken chunks where the rows come out most even
    let best = null;
    for (let k = 1; k < chunks.length; k++) { const r = [words.filter(o => o.ci < k), words.filter(o => o.ci >= k)], m = Math.max(...r.map(wid)); if (!best || m < best.m) best = { m, r }; }
    rows = best.r;
  }
  rows.forEach(r => { let x = -wid(r) / 2; r.forEach(o => { o.x = x; x += o.wd + sp; }); });
  return LAY[i] = { rows, w: Math.max(...rows.map(wid)) };
}
function captions(t) {
  const L = VOC.lines; let i = -1;
  for (let k = 0; k < L.length; k++) if (t >= L[k].s - 0.06) i = k;
  if (i < 0) return;
  const s = L[i].s - 0.06, e = i + 1 < L.length ? L[i + 1].s - 0.06 : FULL + 1, A = capLayout(i);
  const a = clamp(Math.min((t - s) / 0.16, (e - t) / 0.1)), rise = (1 - eo((t - s) / 0.3)) * 6;
  const cw = A.w + 84, ch = A.rows.length * CLH + 40, x0 = W / 2 - cw / 2, y0 = CY - ch / 2 + rise;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(70,70,84,0.16)'; ctx.fill(pathOf(rrect(x0 + 8, y0 + 10, cw, ch, 14)));
  ctx.fillStyle = '#fffefb'; ctx.fill(pathOf(rrect(x0, y0, cw, ch, 14)));
  ctx.strokeStyle = 'rgba(30,30,34,0.20)'; ctx.lineWidth = 2; ctx.stroke(pathOf(rrect(x0, y0, cw, ch, 14)));
  ctx.save(); ctx.translate(x0 + 46, y0 + 2); ctx.rotate(-0.16); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(PL.shd, 0.28); ctx.fillRect(-56, -17, 112, 34); ctx.restore();
  ctx.font = `${CF}px KB`; ctx.textBaseline = 'alphabetic';
  A.rows.forEach((r, ri) => r.forEach(o => {
    const al = clamp((t - o.c.s + 0.04) / 0.12) * a; if (al <= 0) return;
    const x = W / 2 + o.x, y = y0 + 20 + CLH * (ri + 0.76);
    ctx.globalAlpha = al;
    if (o.hi) { ctx.globalCompositeOperation = 'multiply'; ctx.strokeStyle = YEL; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 8, y - 14); ctx.lineTo(x + o.wd - 10, y - 17); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    ctx.fillStyle = INK; ctx.fillText(o.w, x, y);
  }));
  ctx.restore();
}

// ---------- cover (Instagram frame 0): the ticket, the hook and the tub ----------
function drawGroup(g, t, x, y, k, r = 0) {       // a finished part of the page placed on the cover; (x, y) = where the page origin of the part goes
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(r); ctx.scale(k, k);
  for (const e of EL) if (e.g === g && t >= e.t0) { SEED = e.seed; e.draw(clamp((t - e.t0) / e.d)); }
  ctx.restore();
}
function drawCover() {
  BOIL = 0; paper({ x: 540, y: 960, z: 1 });
  drawGroup('ticket', 4.5, 188, 60, 0.66, -0.035);
  drawGroup('tub', 11, 34, 306, 0.95); drawGroup('tag', 11, 34, 306, 0.95);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  SEED = 5; const put = (s, x, y, size, o = {}) => textDraw(textLayout(s, x, y, size, { f: 'KB', align: 'center', jit: 0.6, ...o }), 1);
  put('Ticket 300 ki...', 540, 742, 126);
  SEED = 77; mstrokeDraw(bez([118, 868], [380, 850], [720, 876], [968, 856]), { w: 104, col: YEL, amp: 3 }, 1);
  SEED = 8; put('popcorn 400 ka?!', 540, 900, 124);
  SEED = 21; const p = rrect(624, 1018, 366, 150, 34); ctx.fillStyle = PAPER; markerDraw([shift(p, 13, 14), p], { col: GRY2, w: 18 }, 1); ctx.fill(pathOf(p)); markerDraw([p], { col: INKM(0.93), w: 30, op: 'source-over' }, 1); inkDraw(p, { closed: true, w: 3.4, amp: 1.6 }, 1);
  SEED = 4; textDraw(textLayout('KYUN?!', 805, 1124, 96, { f: 'KB', align: 'center', jit: 0.6, col: '#ffd83d' }), 1);
}

// ---------- render ----------
window.DUR = FULL;
window.CAMAT = cam;
window.render = t => {
  if (COVER) return drawCover();
  BOIL = Math.floor(Math.round(t * FPS) / 3) % 3;
  const c = cam(t); paper(c);
  for (const e of EL) { if (t < e.t0) continue; SEED = e.seed; e.draw(clamp((t - e.t0) / e.d)); }
  if (!CLEAN) captions(t);
};
window.TEXTS = t => {
  const c = cam(t), out = [];
  PAGE_TEXTS.forEach(({ T, t0 }, i) => { if (t < t0 || T.rot) return; const x0 = T.x + T.chars[0].ox, [a, b] = toScreen(c, x0, T.y - T.size * 0.85), [d, e] = toScreen(c, x0 + T.tot, T.y + T.size * 0.3); out.push({ id: 'p' + i, text: T.s, x0: a, y0: b, x1: d, y1: e }); });
  return out;
};
async function boot() {
  GLY = await (await fetch('glyphs.json')).json(); VOC = await (await fetch('timings.json')).json();
  await Promise.all(['KB', 'PH'].map(f => document.fonts.load(`40px ${f}`, 'Ag')));
  makeGrain(); buildPage();
  window.EV = EL.filter(e => e.kind !== 'fill' && e.t0 + e.d > 0).map(e => { const t = Math.max(0, e.t0), c = cam(t + e.d / 2), x = toScreen(c, e.wx, 0)[0]; return { t: +t.toFixed(4), type: e.kind, d: +e.d.toFixed(4), pan: +clamp(x / W * 2 - 1, -1, 1).toFixed(3) }; });
  for (const [k, v] of Object.entries(CUE)) window.EV.push({ t: v, type: 'cue', name: k });
  window.CUE = CUE; window.render(0); window.READY = true;
}
boot();
