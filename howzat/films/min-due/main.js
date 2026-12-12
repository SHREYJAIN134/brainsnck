import { buildPath, headAt, posAt } from './geom.js';
import { SEGS, BAGPOS, END, MTOP, PILL } from './drawing.js';
import { prepare, drawLine, drawBlots } from './ink.js';
import { makePaper, drawPaper, vignette, makeTooth, drawTooth } from './paper.js';
import { DUR, VO, T, LABELS, HANDLE } from './story.js';
import { subtitles, label } from './subs.js';
import { camAt, worldToScreen, BASE } from './cam.js';
import { CAM } from './shots.js';
import { penShadow } from './hands.js';
import { clamp } from '/core/lib.js';

const q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
cv.width = innerWidth; cv.height = innerHeight;
const W = cv.width, H = cv.height;
await document.fonts.load('700 40px Caveat'); await document.fonts.load('600 40px Caveat'); await document.fonts.load('80px Sacramento');

const P = prepare(buildPath(SEGS));
const paper = makePaper(), tooth = makeTooth();
window.PATH = P;
const NOSUB = q.has('nosub') || q.has('clean');
const Tend = P.T[P.N - 1];

// label anchors that depend on the drawing
const x0 = 132;
const AT = {
  bag: [BAGPOS[0] + 32, BAGPOS[1] + 10],
  paid: [(x0 + END[0]) / 2 + 10, END[1] + 62],
  measure: [MTOP[0] - 70, -548],
  pill: [PILL.x0 + 46, (PILL.y0 + PILL.y1) / 2 + 16],
};
const LBL = LABELS.map(L => L.at ? { ...L, x: AT[L.at][0], y: AT[L.at][1] } : L);

function camFor(t) {
  let cam = camAt(P, CAM, t, W, H);
  const fixed = (x, y, z) => ({ cx: x, cy: y, k: BASE * z, r: 0, z });
  if (q.get('cam')) cam = fixed(...q.get('cam').split(',').map(Number));
  return cam;
}

// cover: the whole picture low in the frame, the hook written large above it (frame 0 of the reel and the hosted .jpg)
function cover() {
  const cam = { cx: 228, cy: -612, k: 1.0, r: 0, z: 1.0 };
  const M = worldToScreen(cam, W, H);
  drawPaper(ctx, paper, cam, W, H);
  const mi = P.segs.findIndex(s => s.id === 'measure');
  drawLine(ctx, P, P.range[mi][1], M, cam.k); drawBlots(ctx, P, 999, M, cam.k);
  vignette(ctx, W, H, .1);
  for (const L of LBL) if (['₹50,000', 'sirf ₹10,000 kam!'].includes(L.text)) label(ctx, cam, W, H, { ...L, size: L.size * 1.2 }, 99);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const line = (txt, y, size, col) => { ctx.font = `700 ${size}px Caveat`; ctx.save(); ctx.strokeStyle = 'rgba(244,239,228,.95)'; ctx.lineWidth = size * .3; ctx.lineJoin = 'round'; ctx.filter = 'blur(5px)'; ctx.strokeText(txt, W / 2, y); ctx.restore(); ctx.fillStyle = col; ctx.fillText(txt, W / 2, y); };
  line('Bill 50 HAZAAR...', 650, 108, 'rgba(29,26,23,.92)');
  line('"bas 2,500 bhar do"?', 770, 100, 'rgba(29,26,23,.92)');
  line('TRAP!', 1290, 160, 'rgb(179,51,43)');
  ctx.restore();
}

function render(t) {
  if (q.has('cover')) return cover();
  const cam = camFor(t);
  const M = worldToScreen(cam, W, H);
  drawPaper(ctx, paper, cam, W, H);
  const head = q.has('all') ? P.N - 1 : headAt(P, t);
  drawLine(ctx, P, head, M, cam.k);
  drawBlots(ctx, P, q.has('all') ? 999 : t, M, cam.k);
  drawTooth(ctx, tooth, cam, W, H);
  vignette(ctx, W, H, .1);
  const tl = q.has('all') ? 99 : t;
  for (const L of LBL) label(ctx, cam, W, H, L, tl);
  label(ctx, cam, W, H, { text: HANDLE.text, x: 280, y: 236, size: 66, t0: HANDLE.t0, align: 'center' }, tl, { font: '66px Sacramento', wd: 1.3, alpha: .9 });
  if (!q.has('nopen') && !q.has('all')) {
    const tip = M(...posAt(P, head)), k = cam.k;
    const lift = clamp((t - Tend - 0.15) / 0.9);
    penShadow(ctx, tip, [0.56, 0.83], Math.min(k, 1.15), { lift, alpha: 0.55 * (1 - clamp((t - Tend - 0.2) / 0.5)) });
  }
  if (!NOSUB) subtitles(ctx, VO, t, W, H);
}

// events for the mix: pen-speed track, corners, blots, the tick
function events() {
  const ev = [], track = [];
  for (let t = 0; t <= DUR; t += 0.005) {
    const h = headAt(P, t), i = Math.floor(h), cam = camAt(P, CAM, t, W, H), M = worldToScreen(cam, W, H);
    const p = M(...posAt(P, h));
    const moving = t >= P.T[0] && t <= Tend;
    track.push([+t.toFixed(3), moving ? Math.round(P.V[i]) : 0, +(p[0] / W).toFixed(3)]);
  }
  ev.push({ t: 0, type: 'track', data: track });
  const corners = [];
  for (let i = 8; i < P.N - 8; i++) {
    if (P.TURN[i] < 0.5 || P.T[i] < 0) continue;
    let isMin = true; for (let j = -6; j <= 6; j++) if (P.V[i + j] < P.V[i]) { isMin = false; break; }
    if (isMin && (!corners.length || P.T[i] - corners.at(-1).t > 0.12)) corners.push({ t: +P.T[i].toFixed(3), seg: P.segs[P.SEG[i]].id, turn: +P.TURN[i].toFixed(2) });
  }
  ev.push({ t: 0, type: 'corners', data: corners });
  P.blots.forEach(b => ev.push({ t: b.t0, type: 'blot', dur: b.dur }));
  P.segs.forEach(s => ev.push({ t: s.t[0], type: 'seg', id: s.id, t1: s.t[1] }));
  ev.push({ t: T.tick, type: 'tick' });
  ev.push({ t: Tend, type: 'penup' });
  return ev;
}

window.DUR = DUR;
window.EV = events();
window.SUBS = VO.map(v => ({ t0: v.t0, t1: v.t1, text: v.text }));
window.render = render;
window.READY = true;
