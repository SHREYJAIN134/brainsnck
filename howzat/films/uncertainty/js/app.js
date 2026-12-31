// Page (portrait 1080×1920): every frame is Canvas 2D (wall, slates, chalk, the one wipe, light), then a WebGL2 post
// pass (camera motion blur, vignette, grade). window.render(t) depends on t only. Adapted from the Chalkboard demo's
// compositor: no sliding panel, no wet streak; one board wall; the subtitle plate carries Bunty's Hinglish chunk by chunk.
import { clamp } from '/core/lib.js';
import { bake, drawStroke } from './chalk.js';
import { installDeposit, grainTile } from './r2d.js';
import { Post } from './post.js';
import { loadSvgFont } from './hand.js';
import { bakeWall, bakeSlate, PW, BH } from './stage.js';
import { drawFront } from './props.js';

const Q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight, COVER = Q.get('cover') === '1';
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const font = await loadSvgFont('fonts/EMSReadability.svg'); font.cap = 630;
installDeposit();
const { build } = await import('./film.js');
const F = build(W, H, COVER);
for (const s of F.S) bake(s, s.o.R || 2);
window.DUR = F.DUR; window.EV = F.EV;

const WALLI = bakeWall(F.CLOCK);
const FR = bakeSlate(PW, BH, 71, true), FL = bakeSlate(PW, BH, 81, true);
const TILE = grainTile();
const post = new Post(cv, W, H);
const main = new OffscreenCanvas(W, H), mx = main.getContext('2d');
const la = new OffscreenCanvas(W, H), lx = la.getContext('2d');
const PAT = mx.createPattern(TILE, 'repeat');
const KS = W / 1080;                                       // camera scales are given for a 1080-wide frame
const view = c0 => { const s = c0.s * KS; return { ...c0, s, m: [s, 0, 0, s, W / 2 - c0.cx * s, H / 2 - c0.cy * s], toScreen: (x, y) => [W / 2 + (x - c0.cx) * s, H / 2 + (y - c0.cy) * s], W, H }; };

function wipePath(t) {
  const w = F.wipe; if (!w || t <= w.t0) return null;
  const P = w.path, n = Math.max(2, Math.round(P.length * clamp((t - w.t0) / (w.t1 - w.t0))));
  const p = new Path2D(); P.slice(0, n).forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); return p;
}

function frame(t) {
  const c = F.camAt(t), v = view(c);
  mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-over'; mx.globalAlpha = 1; mx.filter = 'none';
  mx.fillStyle = '#000'; mx.fillRect(0, 0, W, H);
  mx.setTransform(...v.m); mx.imageSmoothingQuality = 'high';
  mx.drawImage(WALLI.cv, -1500, -1500, 9400, 4900);
  mx.drawImage(FR.cv, PW - FR.m, 0, FR.cv.width, BH);
  mx.drawImage(FL.cv, -FL.m, 0, FL.cv.width, BH);
  // chalk that stays
  for (const s of F.S) if (!s.wiped && t > s.t0) drawStroke(mx, s, t);
  // chalk that the one wipe takes: on its own layer, erased by a blurred band along the wipe's path
  const hp = wipePath(t);
  if (F.wipe && (!hp || t < F.wipe.t1 + .05)) {
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H); lx.filter = 'none'; lx.globalCompositeOperation = 'source-over';
    lx.setTransform(...v.m);
    for (const s of F.S) if (s.wiped && t > s.t0) drawStroke(lx, s, t);
    if (hp) { lx.globalCompositeOperation = 'destination-out'; lx.filter = `blur(${Math.max(1, 16 * v.s)}px)`; lx.lineCap = 'round'; lx.lineJoin = 'round'; lx.lineWidth = F.wipe.w; lx.strokeStyle = '#000'; lx.stroke(hp); lx.globalCompositeOperation = 'source-over'; lx.filter = 'none'; }
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.drawImage(la, 0, 0);
  }
  if (hp) {                                                // the very thin, even haze a damp wipe leaves
    mx.save(); mx.setTransform(...v.m); mx.filter = `blur(${Math.max(1, 12 * v.s)}px)`;
    mx.strokeStyle = 'rgba(160,176,168,.026)'; mx.lineCap = 'round'; mx.lineJoin = 'round'; mx.lineWidth = F.wipe.w * .9; mx.stroke(hp); mx.restore();
  }
  mx.setTransform(...v.m);
  const sd = v.s / KS * 1920 / 1080;                       // the demo's scale measure (1920-wide frame)
  if (sd > .6) {
    mx.save(); mx.beginPath(); mx.rect(0, 0, 6400, BH); mx.clip();
    PAT.setTransform(new DOMMatrix([.25, 0, 0, .25, 0, 0])); mx.globalCompositeOperation = 'soft-light'; mx.globalAlpha = Math.min(.2, (sd - .6) * .3);
    mx.fillStyle = PAT; mx.fillRect(0, 0, 6400, BH); mx.restore();
  }
  // morning light from windows on the left: a soft falloff and a faint warm patch low on the left
  mx.save(); mx.setTransform(...v.m);
  const lg = mx.createLinearGradient(-1500, 0, 7900, 0); lg.addColorStop(0, 'rgb(255,250,240)'); lg.addColorStop(.45, 'rgb(236,236,232)'); lg.addColorStop(1, 'rgb(196,198,200)');
  mx.globalCompositeOperation = 'multiply'; mx.fillStyle = lg; mx.fillRect(-1500, -1500, 9400, 4900);
  mx.globalCompositeOperation = 'screen'; mx.filter = `blur(${Math.max(3, 40 * v.s)}px)`;
  const pane = (x, y, w, h, a) => { mx.fillStyle = `rgba(255,212,150,${a})`; mx.beginPath(); mx.moveTo(x, y); mx.lineTo(x + w, y + w * .28); mx.lineTo(x + w, y + w * .28 + h); mx.lineTo(x, y + h); mx.closePath(); mx.fill(); };
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) pane(-260 + i * 400, 1060 + j * 330 + i * 400 * .28, 360, 300, .06 - i * .016);
  mx.restore();
  // the chalk's front: a few bright grains where the writing is now
  for (const s of F.S) {
    if (t <= s.t0 || t >= s.t1) continue;
    const p = s.at(s.prog(t) * s.len); drawFront(mx, t, v, p[0], p[1], s.color, Math.min(s.w, 9), .5);
  }
  return c;
}

// ───────── subtitles: Bunty's Hinglish line on the style's quiet dark plate, chunk by chunk, one spoken line at a time
await document.fonts.load('60px SubHand');
const sc = document.getElementById('s'); sc.width = W; sc.height = H; const sx = sc.getContext('2d');
const TL = window.TL, FS = Math.round(60 * KS), ROW = Math.round(76 * KS), MAXW = 930 * KS, YC = Math.round(1556 * KS);
const LINES = TL.lines.map((L, i) => {
  const ch = TL.chunks.filter(c => c.line === i);
  sx.font = `${FS}px SubHand`;
  const sp = sx.measureText(' ').width, rows = [[]]; let w = 0;
  for (const c of ch) { const cw = sx.measureText(c.text).width; if (rows[rows.length - 1].length && w + sp + cw > MAXW) { rows.push([]); w = 0; } rows[rows.length - 1].push({ ...c, w: cw }); w += (w ? sp : 0) + cw; }
  const rw = rows.map(r => r.reduce((a, c) => a + c.w, 0) + sp * (r.length - 1));
  const next = TL.lines[i + 1];
  return { t0: L.s - .06, t1: next ? next.s - .06 : TL.dur + .5, rows, rw, sp };
});
const NOSUBS = Q.has('nosubs') || COVER;
function subtitle(t) {
  sx.clearRect(0, 0, W, H); if (NOSUBS) return;
  const L = LINES.find(q => t >= q.t0 && t < q.t1); if (!L) return;
  const pw = Math.max(...L.rw) + 64 * KS, ph = L.rows.length * ROW + 34 * KS, y0 = YC - ph / 2;
  sx.globalAlpha = .64; sx.fillStyle = '#0a0f0c'; sx.beginPath(); sx.roundRect((W - pw) / 2, y0, pw, ph, 14 * KS); sx.fill();
  sx.globalAlpha = 1; sx.font = `${FS}px SubHand`; sx.textBaseline = 'alphabetic'; sx.textAlign = 'left'; sx.fillStyle = '#f3efe4';
  L.rows.forEach((r, k) => {
    let x = (W - L.rw[k]) / 2; const y = y0 + 17 * KS + ROW * (k + 1) - ROW * .24;
    for (const c of r) { if (t >= c.s - .04) sx.fillText(c.text, x, y); x += c.w + L.sp; }
  });
}
const shotOf = t => F.camAt(t).shot;
window.render = t => {
  const c = frame(t);
  const tp = t - .5 / 30, pc = shotOf(tp) === c.shot ? F.camAt(tp) : c, k = pc.s / c.s;
  const bl = [k, 0, 0, 0, k, 0, W / 2 - k * W / 2 + pc.s * KS * (c.cx - pc.cx), H / 2 - k * H / 2 + pc.s * KS * (c.cy - pc.cy), 1];
  post.draw(main, bl, t, .3);
  subtitle(t);
};
window.TEXTS = t => {
  const v = view(F.camAt(t)), out = [];
  for (const q of F.TX) { if (t < q.t0 || t >= q.t1) continue; const [a, b] = v.toScreen(q.box[0], q.box[1]), [d, e] = v.toScreen(q.box[2], q.box[3]); out.push({ id: q.id, text: q.text, x0: a, y0: b, x1: d, y1: e }); }
  return out;
};
window.F = F;
window.render(+(Q.get('t') || 0));
window.READY = true;
