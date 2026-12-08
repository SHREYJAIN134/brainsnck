window.BG = '#5a4e8c';
// "Boli 27 crore... jeb me kitna?" — 1080x1920, synced to window.TL (helpers from maps.js + the IPL max-fee reel)
const W = 1080, H = 1920;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
window.cv = cv;

const C = {
  bg1: '#070f22', bg2: '#0b1a3a',
  grid: 'rgba(100,145,255,0.07)', grid2: 'rgba(100,145,255,0.14)',
  box: 'rgba(16,33,76,0.96)', boxLine: '#4a74c9',
  text: '#eef2fc', mute: '#8fa3cb', dim: '#5d7099',
  yel: '#ffc940', grn: '#36e08b', red: '#ff4d5e', org: '#ffa53b', cyan: '#63d9ff', blue: '#4c8dff',
  screen: '#0a1430', road: '#1c3160', roadEdge: '#2b4880', block: '#0e2049', blockLine: '#183062'
};
const MONO = '"JetBrains Mono", monospace';
const SANS = 'Poppins, sans-serif';

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const P = (t, a, b) => clamp((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - x, 3);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const L = (a, b, x) => a + (b - a) * x;
const win = (t, a, b, fi = .25, fo = .25) => Math.min(P(t, a, a + fi), 1 - P(t, b - fo, b));
const hash = (i, j) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };
const LS = i => TL.lines[i].s, LE = i => TL.lines[i].e;
const CK = p => { const c = TL.chunks.find(c => c.text.startsWith(p)); if (!c) throw new Error('chunk ' + p); return c.s; };
const END = TL.dur + 0.9;           // end card start
const TOTAL = END + 1.6;
window.TOTAL = TOTAL;

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function txt(s, x, y, font, color, align = 'center', base = 'middle') {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base; ctx.fillText(s, x, y);
}
function line(pts, color, width, dash) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]);
}
function polyPart(pts, f) {   // first fraction f of a polyline
  const seg = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  let rem = tot * f; const out = [pts[0]];
  for (let i = 1; i < pts.length && rem > 0; i++) {
    const k = Math.min(1, rem / seg[i - 1]);
    out.push([L(pts[i - 1][0], pts[i][0], k), L(pts[i - 1][1], pts[i][1], k)]); rem -= seg[i - 1];
  }
  return out;
}
function chip(x, y, label, col, f, opts = {}) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); const s = back(f); ctx.scale(s, s); ctx.globalAlpha *= Math.min(1, f * 3);
  ctx.font = `700 ${opts.size || 28}px ${MONO}`; const w = ctx.measureText(label).width + (opts.pad || 48);
  const h = opts.h || 60;
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = opts.fill || 'rgba(10,20,48,0.96)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke();
  txt(label, 0, 1, `700 ${opts.size || 28}px ${MONO}`, opts.tc || col);
  ctx.restore();
}
function warnIcon(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(28, 22); ctx.lineTo(-28, 22); ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
  ctx.fillStyle = '#1a0a10'; ctx.fillRect(-3, -10, 6, 18); ctx.fillRect(-3, 12, 6, 6);
  ctx.restore();
}
function pin(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-30, -34, -26, -72, 0, -72); ctx.bezierCurveTo(26, -72, 30, -34, 0, 0);
  ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -46, 10, 0, 7); ctx.fillStyle = '#0a1430'; ctx.fill();
  ctx.restore();
}

// ---------- background, header ----------
function background(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.bg1); g.addColorStop(1, C.bg2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const s = 54, off = (t * 12) % (s * 4);
  for (let i = 0; i * s < W + s; i++) {
    const major = i % 4 === 0; const x = i * s + .5;
    ctx.strokeStyle = major ? C.grid2 : C.grid; ctx.lineWidth = major ? 1.5 : 1;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let j = -4; j * s < H + s * 4; j++) {
    const major = ((j % 4) + 4) % 4 === 0; const y = j * s + off + .5;
    ctx.strokeStyle = major ? C.grid2 : C.grid; ctx.lineWidth = major ? 1.5 : 1;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
}
function vignette() {
  const g = ctx.createRadialGradient(540, 960, 320, 540, 960, 1180);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.62)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function header(t) {
  txt('HOW IT WORKS · ', 70, 190, `500 30px ${MONO}`, C.mute, 'left');
  const w = ctx.measureText('HOW IT WORKS · ').width;
  txt('GOOGLE MAPS', 70 + w, 190, `700 30px ${MONO}`, C.yel, 'left');
  txt('@brainsnck', W - 70, 190, `500 30px ${MONO}`, C.mute, 'right');
  const steps = [[0, 'THE HACK'], [LS(4), 'ASLI RAAZ'], [LS(7), 'GREEN vs LAAL'], [LS(9), 'HACK SAMJHO'], [LS(13), 'SHARE KARO']];
  let cur = steps[0]; for (const s of steps) if (t >= s[0]) cur = s;
  const n = Math.max(0, Math.floor((t - cur[0]) * 40));
  ctx.strokeStyle = C.mute; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(70, 250); ctx.lineTo(108, 250); ctx.stroke();
  const label = cur[1].slice(0, n);
  txt(label, 122, 250, `500 28px ${MONO}`, C.text, 'left');
  if (n < cur[1].length + 6 && Math.floor(t * 4) % 2 === 0) {
    const lw = ctx.measureText(label).width; ctx.fillStyle = C.yel; ctx.fillRect(126 + lw, 235, 14, 30);
  }
}

// ---------- city map ----------
const MAIN_Y = 1000, UP_Y = 640, LOW_Y = 1300, VX = [220, 540, 860], MTOP = 360, MBOT = 1390;
function cityMap() {
  // blocks
  const xs = [0, ...VX, W], ys = [MTOP, UP_Y, MAIN_Y, LOW_Y, MBOT];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
    const x0 = xs[i] + (i ? 24 : -40), x1 = xs[i + 1] - (i < xs.length - 2 ? 24 : -40);
    const y0 = ys[j] + (j ? (ys[j] === MAIN_Y ? 44 : 24) : 0), y1 = ys[j + 1] - (j < ys.length - 2 ? (ys[j + 1] === MAIN_Y ? 44 : 24) : 0);
    rr(x0, y0, x1 - x0, y1 - y0, 16);
    const park = (i === 3 && j === 0) || (i === 0 && j === 3);
    ctx.fillStyle = park ? 'rgba(54,224,139,0.10)' : C.block; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = park ? 'rgba(54,224,139,0.25)' : C.blockLine; ctx.stroke();
  }
  // roads
  ctx.fillStyle = C.road;
  for (const y of [UP_Y, LOW_Y]) ctx.fillRect(0, y - 20, W, 40);
  for (const x of VX) ctx.fillRect(x - 20, MTOP, 40, MBOT - MTOP);
  ctx.fillRect(0, MAIN_Y - 40, W, 80);
  ctx.strokeStyle = C.roadEdge; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, MAIN_Y - 40); ctx.lineTo(W, MAIN_Y - 40); ctx.moveTo(0, MAIN_Y + 40); ctx.lineTo(W, MAIN_Y + 40); ctx.stroke();
  // fade map edges into the background
  const g1 = ctx.createLinearGradient(0, MTOP, 0, MTOP + 80); g1.addColorStop(0, C.bg1); g1.addColorStop(1, 'rgba(7,15,34,0)');
  ctx.fillStyle = g1; ctx.fillRect(0, MTOP - 2, W, 82);
  const g2 = ctx.createLinearGradient(0, MBOT - 80, 0, MBOT); g2.addColorStop(0, 'rgba(11,26,58,0)'); g2.addColorStop(1, '#0a1834');
  ctx.fillStyle = g2; ctx.fillRect(0, MBOT - 80, W, 82);
}
// traffic layer on the main road: green everywhere, red/orange around [r0, r1]
function traffic(a, r0, r1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(0, MAIN_Y); ctx.lineTo(W, MAIN_Y); ctx.strokeStyle = C.grn; ctx.lineWidth = 14; ctx.stroke();
  if (r1 > r0) {
    const g = ctx.createLinearGradient(r0 - 120, 0, r1, 0);
    g.addColorStop(0, 'rgba(255,165,59,0)'); g.addColorStop(0.25, C.org); g.addColorStop(0.45, C.red); g.addColorStop(1, C.red);
    ctx.beginPath(); ctx.moveTo(Math.max(0, r0 - 120), MAIN_Y); ctx.lineTo(r1, MAIN_Y);
    ctx.shadowColor = C.red; ctx.shadowBlur = 18; ctx.strokeStyle = g; ctx.lineWidth = 16; ctx.stroke();
  }
  ctx.restore();
}
function cart(x, y, t, nPhones) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 9) * 1.5);
  // person pulling (top-down)
  ctx.beginPath(); ctx.ellipse(118, 0, 18, 30, 0, 0, 7); ctx.fillStyle = '#2f4f8f'; ctx.fill();
  ctx.beginPath(); ctx.arc(118, 0, 15, 0, 7); ctx.fillStyle = '#e9c39b'; ctx.fill();
  ctx.strokeStyle = '#c9d3ea'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(62, 0); ctx.lineTo(104, 0); ctx.stroke();
  // wheels
  ctx.fillStyle = '#05080f';
  for (const [wx, wy] of [[-46, -38], [30, -38], [-46, 30], [30, 30]]) { rr(wx, wy, 22, 9, 3); ctx.fill(); }
  // wagon
  rr(-62, -34, 124, 68, 10); ctx.fillStyle = '#d93a45'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ff6b74'; ctx.stroke();
  // phones
  let k = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) {
    if (k++ >= nPhones) break;
    const px = -54 + c * 16, py = -27 + r * 19;
    rr(px, py, 12, 16, 2); ctx.fillStyle = '#0b1226'; ctx.fill();
    const on = hash(k, Math.floor(t * 3)) > 0.25;
    ctx.fillStyle = on ? (hash(k, 1) > 0.5 ? '#63d9ff' : '#9fe8b9') : '#22325a'; ctx.fillRect(px + 2, py + 2, 8, 12);
  }
  ctx.restore();
}
function cartX1(t) { return L(110, 520, P(t, 0.2, 12.2)); }
function cartX2(t) { return 120 + 30 * (t - LS(9)); }

// map scene, first part (the hack)
function sceneMap1(t) {
  cityMap();
  const cx = cartX1(t);
  const ta = P(t, CK('Google Maps ko') - 0.1, CK('Google Maps ko') + 0.3);
  const red = eo(P(t, CK('Google Maps ko'), CK('traffic jam') + 0.4));
  traffic(ta, cx - 60 - 260 * red, cx + 70);
  const n = Math.round(99 * eo(P(t, 0.3, 1.9)));
  cart(cx, MAIN_Y, t, Math.min(21, Math.ceil(n / 4.7)));
  // counter chip follows the cart
  chip(Math.max(170, cx), MAIN_Y - 105, `${n} PHONES`, C.yel, P(t, 0.35, 0.65));
  // empty road label
  chip(820, MAIN_Y + 100, 'KHAALI SADAK', C.mute, win(t, LS(1), CK('Google Maps ko') + 0.6, 0.25, 0.3), { size: 24 });
  // heavy traffic card
  const hc = P(t, CK('traffic jam'), CK('traffic jam') + 0.3) * (1 - P(t, LS(3) - 0.2, LS(3) + 0.1));
  if (hc > 0) {
    ctx.save(); const sh = t < CK('traffic jam') + 0.4 ? Math.sin(t * 80) * 6 * (1 - P(t, CK('traffic jam'), CK('traffic jam') + 0.4)) : 0;
    ctx.translate(690 + sh, 790); const s = back(hc); ctx.scale(s, s); ctx.globalAlpha *= Math.min(1, hc * 3);
    rr(-200, -62, 400, 124, 22); glassFill(C.red, 4);
    warnIcon(-140, -4, 1, C.red);
    txt('HEAVY TRAFFIC', 30, -18, `800 34px ${SANS}`, C.red);
    txt('+15 min delay', 30, 24, `500 24px ${MONO}`, C.mute);
    ctx.restore();
  }
  // Berlin chip
  const bf = P(t, LS(2), LS(2) + 0.3);
  if (bf > 0) {
    chip(540, 470, 'BERLIN · 2020', C.yel, bf, { size: 34, h: 72 });
    ctx.save(); ctx.globalAlpha *= P(t, CK('sach me') - 0.1, CK('sach me') + 0.2);
    rr(330, 520, 420, 46, 23); ctx.fillStyle = 'rgba(10,20,48,0.9)'; ctx.fill();
    txt('artist: Simon Weckert', 540, 544, `500 24px ${MONO}`, C.text); ctx.restore();
  }
  // "kaise?" moment
  const qa = P(t, LS(3), LS(3) + 0.3);
  if (qa > 0) {
    ctx.fillStyle = `rgba(4,9,24,${0.6 * qa})`; ctx.fillRect(0, 300, W, 1120);
    ctx.save(); ctx.translate(540, 860 + Math.sin(t * 4) * 8); const s = back(qa); ctx.scale(s, s);
    ctx.shadowColor = C.yel; ctx.shadowBlur = 50; txt('?', 0, 0, `800 360px ${SANS}`, C.yel); ctx.restore();
  }
}

// ---------- eye / phone / data scene ----------
function eye(x, y, s, look, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(0, -95, 110, 0); ctx.quadraticCurveTo(0, 95, -110, 0); ctx.closePath();
  ctx.fillStyle = '#f2f5fc'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.beginPath(); ctx.arc(look[0], look[1], 38, 0, 7); ctx.fillStyle = C.blue; ctx.fill();
  ctx.beginPath(); ctx.arc(look[0], look[1], 17, 0, 7); ctx.fillStyle = '#071024'; ctx.fill();
  ctx.beginPath(); ctx.arc(look[0] + 10, look[1] - 10, 6, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore(); ctx.restore();
}
function phoneBody(cx, cy, s, screen) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(99,140,255,0.45)'; ctx.shadowBlur = 50;
  rr(-200, -390, 400, 780, 58); ctx.fillStyle = '#111f45'; ctx.fill(); ctx.restore();
  rr(-200, -390, 400, 780, 58); ctx.lineWidth = 5; ctx.strokeStyle = C.boxLine; ctx.stroke();
  rr(-182, -372, 364, 744, 44); ctx.fillStyle = C.screen; ctx.fill();
  ctx.save(); rr(-182, -372, 364, 744, 44); ctx.clip(); screen(); ctx.restore();
  rr(-55, -362, 110, 26, 13); ctx.fillStyle = '#050a18'; ctx.fill();
  ctx.restore();
}

// ---------- shared flat helpers (same as the digital arrest reel) ----------
const SANSB = s => `800 ${s}px ${SANS}`;
const LIGHT = '#c9cde6';
const PAPER = '#f4efe4';
const SKIN = '#e6b48a';
const NAVY = '#26306a';
const WALL = '#4a5aa0';

function card(x, y, w, h, r, fill, lw = 5, d = 8) {
  hardShadow(x, y, w, h, r, d);
  rr(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
}
function popAt(x, y, f, fn) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); const s = back(f); ctx.scale(s, s); ctx.globalAlpha *= Math.min(1, f * 3); fn(); ctx.restore();
}
function disc(x, y, r, col, d = 5) {
  if (d > 0) { ctx.beginPath(); ctx.arc(x + d, y + d, r, 0, 7); ctx.fillStyle = INK; ctx.fill(); }
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
}
function tickMark(x, y, r, col) {
  disc(x, y, r, col, Math.max(3, r * 0.12));
  line([[x - r * 0.45, y + r * 0.02], [x - r * 0.12, y + r * 0.34], [x + r * 0.46, y - r * 0.3]], INK, Math.max(4, r * 0.2));
}
function shake(t, t0, d = 0.45, a = 8) { return t > t0 && t < t0 + d ? Math.sin(t * 80) * a * (1 - P(t, t0, t0 + d)) : 0; }
function ring(x, y, t, t0, col = '#ffffff', r0 = 20, r1 = 100, d = 0.6) {
  const r = P(t, t0, t0 + d); if (r <= 0 || r >= 1) return;
  ctx.beginPath(); ctx.arc(x, y, r0 + (r1 - r0) * eo(r), 0, 7); ctx.lineWidth = 9 * (1 - r); ctx.strokeStyle = col; ctx.stroke();
}
function chipW(x, y, label, col, t, a, b, opts = {}) {
  const fo = 1 - P(t, b - 0.2, b); if (fo <= 0) return;
  ctx.save(); ctx.globalAlpha *= fo; chip(x + shake(t, a, 0.4, 6), y, label, col, P(t, a, a + 0.3), opts); ctx.restore();
}
function star(x, y, r, col) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
}
// rubber stamp that slams down
function stamp(x, y, label, col, f, rot = -0.12, size = 72, tc = '#ffffff') {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const s = L(1.9, 1, eo(f)); ctx.scale(s, s); ctx.globalAlpha *= Math.min(1, f * 2.5);
  ctx.font = SANSB(size); const w = ctx.measureText(label).width + 70, h = size * 1.5;
  hardShadow(-w / 2, -h / 2, w, h, 18, 9);
  rr(-w / 2, -h / 2, w, h, 18); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  rr(-w / 2 + 13, -h / 2 + 13, w - 26, h - 26, 10); ctx.lineWidth = 4; ctx.strokeStyle = tc === '#ffffff' ? '#ffffff' : INK; ctx.stroke();
  ctx.font = SANSB(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (tc === '#ffffff') { ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.strokeText(label, 0, 6); }
  ctx.fillStyle = tc; ctx.fillText(label, 0, 6);
  ctx.restore();
}
function banSign(x, y, r, f) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); const s = back(f); ctx.scale(s, s);
  for (const [w, c] of [[r * 0.26, INK], [r * 0.17, C.red]]) {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke();
    line([[-r * 0.7, -r * 0.7], [r * 0.7, r * 0.7]], c, w);
  }
  ctx.restore();
}

// ---------- phone ----------
const PW = 420, PH = 800;
function phone(cx, cy, s, screen) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  hardShadow(-PW / 2, -PH / 2, PW, PH, 62, 12);
  rr(-PW / 2, -PH / 2, PW, PH, 62); ctx.fillStyle = '#1b2148'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  rr(-PW / 2 + 20, -PH / 2 + 20, PW - 40, PH - 40, 46); ctx.fillStyle = C.box; ctx.fill();
  ctx.save(); rr(-PW / 2 + 20, -PH / 2 + 20, PW - 40, PH - 40, 46); ctx.clip(); screen(); ctx.restore();
  rr(-PW / 2 + 20, -PH / 2 + 20, PW - 40, PH - 40, 46); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  rr(-48, -PH / 2 + 32, 96, 24, 12); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}
function note(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  hardShadow(-60, -32, 120, 64, 8, 4);
  rr(-60, -32, 120, 64, 8); ctx.fillStyle = C.grn; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  txt('₹', 0, 2, SANSB(26), INK);
  ctx.restore();
}
function bubble(x, y, w, h, label, f, tail = 'left', size = 34) {
  popAt(x, y, f, () => {
    hardShadow(-w / 2, -h / 2, w, h, 26, 7);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 26);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath();
    if (tail === 'left') { ctx.moveTo(-w / 2 + 6, -10); ctx.lineTo(-w / 2 - 34, 0); ctx.lineTo(-w / 2 + 6, 18); }
    else { ctx.moveTo(-18, -h / 2 + 4); ctx.lineTo(0, -h / 2 - 34); ctx.lineTo(18, -h / 2 + 4); }
    ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.fillRect(tail === 'left' ? -w / 2 + 2 : -16, tail === 'left' ? -8 : -h / 2 + 2, tail === 'left' ? 8 : 32, tail === 'left' ? 24 : 6);
    txt(label, 0, 3, `800 ${size}px ${SANS}`, INK);
  });
}

// =====================================================================
// IPL salary tax reel scenes
// =====================================================================
window.TOPIC = 'IPL Tax';
function STEPS() { return [[0, '27 CR KI BOLI'], [LS(2), 'TAX KA HISAAB'], [LS(5), 'JEB ME KITNA']]; }
const JERSEY = '#4f7fd1';
const VJERSEY = '#e8b04a';

// generic auction paddle (no team logos)
function paddle(x, y, s, label, col, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-14, 40, 28, 170, 10); ctx.fillStyle = '#b07a4a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  disc(0, 0, 82, col, 7);
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  txt(label, 0, 3, SANSB(44), INK);
  ctx.restore();
}
function gavel(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(rot);
  rr(-12, -10, 24, 230, 10); ctx.fillStyle = '#9a6a3e'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  hardShadow(-95, -60, 190, 80, 18, 6);
  rr(-95, -60, 190, 80, 18); ctx.fillStyle = '#7a4f2c'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  rr(-60, -60, 22, 80, 4); ctx.fillStyle = '#c8955e'; ctx.fill(); rr(38, -60, 22, 80, 4); ctx.fill();
  ctx.restore();
}
function crore(v) { return '₹' + v.toFixed(2) + ' CR'; }
function priceBoard(x, y, s, label, val, col = INK) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  card(-380, -130, 760, 260, 34, '#ffffff', 6, 12);
  txt(label, 0, -70, `700 30px ${MONO}`, '#3c4a6b');
  txt(val, 0, 30, SANSB(118), col);
  ctx.restore();
}
// generic cricketer, original flat drawing (helmet + jersey, no logos)
function cricketer(x, y, s, t, jersey, opts = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  // shoulders / jersey
  ctx.beginPath(); ctx.moveTo(-150, 220); ctx.quadraticCurveTo(-150, 90, -60, 78); ctx.lineTo(60, 78); ctx.quadraticCurveTo(150, 90, 150, 220); ctx.closePath();
  ctx.fillStyle = jersey; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, 80); ctx.lineTo(0, 130); ctx.lineTo(40, 80); ctx.lineWidth = 6; ctx.stroke();
  txt(opts.num || '7', 70, 170, SANSB(54), '#ffffff');
  rr(-24, 36, 48, 50, 10); ctx.fillStyle = SKIN; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  // face
  ctx.beginPath(); ctx.ellipse(0, -10, 66, 76, 0, 0, 7); ctx.fillStyle = SKIN; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  if (opts.cap) {
    // cap + shades (the travelling star)
    ctx.beginPath(); ctx.moveTo(-72, -36); ctx.quadraticCurveTo(-70, -110, 0, -112); ctx.quadraticCurveTo(70, -110, 72, -36); ctx.closePath();
    ctx.fillStyle = jersey; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, -40); ctx.quadraticCurveTo(110, -46, 120, -26); ctx.lineTo(30, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
    rr(-56, -24, 50, 30, 10); ctx.fillStyle = INK; ctx.fill(); rr(6, -24, 50, 30, 10); ctx.fill();
    line([[-6, -12], [6, -12]], INK, 5);
    ctx.beginPath(); ctx.arc(0, 26, 20, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  } else {
    // eyes + mouth
    const sad = opts.sad || 0;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 26, -16, 7 + 2 * sad, 0, 7); ctx.fillStyle = INK; ctx.fill(); }
    if (sad > 0.5) { line([[-46, -46], [-14, -38]], INK, 5); line([[46, -46], [14, -38]], INK, 5); ctx.beginPath(); ctx.arc(0, 40, 18, 1.15 * Math.PI, 1.85 * Math.PI); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0, 18, 20, 0.12 * Math.PI, 0.88 * Math.PI); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
    // helmet shell + visor + grille
    ctx.beginPath(); ctx.moveTo(-80, -20); ctx.quadraticCurveTo(-82, -118, 0, -120); ctx.quadraticCurveTo(82, -118, 80, -20); ctx.lineTo(62, -40); ctx.lineTo(-62, -40); ctx.closePath();
    ctx.fillStyle = jersey; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    rr(-84, -50, 168, 18, 9); ctx.fillStyle = INK; ctx.fill();
    for (const gx of [-40, -14, 14, 40]) line([[gx, -32], [gx * 1.1, 50]], 'rgba(13,10,38,0.75)', 4);
    line([[-58, 10], [58, 10]], 'rgba(13,10,38,0.75)', 4);
  }
  ctx.restore();
}
function moneyBag(x, y, s, label, col = C.grn) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-40, -95); ctx.lineTo(40, -95); ctx.lineTo(22, -60); ctx.lineTo(-22, -60); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(8, 34, 112, 0, 7); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 26, 112, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  rr(-34, -72, 68, 18, 9); ctx.fillStyle = C.yel; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  txt(label, 0, 34, SANSB(label.length > 3 ? 58 : 76), INK);
  ctx.restore();
}

// ---------- extra flat drawings for this reel (original, no logos) ----------
// back jeans pocket
function pocket(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  const pts = [[-170, -150], [170, -150], [170, 100], [0, 185], [-170, 100]];
  ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a + 10, b + 10) : ctx.moveTo(a + 10, b + 10)); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath();
  ctx.fillStyle = '#5b7bb8'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.setLineDash([16, 12]); ctx.lineWidth = 4; ctx.strokeStyle = C.yel;
  const q = [[-145, -125], [145, -125], [145, 85], [0, 157], [-145, 85]];
  ctx.beginPath(); q.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-100, -40); ctx.quadraticCurveTo(0, 20, 100, -40); ctx.stroke();
  ctx.setLineDash([]);
  disc(-150, -130, 11, '#d9a441', 0); disc(150, -130, 11, '#d9a441', 0);
  ctx.restore();
}
// generic government building (no emblem)
function govt(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  const roof = [[-210, -90], [0, -200], [210, -90]];
  ctx.beginPath(); roof.forEach(([a, b], i) => i ? ctx.lineTo(a + 9, b + 9) : ctx.moveTo(a + 9, b + 9)); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); roof.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath();
  ctx.fillStyle = C.yel; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  card(-200, -90, 400, 40, 8, '#ece8f7', 6, 6);
  for (const cx of [-150, -50, 50, 150]) { rr(cx - 26, -50, 52, 190, 6); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
  card(-220, 140, 440, 40, 8, '#ece8f7', 6, 6);
  card(-250, 180, 500, 36, 8, '#c9cde6', 6, 6);
  txt('₹', 0, -128, SANSB(54), INK);
  ctx.restore();
}
// scissors pointing left, blades open by `open` (0..1)
function scissors(x, y, s, open, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (const d of [-1, 1]) {
    ctx.save(); ctx.rotate(d * open * 0.32);
    rr(-190, -14, 190, 28, 14); ctx.fillStyle = '#e6e8f5'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(78, d * 6, 40, 0, 7); ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(78, d * 6, 40, 0, 7); ctx.lineWidth = 13; ctx.strokeStyle = C.red; ctx.stroke();
    ctx.restore();
  }
  disc(0, 0, 13, C.yel, 0);
  ctx.restore();
}
// big money note
function bigNote(x, y, s, rot, label, col = C.grn) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  hardShadow(-110, -55, 220, 110, 12, 6);
  rr(-110, -55, 220, 110, 12); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  rr(-92, -38, 184, 76, 8); ctx.lineWidth = 3; ctx.stroke();
  txt(label, 0, 3, SANSB(38), INK);
  ctx.restore();
}

// ---------- scene 1: hathoda gira... Pant 27 CRORE me sold ----------
function sceneSold(t) {
  const kP = CK('Pant 27'), kS = CK('me sold');
  const slam = 1.55;
  chipW(540, 380, 'IPL AUCTION', C.cyan, t, 0.05, 99, { size: 34, h: 76 });
  const u = eio(P(t, 0.15, 1.45));
  const v = 2 + 25 * u;
  const rec = t > kP;
  popAt(540 + shake(t, slam, 0.45, 10), 640, P(t, 0.0, 0.3), () => priceBoard(0, 0, 1, rec ? 'RECORD BOLI!' : 'CURRENT BID', crore(v), rec ? '#2f7a47' : INK));
  // bidding paddles
  const pfo = 1 - P(t, slam + 0.1, slam + 0.4);
  if (pfo > 0) for (const [px, lab, col, ph] of [[220, '1', C.yel, 0], [860, '2', C.pink, 1]]) {
    const beat = Math.floor(Math.max(0, t - 0.2) / 0.3);
    const up = t < slam - 0.2 ? (beat % 2 === ph ? 1 : 0) : (ph === 1 ? 1 : 0);
    const lift = L(0, -70, up * eo(clamp(((t - 0.2) % 0.3) / 0.12)));
    ctx.save(); ctx.globalAlpha *= pfo;
    popAt(px, 1110 + (t < slam - 0.2 ? lift : (ph === 1 ? -70 : 0)), P(t, 0.15 + ph * 0.1, 0.45 + ph * 0.1), () => paddle(0, 0, 1, lab, col, ph ? 0.12 : -0.12));
    ctx.restore();
  }
  // hathoda: raises, then slams on "gira"
  const gf = P(t, 0.3, 0.6) * (1 - P(t, kP + 0.1, kP + 0.4));
  if (gf > 0) {
    const sw = t < slam ? L(-0.35, -0.95, eo(P(t, 0.6, slam - 0.15))) : L(0.15, -0.05, eo(P(t, slam, slam + 0.3)));
    const hit = t >= slam - 0.15 && t < slam ? L(-0.95, 0.15, P(t, slam - 0.15, slam)) : sw;
    ctx.save(); ctx.globalAlpha *= Math.min(1, gf * 3);
    popAt(580, 1010, P(t, 0.3, 0.6), () => gavel(0, 0, 1, hit));
    ctx.restore();
    ring(580, 1020, t, slam, '#ffffff', 40, 230, 0.5);
  }
  // the star (generic drawing)
  popAt(300, 1080, P(t, kP - 0.05, kP + 0.3), () => cricketer(0, 0, 0.85, t, JERSEY, { num: '27' }));
  chipW(300, 1370, 'PANT', C.yel, t, kP + 0.05, 99, { size: 36, h: 76 });
  stamp(770, 1150, 'SOLD!', C.grn, P(t, kS, kS + 0.2), -0.1, 76, INK);
}

// ---------- scene 2: par jeb me aaya kitna? ----------
function sceneJeb(t) {
  const kJ = CK('Par jeb'), kK = CK('aaya kitna');
  popAt(540, 500, P(t, kJ - 0.15, kJ + 0.2), () => moneyBag(0, 0, 0.95, '27'));
  chipW(540, 700, '₹27 CR', C.yel, t, kJ - 0.05, 99, { size: 32, h: 70 });
  popAt(540, 1110, P(t, kJ + 0.1, kJ + 0.4), () => pocket(0, 0, 1.15));
  // dotted drop path bag -> pocket
  const df = P(t, kJ + 0.3, kK);
  if (df > 0) line(polyPart([[540, 760], [540, 940]], df), 'rgba(255,255,255,0.9)', 8, [18, 14]);
  // big question marks
  for (const [qx, qy, d, r] of [[540, 1090, 0, 0], [800, 880, 0.15, 0.2], [280, 900, 0.3, -0.2]]) {
    popAt(qx, qy + Math.sin(t * 6 + qx) * 8, P(t, kK + d, kK + d + 0.25), () => {
      ctx.rotate(r);
      ctx.font = SANSB(qx === 540 ? 170 : 110); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0);
      ctx.fillStyle = qx === 540 ? C.yel : '#ffffff'; ctx.fillText('?', 0, 0);
    });
  }
}

// ---------- scene 3: team pehle 10 percent kaatti hai ----------
const BAR = [110, 700, 860, 180];   // x, y, w, h of the ₹27 CR bar
function sceneTDS(t) {
  const kT = CK('Team pehle'), kP = CK('10 percent'), kK = CK('kaatti');
  const [bx, by, bw, bh] = BAR, cx = bx + bw * 0.9;
  chipW(540, 400, 'TEAM · PAYMENT SE PEHLE', C.cyan, t, kT - 0.05, 99, { size: 28, h: 68 });
  const cut = kK + 0.05;
  const bf = P(t, kT - 0.2, kT + 0.15);
  if (bf > 0) {
    popAt(540, by + bh / 2, bf, () => {
      ctx.translate(-540, -(by + bh / 2));
      hardShadow(bx, by, bw, bh, 26, 10);
      rr(bx, by, bw, bh, 26); ctx.fillStyle = C.grn; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      txt('₹27 CR', bx + bw * 0.45, by + bh / 2 + 4, SANSB(84), INK);
    });
  }
  // the 10% slice: marked, cut, then dropped into the TDS box
  const mf = P(t, kP - 0.05, kP + 0.2);
  if (mf > 0) {
    const drop = eio(P(t, cut + 0.05, cut + 0.45));
    const sx = L(cx, 540 - 45, drop), sy = L(by, 1120, drop) + 30 * Math.sin(drop * Math.PI) * -3;
    ctx.save(); ctx.globalAlpha *= Math.min(1, mf * 3);
    if (t < cut) { rr(cx, by, bx + bw - cx, bh, [0, 26, 26, 0]); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); }
    else {
      ctx.save(); ctx.translate(sx + 43, sy + bh / 2); ctx.rotate(drop * 0.25 + 0.06 * Math.sin(t * 20) * (1 - drop));
      hardShadow(-43, -bh / 2, 86, bh, 14, 7);
      rr(-43, -bh / 2, 86, bh, 14); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    chipW(cx + 43, by - 50, '10%', C.red, t, kP, cut + 0.1, { size: 30, h: 64 });
    line(polyPart([[cx, by - 20], [cx, by + bh + 20]], mf), '#ffffff', 6, [14, 10]);
  }
  // scissors slide down the line and snip
  const sf = P(t, kP - 0.1, kP + 0.15) * (1 - P(t, cut + 0.3, cut + 0.55));
  if (sf > 0) {
    const sy = L(by - 120, by + bh + 10, eio(P(t, kP + 0.05, cut)));
    ctx.save(); ctx.globalAlpha *= Math.min(1, sf * 3);
    scissors(cx + 6, sy, 0.75, 0.5 + 0.5 * Math.abs(Math.sin(t * 14)), -Math.PI / 2);
    ctx.restore();
  }
  // TDS box
  popAt(540, 1200, P(t, cut + 0.15, cut + 0.4), () => {
    card(-300, -80, 600, 160, 30, '#ffffff', 6, 10);
    txt('TDS: ₹2.7 CR', 0, -14, SANSB(62), '#c2413e');
    txt('(27 ka 10%)', 0, 46, `700 28px ${MONO}`, '#3c4a6b');
  });
}

// ---------- scene 4: phir 30 percent tax, upar se surcharge ----------
const RATES = [0, 5, 10, 15, 20, 25, 30];
function barGeom(i) { const x = 130 + i * 123, h = 60 + RATES[i] * 13; return { x, top: 1260 - h, h }; }
function sceneSlab(t) {
  const kP = CK('Phir 30'), kU = CK('upar se');
  popAt(540, 410, P(t, kP - 0.2, kP + 0.1), () => {
    card(-360, -62, 720, 124, 30, '#ffffff', 6, 10);
    txt('INCOME TAX SLAB', 0, 4, SANSB(54), INK);
  });
  const hiT = kP + 0.75;
  RATES.forEach((r, i) => {
    const g = barGeom(i), st = kP - 0.15 + i * 0.09, f = eo(P(t, st, st + 0.35));
    if (f <= 0) return;
    const h = g.h * f, top = 1260 - h, hi = i === 6 && t > hiT;
    hardShadow(g.x - 46, top, 92, h, 14, 7);
    rr(g.x - 46, top, 92, h, [14, 14, 4, 4]); ctx.fillStyle = hi ? C.red : (i === 6 ? C.org : C.cyan); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    if (f > 0.8) txt(r + '%', g.x, top + 34, `700 ${i === 6 ? 32 : 26}px ${MONO}`, INK);
  });
  line([[60, 1262], [1020, 1262]], INK, 8);
  ring(barGeom(6).x, barGeom(6).top + 40, t, hiT, '#ffffff', 30, 160, 0.5);
  // surcharge + cess blocks stack on the 30% bar
  const g6 = barGeom(6);
  const blocks = [['+ SURCHARGE', C.pink, kU + 0.15, 92, 30], ['+ CESS', C.yel, kU + 0.75, 74, 30]];
  let topY = g6.top;
  for (const [lab, col, at, h, fs] of blocks) {
    const f = P(t, at, at + 0.3); if (f <= 0) continue;
    const y = topY - h - 6, yy = L(y - 260, y, eo(f));
    ctx.save(); ctx.globalAlpha *= Math.min(1, f * 3);
    const w = 270, x0 = Math.min(g6.x - w / 2, W - 40 - w);
    hardShadow(x0, yy, w, h, 16, 7);
    rr(x0, yy, w, h, 16); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    txt(lab, x0 + w / 2, yy + h / 2 + 2, `700 ${fs}px ${MONO}`, INK);
    ctx.restore();
    topY = y;
  }
  chipW(330, 640, 'SABSE UPAR: 30%', C.red, t, hiT, 99, { size: 30, h: 66 });
}

// ---------- scene 5: total lagbhag 39 percent... 10 crore SARKAR ko ----------
const PIE = [540, 760, 270];
function pie(t, p, detach, fly) {
  const [px, py, r] = PIE;
  const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * p;
  const full = p < 0.002;
  ctx.beginPath(); if (!full) ctx.moveTo(px + 10, py + 10); ctx.arc(px + 10, py + 10, r, full ? 0 : a1, full ? 7 : a0 + Math.PI * 2); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); if (!full) ctx.moveTo(px, py); ctx.arc(px, py, r, full ? 0 : a1, full ? 7 : a0 + Math.PI * 2); ctx.closePath();
  ctx.fillStyle = C.grn; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  if (p > 0.001 && fly < 1) {
    const mid = (a0 + a1) / 2, off = 50 * detach;
    let sx = px + Math.cos(mid) * off, sy = py + Math.sin(mid) * off, sc = 1;
    if (fly > 0) { const e = eio(fly); sx = L(sx, 540, e); sy = L(sy, 1110, e) - 140 * Math.sin(e * Math.PI); sc = L(1, 0.25, e); }
    ctx.save(); ctx.translate(sx, sy); ctx.scale(sc, sc);
    ctx.beginPath(); ctx.moveTo(10, 10); ctx.arc(10, 10, r, a0, a1); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0, a1); ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6 / sc; ctx.strokeStyle = INK; ctx.stroke();
    if (detach > 0.5) txt('₹10.5 CR', Math.cos(mid) * r * 0.56, Math.sin(mid) * r * 0.56, SANSB(38), '#ffffff');
    ctx.restore();
  }
}
function sceneTotal(t) {
  const kT = CK('Total'), k39 = CK('39 percent'), k10 = CK('10 crore'), kS = CK('SARKAR');
  chipW(540, 380, 'TOTAL TAX ≈', C.cyan, t, kT - 0.05, 99, { size: 32, h: 70 });
  const f = P(t, kT - 0.2, kT + 0.15);
  if (f > 0) {
    const p = 0.39 * eio(P(t, k39 - 0.1, k39 + 0.7));
    const detach = eo(P(t, k10 - 0.05, k10 + 0.3)), fly = P(t, kS - 0.35, kS + 0.15);
    popAt(540, 760, f, () => { ctx.translate(-540, -760); pie(t, p, detach, fly); });
    // centre label
    if (fly <= 0.5) popAt(540, 760, P(t, k39 - 0.1, k39 + 0.2), () => {
      disc(0, 0, 112, '#ffffff', 6);
      txt(Math.round(p * 100) + '%', 0, 6, SANSB(84), '#c2413e');
    });
  }
  // sarkar building catches the slice
  popAt(540 + shake(t, kS + 0.15, 0.45, 9), 1180, P(t, k10 + 0.2, k10 + 0.5), () => govt(0, 0, 0.62));
  ring(540, 1150, t, kS + 0.15, '#ffffff', 50, 260, 0.55);
  stamp(840, 1080, 'SARKAR!', C.red, P(t, kS + 0.2, kS + 0.4), 0.1, 50);
  chipW(220, 1080, '≈ 10.5 CR', C.yel, t, k10 + 0.1, 99, { size: 30, h: 66 });
}

// ---------- scene 6: jeb me saadhe 16 crore ----------
function sceneLeft(t) {
  const kJ = CK('Jeb me'), kS = CK('saadhe');
  popAt(540, 480, P(t, kJ - 0.2, kJ + 0.1), () => {
    card(-360, -120, 720, 240, 30, '#ffffff', 6, 12);
    txt('BOLI', -200, -50, `700 30px ${MONO}`, '#3c4a6b');
    txt('₹27 CR', -200, 20, SANSB(64), INK);
    const sf = P(t, kJ + 0.15, kJ + 0.4);
    if (sf > 0) line([[-320, 20], [L(-320, -80, eo(sf)), 20]], C.red, 12);
    txt('JEB ME', 180, -50, `700 30px ${MONO}`, '#3c4a6b');
    const u = eio(P(t, kS - 0.1, kS + 0.6));
    if (t > kJ + 0.2) txt('₹' + L(27, 16.5, u).toFixed(1) + ' CR', 180, 20, SANSB(64), u >= 1 ? '#2f7a47' : INK);
    line([[0, -90], [0, 90]], 'rgba(13,10,38,0.25)', 4);
  });
  popAt(540, 1150, P(t, kJ, kJ + 0.3), () => pocket(0, 0, 1.0));
  // notes drop into the pocket
  for (let k = 0; k < 5; k++) {
    const st = kS + 0.05 + k * 0.08, v = P(t, st, st + 0.4); if (v <= 0 || v >= 1) continue;
    const x = L(540 + (k - 2) * 90, 540 + (k - 2) * 30, eio(v)), y = L(700, 1060, eio(v));
    ctx.save(); ctx.globalAlpha *= 1 - P(v, 0.8, 1); bigNote(x, y, 0.75, (k - 2) * 0.2 + v, '₹'); ctx.restore();
  }
  popAt(540, 1000, P(t, kS + 0.4, kS + 0.65), () => moneyBag(0, 0, 0.62, '16.5'));
  chipW(540, 1395, 'PHIR BHI JACKPOT!', C.grn, t, kS + 0.55, 99, { size: 30, h: 66 });
}

function sceneList() {
  const n = TL.lines.length - 1;
  return [[0, LS(1), sceneSold], [LS(1), LS(2), sceneJeb], [LS(2), LS(3), sceneTDS],
          [LS(3), LS(4), sceneSlab], [LS(4), LS(5), sceneTotal], [LS(5), LS(n) - 0.4, sceneLeft],
          [LS(n) - 0.4, END + 0.4, sceneFollow]];
}
function reelBursts(t) {
  burst(t, 1.55, 580, 1010, [C.yel, '#ffffff', C.org], 24, 1.2);
  burst(t, CK('me sold') + 0.1, 770, 1150, [C.grn, C.yel, '#ffffff'], 26, 1.3);
  burst(t, CK('kaatti') + 0.15, 110 + 860 * 0.9, 790, [C.red, C.org, C.yel], 22);
  burst(t, CK('upar se') + 0.4, 870, 560, [C.pink, C.yel, '#ffffff'], 20);
  burst(t, CK('39 percent') + 0.7, 540, 760, [C.red, C.org, C.yel], 30, 1.5);
  burst(t, CK('SARKAR') + 0.15, 540, 1150, [C.yel, C.red, '#ffffff'], 26, 1.3);
  burst(t, CK('saadhe') + 0.6, 540, 1000, [C.grn, C.yel, '#ffffff'], 26, 1.3);
  burst(t, END + 0.4, 540, 560, POP, 34, 1.8);
}

(async () => {
  if (document.readyState !== 'complete') await new Promise(r => window.addEventListener('load', r));
  const fonts = [`800 80px Poppins`, `600 28px Poppins`, `500 30px "JetBrains Mono"`, `700 30px "JetBrains Mono"`];
  await Promise.all(fonts.map(f => document.fonts.load(f, 'Aa°→?₹•·≈↑✓…●–−★%')));
  await document.fonts.ready;
  draw(0);
  window.ready = true;
})();
