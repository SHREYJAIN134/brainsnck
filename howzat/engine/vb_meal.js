window.BG = '#35607a';
// "Ghar ka paratha... phir bhi KHAANE ke paise?" (Vande Bharat compulsory meal charge + 6-day U-turn) — 1080x1920, synced to window.TL (helpers from maps.js + earlier railway reels)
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
const PH = [290, 1040], PHS = 0.58, SRV = [540, 470];

// =====================================================================
// Fog Pass reel scenes
// =====================================================================
const SANSB = s => `800 ${s}px ${SANS}`;
const TUMC = () => C.grn, AUNTYC = () => C.org;

function card(x, y, w, h, r, fill, lw = 5, d = 8) {
  hardShadow(x, y, w, h, r, d);
  rr(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
}
function band(x, y, w, h, r, fill) {
  ctx.save(); rr(x, y, w, h, [r, r, 0, 0]); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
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
function crossMark(x, y, r, col) {
  disc(x, y, r, col, Math.max(3, r * 0.12));
  const k = r * 0.38; line([[x - k, y - k], [x + k, y + k]], INK, Math.max(4, r * 0.2)); line([[x + k, y - k], [x - k, y + k]], INK, Math.max(4, r * 0.2));
}
function shake(t, t0, d = 0.45, a = 8) { return t > t0 && t < t0 + d ? Math.sin(t * 80) * a * (1 - P(t, t0, t0 + d)) : 0; }
function face(x, y, s, col, mood = 0) {   // mood: 0 smile, 1 worried
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  disc(0, 0, 60, col, 6);
  ctx.beginPath(); ctx.arc(-20, -12, 7, 0, 7); ctx.arc(20, -12, 7, 0, 7); ctx.fillStyle = INK; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  if (mood === 1) { ctx.beginPath(); ctx.arc(0, 34, 18, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, 8, 26, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  ctx.restore();
}
function sweat(x, y, t) {
  const u = (t * 1.4) % 1;
  ctx.save(); ctx.globalAlpha *= 1 - u; ctx.translate(x, y + 30 * u);
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(12, 4, 0, 10); ctx.quadraticCurveTo(-12, 4, 0, -16); ctx.fillStyle = C.cyan; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}
// side view of a train coach centred at (x, y); n = how many of the 8 windows are full
function coach(x, y, s, n, label) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[-440, 132], [440, 132]], INK, 8);
  for (const wx of [-300, -215, 215, 300]) { disc(wx, 104, 28, '#5b6290', 0); ctx.beginPath(); ctx.arc(wx, 104, 10, 0, 7); ctx.fillStyle = INK; ctx.fill(); }
  card(-385, -112, 770, 206, 34, C.cyan, 6, 10);
  ctx.fillStyle = C.yel; ctx.fillRect(-381, 42, 762, 18);
  line([[-381, 42], [381, 42]], INK, 3); line([[-381, 60], [381, 60]], INK, 3);
  for (let i = 0; i < 8; i++) {
    const wx = -334 + i * 84, f = clamp(n - i);
    rr(wx, -84, 60, 72, 10); ctx.fillStyle = f > 0.5 ? C.org : '#e8f6fb'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    if (f > 0) {
      ctx.save(); rr(wx, -84, 60, 72, 10); ctx.clip(); ctx.translate(wx + 30, -36 + 30 * (1 - eo(f)));
      ctx.beginPath(); ctx.arc(0, -6, 13, 0, 7); ctx.fillStyle = INK; ctx.fill(); rr(-20, 8, 40, 30, 12); ctx.fill();
      ctx.restore();
    }
  }
  txt(label, 0, 14, `700 30px ${MONO}`, INK);
  ctx.restore();
}
function person(x, y, r, col) {   // small round passenger token
  disc(x, y, r, col, 3);
  ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.15, r * 0.12, 0, 7); ctx.arc(x + r * 0.32, y - r * 0.15, r * 0.12, 0, 7); ctx.fillStyle = INK; ctx.fill();
}

// face with extras: hair 'grey' (senior) or 'bun' (aunty), optional glasses
function faceX(x, y, s, col, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (opt.hair === 'bun') { disc(0, -66, 26, '#3b3355', 4); }
  if (opt.hair === 'grey') { ctx.beginPath(); ctx.arc(0, -8, 64, Math.PI * 1.08, Math.PI * 1.92); ctx.lineWidth = 16; ctx.strokeStyle = '#e8e8f0'; ctx.stroke(); }
  ctx.restore();
  face(x, y, s, col, opt.mood || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (opt.hair === 'bun') { ctx.beginPath(); ctx.arc(0, -40, 5, 0, 7); ctx.fillStyle = C.red; ctx.fill(); }
  if (opt.glasses) { ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(-20, -12, 15, 0, 7); ctx.moveTo(35, -12); ctx.arc(20, -12, 15, 0, 7); ctx.stroke(); line([[-5, -12], [5, -12]], INK, 5); }
  ctx.restore();
}
function bunk(x, y, w, h, lab, fill, tc = INK) {
  rr(x + 5, y + 5, w, h, 14); ctx.fillStyle = INK; ctx.fill();
  rr(x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  if (lab) txt(lab, x + w / 2, y + h / 2 + 2, `700 30px ${MONO}`, tc);
}
function lockIcon(x, y, s, col = INK) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, -8, 11, Math.PI, 0); ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke();
  rr(-15, -8, 30, 24, 5); ctx.fillStyle = col; ctx.fill();
  ctx.restore();
}

// ---------- train drawings (original, flat) ----------
const VBW = '#f4f6fb';   // Vande Bharat body (white) with a blue band
// rail seen from the side: ballast strip + sleepers + ink rail, top of rail at y
function railSide(y, x0 = -40, x1 = W + 40) {
  ctx.fillStyle = hexA(INK, 0.28); ctx.fillRect(x0, y + 4, x1 - x0, 24);
  ctx.fillStyle = hexA(INK, 0.45); for (let x = x0 - (x0 % 46); x < x1; x += 46) ctx.fillRect(x, y + 2, 24, 12);
  line([[x0, y], [x1, y]], INK, 8);
}
// side view train: nose (front) at x, pointing right, wheels on rail y. o: {cars, kind:'vb'|'slow', full, label}
function trainSide(x, y, s, o) {
  const CW = 300, CH = 128, G = 14, n = o.cars || 3, top = -30 - CH, bot = -30;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = n - 1; i >= 0; i--) {
    const x1 = -i * (CW + G), x0 = x1 - CW, front = i === 0, vb = o.kind === 'vb';
    for (const wx of [x0 + 48, x0 + 92, x1 - 92, x1 - 48]) { ctx.beginPath(); ctx.arc(wx, -15, 15, 0, 7); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.arc(wx, -15, 5, 0, 7); ctx.fillStyle = '#8a90b8'; ctx.fill(); }
    const body = (dx, dy) => {
      ctx.beginPath();
      if (front && vb) {
        ctx.moveTo(x0 + 16 + dx, top + dy); ctx.lineTo(x1 - 150 + dx, top + dy);
        ctx.quadraticCurveTo(x1 + 30 + dx, top + 8 + dy, x1 + 70 + dx, bot - 14 + dy);
        ctx.lineTo(x1 + 70 + dx, bot + dy); ctx.lineTo(x0 + 16 + dx, bot + dy);
        ctx.quadraticCurveTo(x0 + dx, bot + dy, x0 + dx, bot - 16 + dy); ctx.lineTo(x0 + dx, top + 16 + dy);
        ctx.quadraticCurveTo(x0 + dx, top + dy, x0 + 16 + dx, top + dy); ctx.closePath();
      } else ctx.roundRect(x0 + dx, top + dy, CW + (front && !vb ? 0 : 0), CH, front && !vb ? [16, 30, 8, 16] : 16);
    };
    body(8, 8); ctx.fillStyle = INK; ctx.fill();
    body(0, 0); ctx.fillStyle = vb ? VBW : (front ? C.org : C.cyan); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    if (vb) {
      rr(x0 + 22, top + 24, CW - 44 + (front ? -60 : 0), 44, 12); ctx.fillStyle = '#2a3566'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = C.blue; ctx.fillRect(x0 + 4, bot - 40, CW - 8 + (front ? 40 : 0), 16);
      if (front) { ctx.beginPath(); ctx.moveTo(x1 - 40, top + 30); ctx.quadraticCurveTo(x1 + 20, top + 38, x1 + 40, top + 76); ctx.lineTo(x1 - 40, top + 76); ctx.closePath(); ctx.fillStyle = '#2a3566'; ctx.fill(); }
    } else {
      ctx.fillStyle = C.yel; ctx.fillRect(x0 + 4, bot - 34, CW - 8, 12);
      const nw = front ? 2 : 4;
      for (let k = 0; k < nw; k++) {
        const wx = x0 + 26 + k * 68, full = o.full && hash(k, i) > 0.15;
        rr(wx, top + 22, 50, 54, 9); ctx.fillStyle = full ? C.org : '#e8f6fb'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
        if (full) { ctx.save(); rr(wx, top + 22, 50, 54, 9); ctx.clip(); ctx.beginPath(); ctx.arc(wx + 25, top + 50, 10, 0, 7); ctx.fillStyle = INK; ctx.fill(); rr(wx + 9, top + 62, 32, 22, 9); ctx.fill(); ctx.restore(); }
      }
      if (front) { rr(x1 - 70, top + 22, 50, 46, 9); ctx.fillStyle = '#e8f6fb'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(x1 - 12, bot - 22, 9, 0, 7); ctx.fillStyle = C.yel; ctx.fill(); ctx.stroke(); }
    }
  }
  if (o.label) txt(o.label, -(CW + G) * Math.min(1, n - 1) - CW / 2, bot - 70 + (o.kind === 'vb' ? 18 : 0), `700 ${o.ls || 30}px ${MONO}`, INK);
  ctx.restore();
}
function speedLines(x, y, len, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  for (let k = 0; k < 5; k++) line([[x - 60 - 40 * hash(k, 3), y - 20 - k * 22], [x - 60 - len * (0.5 + 0.5 * hash(k, 7)), y - 20 - k * 22]], '#ffffff', 6);
  ctx.restore();
}
function signalPost(x, y, h, state) {   // y = ground, lamps at the top
  line([[x, y], [x, y - h]], INK, 10);
  card(x - 32, y - h - 120, 64, 124, 22, C.box, 5, 6);
  const lamp = (ly, on, col) => { ctx.beginPath(); ctx.arc(x, ly, 18, 0, 7); ctx.fillStyle = on ? col : '#4a4f72'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); };
  lamp(y - h - 88, state === 'red', C.red); lamp(y - h - 36, state === 'green', C.grn);
}
function clockIcon(x, y, r, t, col = '#ffffff') {
  disc(x, y, r, col, 4);
  line([[x, y], [x, y - r * 0.6]], INK, 5);
  const a = t * 5; line([[x, y], [x + Math.sin(a) * r * 0.75, y - Math.cos(a) * r * 0.75]], INK, 4);
  ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fillStyle = INK; ctx.fill();
}
function headset(x, y, s) {   // headset over a face drawn at (x, y) with scale s
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, -4, 70, Math.PI * 1.08, Math.PI * 1.92); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  rr(-80, -26, 22, 46, 8); ctx.fillStyle = INK; ctx.fill(); rr(58, -26, 22, 46, 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(68, 14); ctx.quadraticCurveTo(60, 52, 22, 50); ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(20, 50, 8, 0, 7); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}

// ---------- shared helpers from fog_pass.js ----------
function soundWaves(x, y, s, t, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  for (let k = 0; k < 3; k++) {
    const u = ((t * 1.8) + k / 3) % 1;
    ctx.beginPath(); ctx.arc(0, 0, 30 + 70 * u, -0.7, 0.7); ctx.lineWidth = 9; ctx.strokeStyle = hexA('#ffffff', 1 - u); ctx.stroke();
  }
  ctx.restore();
}
function bubble(x, y, label, col, f, size = 46) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); const s = back(f); ctx.scale(s, s); ctx.globalAlpha *= Math.min(1, f * 3);
  ctx.font = `800 ${size}px ${SANS}`; const w = ctx.measureText(label).width + 70, h = size + 50;
  const shape = (dx, dy) => { ctx.beginPath(); ctx.roundRect(-w / 2 + dx, -h / 2 + dy, w, h, 28); ctx.moveTo(-30 + dx, -h / 2 + dy); ctx.lineTo(0 + dx, -h / 2 - 34 + dy); ctx.lineTo(30 + dx, -h / 2 + dy); };
  shape(8, 8); ctx.fillStyle = INK; ctx.fill();
  shape(0, 0); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = col; ctx.fillRect(-28, -h / 2 - 2, 56, 8);
  txt(label, 0, 4, `800 ${size}px ${SANS}`, INK);
  ctx.restore();
}
// rail seen from the side with sleepers that slide left (train looks like it is running)
function railRun(y, off) {
  ctx.fillStyle = hexA(INK, 0.28); ctx.fillRect(-40, y + 4, W + 80, 24);
  ctx.fillStyle = hexA(INK, 0.45); for (let x = -46 - (off % 46); x < W + 46; x += 46) ctx.fillRect(x, y + 2, 24, 12);
  line([[-40, y], [W + 40, y]], INK, 8);
}
function polesRun(y, t, speed, a) {
  ctx.save(); ctx.globalAlpha *= a;
  for (let k = 0; k < 4; k++) {
    const x = ((k * 360 - t * speed) % 1440 + 1440) % 1440 - 180;
    line([[x, y], [x, y - 230]], hexA(INK, 0.55), 8); line([[x - 40, y - 210], [x + 40, y - 210]], hexA(INK, 0.55), 6);
  }
  ctx.restore();
}

// =====================================================================
// Chain Pull reel scenes

function rpfMan(x, y, s, mood = 0) {   // RPF officer: face + flat cap + badge
  faceX(x, y, s, C.org, { mood });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-66, -38); ctx.quadraticCurveTo(-58, -92, 0, -96); ctx.quadraticCurveTo(58, -92, 66, -38); ctx.closePath();
  ctx.fillStyle = '#2b3566'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  rr(-74, -46, 148, 18, 9); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  disc(0, -70, 10, C.yel, 0);
  ctx.restore();
  chip(x, y + 92 * s, 'RPF', C.yel, 1, { size: 26, h: 46, pad: 34 });
}
function jailBars(x, y, w, h, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const n = 6;
  for (let k = 0; k < n; k++) {
    const bx = -w / 2 + 20 + k * (w - 40) / (n - 1);
    rr(bx - 11 + 6, -h / 2 + 6, 22, h, 11); ctx.fillStyle = INK; ctx.fill();
    rr(bx - 11, -h / 2, 22, h, 11); ctx.fillStyle = '#c9ced9'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }
  for (const by of [-h / 2 + 10, h / 2 - 34]) { hardShadow(-w / 2, by, w, 24, 12, 6); rr(-w / 2, by, w, 24, 12); ctx.fillStyle = '#9aa1b8'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore();
}

// =====================================================================
// Ticket Dalal reel scenes

function stampMark(x, y, label, col, f, rot = -0.18, size = 64) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = L(2.2, 1, eo(f)); ctx.scale(s, s); ctx.globalAlpha *= Math.min(1, f * 2.5);
  ctx.font = `800 ${size}px ${SANS}`; const w = ctx.measureText(label).width + 60, h = size + 40;
  rr(-w / 2, -h / 2, w, h, 18); ctx.fillStyle = hexA('#ffffff', 0.85); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = col; ctx.stroke();
  txt(label, 0, 4, `800 ${size}px ${SANS}`, col);
  ctx.restore();
}
function shoulders(x, y, s, col) {   // flat shirt under a face at (x, y)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-96, 150); ctx.quadraticCurveTo(-92, 58, 0, 52); ctx.quadraticCurveTo(92, 58, 96, 150); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}
function kuliMan(x, y, s, mood = 0, wink = false) {   // porter: red shirt, red head cloth, brass badge
  shoulders(x, y, s, C.red);
  faceX(x, y, s, C.org, { mood });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-64, -30); ctx.quadraticCurveTo(-56, -90, 0, -92); ctx.quadraticCurveTo(56, -90, 64, -30); ctx.quadraticCurveTo(0, -52, -64, -30); ctx.closePath();
  ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  if (wink) { ctx.fillStyle = C.org; ctx.fillRect(8, -24, 26, 20); line([[10, -12], [32, -12]], INK, 6); }
  disc(-52, 104, 18, C.yel, 3);
  ctx.restore();
}
function clerkMan(x, y, s, mood = 0) {   // booking clerk: blue shirt, ID card on a lanyard
  shoulders(x, y, s, '#6f86c9');
  faceX(x, y, s, C.purple, { mood });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-34, 56); ctx.lineTo(0, 108); ctx.lineTo(34, 56); ctx.lineWidth = 5; ctx.strokeStyle = C.red; ctx.stroke();
  rr(-20, 104, 40, 46, 6); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}
function masterJi(x, y, s, mood = 0) {   // teacher: grey hair, glasses, kurta
  shoulders(x, y, s, '#f1efe6');
  faceX(x, y, s, C.yel, { hair: 'grey', glasses: true, mood });
}
function villager(x, y, s, mood = 0) {
  shoulders(x, y, s, C.grn);
  faceX(x, y, s, C.cyan, { hair: 'grey', mood });
}
function tumFace(x, y, s, mood = 0) {
  shoulders(x, y, s, '#ffffff');
  faceX(x, y, s, C.grn, { mood });
}

// =====================================================================
// Biscuit Gang reel scenes
// =====================================================================
// ---------- biscuit-gang helpers (original, flat) ----------
function stranger(x, y, s, mood = 0) {   // the anjaan: dark cap, moustache, grey shirt
  shoulders(x, y, s, '#8d93b5');
  faceX(x, y, s, C.org, { mood });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-64, -34); ctx.quadraticCurveTo(-58, -92, 0, -94); ctx.quadraticCurveTo(58, -92, 64, -34); ctx.closePath();
  ctx.fillStyle = '#2a2740'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  rr(-6, -46, 100, 16, 8); ctx.fillStyle = '#2a2740'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();   // cap brim
  ctx.beginPath(); ctx.moveTo(-26, 16); ctx.quadraticCurveTo(0, 4, 26, 16); ctx.quadraticCurveTo(0, 26, -26, 16); ctx.fillStyle = INK; ctx.fill();   // moustache
  ctx.restore();
}
function sleepFace(x, y, s, open) {   // tum: eyes closed (asleep) or wide open (shock)
  shoulders(x, y, s, '#ffffff');
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  disc(0, 0, 60, C.grn, 6);
  if (!open) {
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-20, -14, 10, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(20, -14, 10, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 24, 8, 0, 7); ctx.stroke();
  } else {
    for (const ex of [-21, 21]) { ctx.beginPath(); ctx.arc(ex, -12, 15, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(ex, -10, 6, 0, 7); ctx.fillStyle = INK; ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(0, 28, 11, 15, 0, 0, 7); ctx.fillStyle = INK; ctx.fill();
  }
  ctx.restore();
}
function zzz(x, y, t, a) {
  if (a <= 0) return;
  for (let k = 0; k < 3; k++) {
    const u = ((t * 0.9) + k / 3) % 1;
    ctx.save(); ctx.globalAlpha *= a * (1 - u) * Math.min(1, u * 4);
    txt('Z', x + 40 * u + k * 6, y - 120 * u, `800 ${34 + 18 * k}px ${SANS}`, '#ffffff'); ctx.restore();
  }
}

// =====================================================================
// RAC Fare reel scenes
// =====================================================================

// ---------- rac helpers (original, flat) ----------
// side-lower berth seen from the aisle: backrest + seat cushion, centred at x, seat top at y
function berthSide(x, y, w, opt = {}) {
  const h = 92, bh = 150;
  card(x - w / 2, y - bh - 14, w, bh, 22, opt.back || '#5a6499', 5, 8);
  for (let k = 1; k < 4; k++) line([[x - w / 2 + k * w / 4, y - bh + 6], [x - w / 2 + k * w / 4, y - 34]], hexA(INK, 0.25), 4);
  card(x - w / 2 - 10, y, w + 20, h, 22, opt.seat || '#6d78b0', 5, 8);
  if (opt.split) {   // dashed line down the middle: one berth, two halves
    const f = opt.split;
    ctx.save(); ctx.globalAlpha *= f; line([[x, y - bh - 30], [x, y + h + 26]], '#ffffff', 8, [22, 16]); ctx.restore();
  }
  // legs
  line([[x - w / 2 + 30, y + h + 6], [x - w / 2 + 30, y + h + 60]], INK, 10);
  line([[x + w / 2 - 30, y + h + 6], [x + w / 2 - 30, y + h + 60]], INK, 10);
}
function ticketCard(x, y, s, o = {}) {   // plain e-ticket card, no logos
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = o.w || 560, h = o.h || 250;
  card(-w / 2, -h / 2, w, h, 26, '#f4f1e8', 5, 9);
  band(-w / 2, -h / 2, w, 62, 26, o.band || C.yel);
  txt(o.title || 'E-TICKET', -w / 2 + 28, -h / 2 + 33, `800 30px ${MONO}`, INK, 'left');
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(w / 2 - 40 - k * 26, -h / 2 + 31, 7, 0, 7); ctx.fillStyle = INK; ctx.fill(); }
  if (o.rows) o.rows.forEach(([a, b, col], i) => {
    const ry = -h / 2 + 104 + i * 66;
    txt(a, -w / 2 + 30, ry, `700 28px ${MONO}`, hexA(INK, 0.65), 'left');
    if (col) { ctx.font = `800 34px ${SANS}`; const bw = ctx.measureText(b).width + 34; rr(w / 2 - 30 - bw, ry - 26, bw, 52, 26); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); txt(b, w / 2 - 30 - bw / 2, ry + 2, `800 34px ${SANS}`, INK); }
    else txt(b, w / 2 - 30, ry, `800 34px ${SANS}`, INK, 'right');
  });
  ctx.restore();
}
function tteMan(x, y, s, mood = 0) {   // TTE: black coat, white shirt, name badge
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-100, 152); ctx.quadraticCurveTo(-96, 58, 0, 52); ctx.quadraticCurveTo(96, 58, 100, 152); ctx.closePath();
  ctx.fillStyle = '#26233d'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34, 56); ctx.lineTo(0, 120); ctx.lineTo(34, 56); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, 70); ctx.lineTo(8, 70); ctx.lineTo(4, 112); ctx.lineTo(-4, 112); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  rr(40, 84, 44, 24, 5); ctx.fillStyle = C.yel; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  faceX(x, y, s, C.yel, { mood, glasses: true });
}
function tablet(x, y, s, fn) {   // hand-held ticket checking machine
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  card(-70, -100, 140, 200, 18, '#2b3460', 5, 6);
  rr(-56, -84, 112, 150, 10); ctx.fillStyle = C.cyan; ctx.fill();
  if (fn) { ctx.save(); rr(-56, -84, 112, 150, 10); ctx.clip(); fn(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 82, 8, 0, 7); ctx.fillStyle = '#8a90b8'; ctx.fill();
  ctx.restore();
}
function ghost(x, y, s) {   // empty dashed outline of a passenger who didn't come
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.setLineDash([14, 10]); ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-96, 150); ctx.quadraticCurveTo(-92, 58, 0, 52); ctx.quadraticCurveTo(92, 58, 96, 150); ctx.stroke();
  ctx.setLineDash([]);
  txt('?', 0, 6, `800 64px ${SANS}`, '#ffffff');
  ctx.restore();
}
function coin(x, y, r) { disc(x, y, r, C.yel, Math.max(3, r * 0.12)); txt('₹', x, y + r * 0.08, `800 ${Math.round(r * 1.2)}px ${SANS}`, INK); }
function sansadBuilding(x, y, s) {   // generic round colonnade hall with a dome (original drawing)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // dome
  ctx.beginPath(); ctx.ellipse(0, -128, 120, 70, 0, Math.PI, 0); ctx.closePath();
  ctx.save(); ctx.translate(8, 8); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
  ctx.fillStyle = '#f1efe6'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  line([[0, -198], [0, -236]], INK, 6); disc(0, -240, 10, C.yel, 0);
  // drum + roof band
  card(-300, -132, 600, 40, 14, '#e6dcc4', 5, 7);
  // colonnade
  card(-330, -92, 660, 190, 16, '#f1efe6', 6, 10);
  for (let k = 0; k < 11; k++) { const cx = -300 + k * 60; rr(cx - 12, -80, 24, 168, 8); ctx.fillStyle = '#d9cfb4'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
  card(-350, 98, 700, 34, 12, '#d9cfb4', 5, 7);
  ctx.restore();
}


// =====================================================================
// Vande Bharat meal reel scenes
// =====================================================================
window.TOPIC = 'VANDE BHARAT';
function STEPS() { return [[0, 'TICKET + KHAANA'], [LS(1), 'NO FOOD GAYAB'], [LS(3), 'U-TURN']]; }

// waiting-list style passenger face (from wl_coach.js)
const WLC = [C.org, C.cyan, C.pink, C.yel];
function wlFace(x, y, s, i, mood = 0) {   // waiting-list passenger (generic, flat)
  shoulders(x, y, s, ['#8d93b5', '#c98f5a', '#6f86c9', '#9b7bb8'][i % 4]);
  faceX(x, y, s, WLC[i % 4], { mood, hair: i === 2 ? 'bun' : (i === 3 ? 'grey' : undefined) });
}
// ---------- meal helpers (original, flat) ----------
function paratha(x, y, r, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.arc(6, 6, r, 0, 7); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#eab765'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); for (let a = 0; a < 14; a += 0.2) { const rr2 = r * 0.08 * a * 0.62; ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }
  ctx.lineWidth = 4; ctx.strokeStyle = '#b9853d'; ctx.stroke();
  for (let k = 0; k < 7; k++) { const a = hash(k, 2) * 6.28, d = r * (0.25 + 0.6 * hash(k, 5)); ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, r * 0.07, 0, 7); ctx.fillStyle = '#9c6a2c'; ctx.fill(); }
  ctx.restore();
}
function tiffin(x, y, s, open) {   // steel tiffin: two stacked tins + handle; open = 0..1 (lid lifts)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let k = 0; k < 2; k++) card(-120, 20 + k * 96, 240, 90, 20, '#c9ced9', 5, 7);
  for (let k = 0; k < 2; k++) line([[-112, 64 + k * 96], [112, 64 + k * 96]], hexA(INK, 0.25), 4);
  const ly = L(0, -40, eo(open)), lx = L(0, 230, eo(open)), la = L(0, 0.5, eo(open));
  ctx.save(); ctx.translate(-120 + lx, 20 + ly); ctx.rotate(la);
  card(0, -34, 240, 40, 16, '#dfe3ec', 5, 6);
  ctx.beginPath(); ctx.arc(120, -34, 34, Math.PI, 0); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
  ctx.restore();
}
function steam(x, y, t, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  for (let k = 0; k < 3; k++) {
    const u = ((t * 0.8) + k / 3) % 1, sx = x - 50 + k * 50;
    ctx.globalAlpha = a * (1 - u) * Math.min(1, u * 4);
    ctx.beginPath(); ctx.moveTo(sx, y - u * 110);
    ctx.bezierCurveTo(sx + 18, y - 30 - u * 110, sx - 18, y - 60 - u * 110, sx, y - 90 - u * 110);
    ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  }
  ctx.restore();
}
function mealTray(x, y, s, empty) {   // plain foil meal tray seen from above
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (empty) {
    ctx.setLineDash([14, 10]); rr(-90, -55, 180, 110, 18); ctx.lineWidth = 6; ctx.strokeStyle = C.red; ctx.stroke(); ctx.setLineDash([]);
    txt('?', 0, 4, `800 70px ${SANS}`, C.red);
  } else {
    card(-90, -55, 180, 110, 18, '#e9ecf3', 5, 6);
    rr(-76, -42, 84, 84, 12); ctx.fillStyle = '#f4f1e8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    disc(-34, 0, 26, '#eab765', 0);
    rr(16, -42, 60, 38, 10); ctx.fillStyle = C.org; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    rr(16, 4, 60, 38, 10); ctx.fillStyle = C.yel; ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
function pointer(x, y, a, press) {   // white tap pointer (same style as sceneFollow)
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); const ps = press ? 0.82 : 1; ctx.scale(ps, ps);
  ctx.beginPath(); ctx.arc(6, 6, 34, 0, 7); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fillStyle = C.pink; ctx.fill();
  ctx.restore();
}
// booking card with the two catering buttons. o: {noFood: 0..1 visible, gone: 0..1, picked: 'food'|'no', shakeX}
function bookingCard(x, y, s, o) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  card(-360, -190, 720, 380, 32, '#f4f1e8', 5, 10);
  band(-360, -190, 720, 66, 32, C.cyan);
  txt('BOOKING · CATERING', -330, -156, `800 30px ${MONO}`, INK, 'left');
  txt('Khaana chahiye?', 0, -66, `800 44px ${SANS}`, INK);
  // KHAANA button
  const fy = 60;
  card(-320, fy - 60, 300, 120, 30, o.picked === 'food' ? C.yel : '#ffffff', 5, 7);
  txt('KHAANA', -170, fy + 4, `800 42px ${SANS}`, INK);
  if (o.picked === 'food') tickMark(-44, fy - 56, 26, C.grn);
  // NO FOOD button
  const nv = o.noFood == null ? 1 : o.noFood, gone = o.gone || 0;
  if (gone > 0) {
    ctx.save(); ctx.globalAlpha *= gone; ctx.setLineDash([16, 12]); rr(20, fy - 60, 300, 120, 30); ctx.lineWidth = 6; ctx.strokeStyle = hexA(INK, 0.45); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  const vis = nv * (1 - gone);
  if (vis > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, vis * 2); ctx.translate(170 + (o.shakeX || 0), fy); const sc = L(0.6, 1, back(Math.min(1, nv))) * L(1, 0.7, gone); ctx.scale(sc, sc);
    card(-150, -60, 300, 120, 30, o.picked === 'no' ? C.grn : '#ffffff', 5, 7);
    txt('NO FOOD', 0, 4, `800 42px ${SANS}`, INK);
    if (o.picked === 'no') tickMark(126, -56, 26, C.grn);
    ctx.restore();
  }
  ctx.restore();
}
function calDay(x, y, s, top, big, col) {   // small calendar leaf
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  card(-90, -90, 180, 180, 22, '#ffffff', 5, 8);
  band(-90, -90, 180, 54, 22, col);
  txt(top, 0, -62, `800 28px ${MONO}`, INK);
  txt(big, 0, 30, `800 84px ${SANS}`, INK);
  line([[-40, -104], [-40, -76]], INK, 8); line([[40, -104], [40, -76]], INK, 8);
  ctx.restore();
}
function uTurnSign(x, y, s, t) {   // flat green road sign with a white U-turn arrow
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 3) * 0.02);
  card(-150, -150, 300, 300, 40, C.grn, 6, 12);
  const path = () => { ctx.beginPath(); ctx.moveTo(-58, 100); ctx.lineTo(-58, -10); ctx.arc(0, -10, 58, Math.PI, 0); ctx.lineTo(58, 40); };
  path(); ctx.lineWidth = 50; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.stroke();
  path(); ctx.lineWidth = 34; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  const head = () => { ctx.beginPath(); ctx.moveTo(10, 36); ctx.lineTo(106, 36); ctx.lineTo(58, 112); ctx.closePath(); };
  head(); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); head(); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.restore();
}

// ---------- scene 1: ghar ka paratha saath... phir bhi ticket me 240 ka KHAANA ----------
function sceneHook(t) {
  const kS = CK('saath'), kT = CK('phir bhi ticket'), kK = CK('240 ka');
  const worried = t > kK + 0.25 ? 1 : 0;
  const hf = P(t, 0, 0.3);
  if (hf > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, hf * 3);
    const tx = 290 + shake(t, kK + 0.25, 0.45, 7);
    tumFace(tx, 600, 0.95 * L(0.8, 1, back(hf)), worried);
    if (worried) sweat(tx + 64, 540, t);
    ctx.restore();
    chip(290, 400, 'TUM', C.grn, P(t, 0.2, 0.5), { size: 28, h: 54 });
  }
  // tiffin opens, paratha pops up with steam
  const tf = P(t, 0.15, 0.45);
  if (tf > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, tf * 3);
    const op = P(t, kS - 0.35, kS + 0.15);
    const pr = P(t, kS - 0.2, kS + 0.3);
    tiffin(740, 600, 0.9, op);
    if (pr > 0) { paratha(740, L(640, 500, eo(pr)), 92 * back(pr), Math.sin(t * 2) * 0.1); steam(740, 400, t, pr); }
    ctx.restore();
    chip(740, 870, 'GHAR KA PARATHA', C.yel, P(t, kS, kS + 0.3), { size: 26, h: 52 });
  }
  // the ticket slides up; the KHAANA row turns into +₹240
  const kf = P(t, kT - 0.15, kT + 0.3);
  if (kf > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, kf * 3);
    const on = t > kK + 0.1;
    ticketCard(540, L(1300, 1140, eo(kf)), 1.08, { title: 'E-TICKET · VANDE BHARAT', w: 640, h: 270,
      rows: [['SEAT', 'C4 · 32', null], ['KHAANA', on ? '+₹240' : 'NAHI CHAHIYE', on ? C.red : '#d9dcf2']] });
    ctx.restore();
  }
  // coin flies from tum to the ticket
  if (t > kK) {
    const g = P(t, kK, kK + 0.5);
    if (g < 1) coin(L(330, 760, eio(g)), L(720, 1180, eio(g)) - Math.sin(g * Math.PI) * 160, 34);
  }
  stampMark(560, 1345, 'ZABARDASTI!', C.red, P(t, kK + 0.55, kK + 0.8), -0.08, 52);
}

// ---------- scene 2: 39 Vande Bharat me 'No food' option GAYAB ----------
function sceneGayab(t) {
  const t0 = LS(1), kN = CK("'No food' option"), kG = CK('GAYAB');
  const arr = eo(P(t, t0 - 0.2, t0 + 0.9));
  railRun(700, t * 700 * (1 - arr) + arr * 300);
  const tx = L(1700, 980, arr);
  trainSide(tx, 700, 0.8, { cars: 3, kind: 'vb' });
  speedLines(tx - 800, 610, 240, 1 - arr);
  chip(540, 380, '39 VANDE BHARAT', C.yel, P(t, t0 + 0.2, t0 + 0.5), { size: 40, h: 82 });
  chip(540, 470, 'CIRCULAR · 3 DEC 2026', '#ffffff', P(t, t0 + 0.5, t0 + 0.8), { size: 24, h: 48 });
  const bf = P(t, t0 + 0.4, t0 + 0.8);
  if (bf > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, bf * 3);
    bookingCard(540, L(1180, 1080, eo(bf)), 0.95, { picked: t > kG + 0.3 ? 'food' : null, gone: P(t, kG + 0.05, kG + 0.4), shakeX: shake(t, kG - 0.3, 0.35, 9) });
    ctx.restore();
  }
  // pointer tries to tap NO FOOD
  const pa = P(t, kN - 0.2, kN + 0.4);
  const px = L(880, 720, eio(pa)), py = L(1330, 1150, eio(pa));
  pointer(px, py, Math.min(1, pa * 3) * (1 - P(t, kG + 0.3, kG + 0.5)), t > kN + 0.35 && t < kN + 0.55);
  stampMark(700, 1140, 'GAYAB!', C.red, P(t, kG + 0.1, kG + 0.35), -0.16, 70);
}

// ---------- scene 3: Railway bola: 'na' wale baad me khaana maangte ----------
function sceneWhy(t) {
  const t0 = LS(2), kB = CK("'na' wale"), kK = CK('khaana maangte');
  const of = P(t, t0 - 0.05, t0 + 0.3);
  if (of > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, of * 3); clerkMan(260, 560, 0.85 * L(0.8, 1, back(of)), 0); ctx.restore();
    chip(260, 375, 'RAILWAY', C.yel, P(t, t0 + 0.1, t0 + 0.4), { size: 28, h: 54 });
  }
  const pf = P(t, kB - 0.15, kB + 0.2);
  if (pf > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, pf * 3); tumFace(800, 560, 0.85 * L(0.8, 1, back(pf)), 0); ctx.restore();
    chip(800, 375, 'NO FOOD', '#ffffff', P(t, kB, kB + 0.3), { size: 28, h: 54 });
  }
  bubble(800, 800, 'KHAANA?', C.yel, P(t, kK - 0.15, kK + 0.15), 44);
  // pantry: trays ordered in advance, one short
  const cf = P(t, t0 + 0.3, t0 + 0.6);
  if (cf > 0) popAt(540, 1140, cf, () => {
    card(-400, -150, 800, 300, 30, '#f4f1e8', 5, 10);
    band(-400, -150, 800, 62, 30, C.org);
    txt('PANTRY · ORDER PEHLE SE', -370, -118, `800 28px ${MONO}`, INK, 'left');
    for (let k = 0; k < 4; k++) {
      const x = -285 + k * 190, last = k === 3 && t > kK + 0.1;
      if (last) mealTray(x, 40, 0.9, true); else mealTray(x, 40, 0.9, false);
    }
  });
  if (t > kK + 0.1) { ctx.save(); ctx.globalAlpha *= 1; stampMark(820, 1250, 'KAM PAD GAYA', C.red, P(t, kK + 0.3, kK + 0.55), -0.12, 44); ctx.restore(); }
}

// ---------- scene 4: log bhadke... 6 din me U-TURN ----------
function sceneUturn(t) {
  const t0 = LS(3), kD = CK('6 din'), kU = CK('U-TURN');
  const up = eio(P(t, kU - 0.15, kU + 0.25));
  for (let i = 0; i < 3; i++) {
    const f = P(t, t0 - 0.05 + i * 0.15, t0 + 0.25 + i * 0.15); if (f <= 0) continue;
    const x = 220 + i * 320, y = L(580, 540, up) + shake(t, t0 + 0.3 + i * 0.15, 0.5, 6);
    ctx.save(); ctx.globalAlpha *= Math.min(1, f * 3) * L(1, 0.35, up); wlFace(x, y, 0.78 * L(0.8, 1, back(f)), [0, 1, 3][i], 1); ctx.restore();
    chip(x + 72, y - 92, '!!', C.red, P(t, t0 + 0.2 + i * 0.15, t0 + 0.45 + i * 0.15) * L(1, 0.35, up), { size: 34, h: 60, pad: 34 });
  }
  chip(540, 380, 'LOG + MPs: VIRODH', C.red, P(t, t0 + 0.5, t0 + 0.8) * L(1, 0.35, up), { size: 30, h: 60 });
  // calendar: 3 DEC -> 9 DEC
  const cf = P(t, kD - 0.15, kD + 0.2);
  if (cf > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, cf * 3) * (1 - P(t, kU + 0.05, kU + 0.3));
    calDay(250, 960, 0.9 * back(cf), 'DEC', '3', C.red);
    const n = Math.floor(6 * P(t, kD, kD + 0.5));
    for (let k = 0; k < 6; k++) disc(400 + k * 56, 960, 16, k < n ? C.yel : hexA('#ffffff', 0.35), 0);
    const nf = P(t, kD + 0.4, kD + 0.6);
    if (nf > 0) calDay(830, 960, 0.9 * back(nf), 'DEC', '9', C.grn);
    ctx.restore();
    chip(540, 1130, '6 DIN', C.yel, cf * (1 - P(t, kU + 0.05, kU + 0.3)), { size: 34, h: 66 });
  }
  const uf = P(t, kU - 0.05, kU + 0.3);
  if (uf > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, uf * 3); uTurnSign(540, 1010, 1.05 * back(uf), t); ctx.restore();
    stampMark(540, 1280, 'U-TURN!', '#3f9d58', P(t, kU + 0.25, kU + 0.5), -0.1, 64);
  }
}

// ---------- scene 5: 'No food' wapas, paise bache ----------
function sceneWapas(t) {
  const t0 = LS(4), kP = CK('paise bache');
  const bf = P(t, t0 - 0.05, t0 + 0.3);
  if (bf > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, bf * 3);
    bookingCard(540, 610, 0.95 * L(0.85, 1, back(bf)), { noFood: P(t, t0 + 0.15, t0 + 0.5), picked: t > t0 + 0.6 ? 'no' : null });
    ctx.restore();
  }
  pointer(L(920, 800, eio(P(t, t0 + 0.1, t0 + 0.5))), L(1000, 725, eio(P(t, t0 + 0.1, t0 + 0.5))), Math.min(1, P(t, t0, t0 + 0.2) * 3) * (1 - P(t, t0 + 0.8, t0 + 1.0)), t > t0 + 0.5 && t < t0 + 0.7);
  chip(540, 880, 'OPT-OUT WAPAS', C.grn, P(t, t0 + 0.6, t0 + 0.9), { size: 32, h: 64 });
  const pf = P(t, kP - 0.15, kP + 0.2);
  if (pf > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, pf * 3); tumFace(540, 1100, 0.9 * L(0.8, 1, back(pf)), 0); ctx.restore();
    for (let k = 0; k < 3; k++) { const g = P(t, kP + k * 0.1, kP + 0.4 + k * 0.1); if (g > 0) coin(L(540, 330 + k * 210, eo(g)), L(1100, 1000 - (k === 1 ? 60 : 0), eo(g)), 34 * back(Math.min(1, g * 1.4))); }
    chip(540, 1330, 'PAISE BACHE', C.grn, P(t, kP + 0.2, kP + 0.45), { size: 36, h: 72 });
  }
}

function sceneList() {
  const n = TL.lines.length - 1;
  return [[0, LS(1), sceneHook], [LS(1), LS(2), sceneGayab], [LS(2), LS(3), sceneWhy],
          [LS(3), LS(4), sceneUturn], [LS(4), LS(n) - 0.4, sceneWapas],
          [LS(n) - 0.4, END + 0.4, sceneFollow]];
}
function reelBursts(t) {
  burst(t, CK('240 ka') + 0.35, 700, 1180, [C.red, C.org, C.yel], 26, 1.3);
  burst(t, CK('GAYAB') + 0.15, 700, 1140, [C.red, C.org, C.yel], 28, 1.4);
  burst(t, CK('khaana maangte') + 0.35, 750, 1180, [C.org, C.yel, '#ffffff'], 22, 1.2);
  burst(t, CK('U-TURN') + 0.1, 540, 1010, [C.grn, C.yel, '#ffffff'], 32, 1.6);
  burst(t, CK('paise bache') + 0.25, 540, 1100, [C.grn, C.yel, '#ffffff'], 26, 1.3);
  burst(t, END + 0.4, 540, 560, POP, 34, 1.8);
}

(async () => {
  if (document.readyState !== 'complete') await new Promise(r => window.addEventListener('load', r));
  const fonts = [`800 80px Poppins`, `600 28px Poppins`, `500 30px "JetBrains Mono"`, `700 30px "JetBrains Mono"`];
  await Promise.all(fonts.map(f => document.fonts.load(f, 'Aa°→?₹•·≈✓½×—')));
  await document.fonts.ready;
  draw(0);
  window.ready = true;
})();
