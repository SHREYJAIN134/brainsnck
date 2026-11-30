window.BG = '#4a4878';
// "Train me biscuit diya... chor pakde kaise gaye?" (Biscuit Gang) — 1080x1920, synced to window.TL (helpers from maps.js + chain_pull.js + ticket_dalal.js)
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
window.TOPIC = 'Biscuit Gang';
function STEPS() { return [[0, 'BISCUIT TRAP'], [LS(2), 'NEEND KI DAWA'], [LS(3), 'CCTV TRAIL'], [LS(5), 'PAKDE GAYE']]; }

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
function biscuitPack(x, y, s, rot = 0) {   // plain biscuit packet, no brand
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  hardShadow(-90, -52, 180, 104, 18, 7);
  rr(-90, -52, 180, 104, 18); ctx.fillStyle = C.yel; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = C.red; ctx.fillRect(-87, -14, 174, 28); line([[-87, -14], [87, -14]], INK, 3); line([[-87, 14], [87, 14]], INK, 3);
  for (const bx of [-50, 0, 50]) disc(bx, -32, 13, C.org, 0);
  txt('BISCUIT', 0, 1, `700 22px ${MONO}`, '#ffffff');
  ctx.restore();
}
function biscuitRound(x, y, r) {   // one round biscuit
  disc(x, y, r, '#e9b46a', Math.max(4, r * 0.06));
  ctx.beginPath(); ctx.arc(x, y, r * 0.84, 0, 7); ctx.lineWidth = Math.max(3, r * 0.03); ctx.setLineDash([r * 0.12, r * 0.1]); ctx.strokeStyle = hexA(INK, 0.5); ctx.stroke(); ctx.setLineDash([]);
  for (let k = 0; k < 7; k++) { const a = k * 0.9, d = r * (k ? 0.5 : 0); ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.06, 0, 7); ctx.fillStyle = hexA(INK, 0.6); ctx.fill(); }
}
function pill(x, y, s, rot) {   // flat capsule: red half + white half
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-40 + 5, -17 + 5, 80, 34, 17); ctx.fillStyle = INK; ctx.fill();
  ctx.save(); rr(-40, -17, 80, 34, 17); ctx.clip(); ctx.fillStyle = C.pink; ctx.fillRect(-40, -17, 40, 34); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, -17, 40, 34); ctx.restore();
  rr(-40, -17, 80, 34, 17); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); line([[0, -17], [0, 17]], INK, 3);
  ctx.restore();
}
function itemIcon(kind, x, y, s, gone) {   // phone / laptop / paise cards; gone = dashed empty outline
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const shape = () => {
    if (kind === 'phone') rr(-52, -88, 104, 176, 18);
    else if (kind === 'laptop') { ctx.beginPath(); ctx.roundRect(-100, -76, 200, 124, 14); ctx.roundRect(-124, 48, 248, 26, 10); }
    else rr(-100, -60, 200, 120, 18);
  };
  if (gone) {
    shape(); ctx.setLineDash([16, 12]); ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.setLineDash([]);
  } else {
    ctx.save(); ctx.translate(7, 7); shape(); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
    shape(); ctx.fillStyle = kind === 'paise' ? C.grn : '#eef0f8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    if (kind === 'phone') { rr(-40, -72, 80, 136, 10); ctx.fillStyle = C.cyan; ctx.fill(); }
    if (kind === 'laptop') { rr(-86, -62, 172, 96, 8); ctx.fillStyle = C.cyan; ctx.fill(); }
    if (kind === 'paise') { disc(0, 0, 38, '#ffffff', 0); txt('₹', 0, 3, `800 52px ${SANS}`, INK); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(-86, -46, 172, 92); }
  }
  ctx.restore();
}
function camIcon(x, y, s, on) {   // CCTV camera on a pole
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -34]], INK, 6);
  ctx.save(); ctx.translate(0, -48); ctx.rotate(0.25);
  rr(-34 + 4, -16 + 4, 68, 32, 8); ctx.fillStyle = INK; ctx.fill();
  rr(-34, -16, 68, 32, 8); ctx.fillStyle = on ? C.yel : '#eef0f8'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(34, 0, 9, 0, 7); ctx.fillStyle = on ? C.red : '#5b6290'; ctx.fill(); ctx.stroke();
  ctx.restore(); ctx.restore();
}
function monitorStatic(x, y, w, h, t, seed) {   // small CCTV monitor with moving scan bars
  card(x, y, w, h, 18, '#1f2647', 5, 7);
  ctx.save(); rr(x + 10, y + 10, w - 20, h - 20, 10); ctx.clip();
  ctx.fillStyle = '#2b3460'; ctx.fillRect(x, y, w, h);
  for (let k = 0; k < 6; k++) { const py = y + 20 + k * 24 + ((t * 40 + seed * 30) % 24); ctx.fillStyle = hexA('#ffffff', 0.06 + 0.05 * hash(k, seed)); ctx.fillRect(x + 10, py, w - 20, 8); }
  for (let k = 0; k < 4; k++) person(x + 50 + k * ((w - 100) / 3), y + h - 48 + 6 * Math.sin(t * 3 + k + seed), 18, '#9aa1c4');
  ctx.restore();
  if (Math.floor(t * 2.5 + seed) % 2 === 0) { ctx.beginPath(); ctx.arc(x + w - 26, y + 24, 8, 0, 7); ctx.fillStyle = C.red; ctx.fill(); }
}
function lodgeHouse(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  card(-150, -110, 300, 240, 16, C.purple, 6, 9);
  ctx.beginPath(); ctx.moveTo(-180, -104); ctx.lineTo(0, -210); ctx.lineTo(180, -104); ctx.closePath();
  ctx.save(); ctx.translate(8, 8); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
  ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  rr(-90, -150, 180, 44, 10); ctx.fillStyle = C.yel; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  txt('LODGE', 0, -127, `800 30px ${SANS}`, INK);
  for (const [wx, wy] of [[-110, -76], [30, -76], [-110, 4], [30, 4]]) { rr(wx, wy, 80, 56, 8); ctx.fillStyle = '#fff3c4'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
  rr(-30, 66, 60, 64, 6); ctx.fillStyle = '#2a2740'; ctx.fill(); ctx.stroke();
  ctx.restore();
}
function ping(x, y, t, a, col) {
  if (a <= 0) return;
  for (let k = 0; k < 2; k++) {
    const u = ((t * 1.3) + k / 2) % 1;
    ctx.beginPath(); ctx.arc(x, y, 20 + 70 * u, 0, 7); ctx.lineWidth = 6; ctx.strokeStyle = hexA(col, a * (1 - u)); ctx.stroke();
  }
}

// compartment card used by the first two scenes
function compartment(t, wakeF) {
  card(80, 350, 920, 1010, 44, C.box, 6, 12);
  // window with the night outside sliding past
  ctx.save(); rr(250, 410, 580, 250, 26); ctx.fillStyle = '#26305a'; ctx.fill(); ctx.clip();
  ctx.beginPath(); ctx.arc(720, 470, 28, 0, 7); ctx.fillStyle = '#fff3c4'; ctx.fill();
  for (let k = 0; k < 4; k++) {
    const x = ((k * 230 - t * 520) % 920 + 920) % 920 + 160;
    line([[x, 660], [x, 520]], hexA('#ffffff', 0.35), 8); line([[x - 30, 530], [x + 30, 530]], hexA('#ffffff', 0.35), 6);
  }
  for (let k = 0; k < 6; k++) { const x = ((k * 170 - t * 300) % 1020 + 1020) % 1020 + 150; ctx.beginPath(); ctx.moveTo(x - 60, 662); ctx.lineTo(x, 610 - 30 * hash(k, 2)); ctx.lineTo(x + 60, 662); ctx.fillStyle = '#3b4a7a'; ctx.fill(); }
  ctx.restore();
  rr(250, 410, 580, 250, 26); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  line([[540, 410], [540, 660]], INK, 5);
  // two facing seats
  bunk(120, 1060, 330, 120, '', '#6d78b0');
  bunk(630, 1060, 330, 120, '', '#6d78b0');
  bunk(120, 930, 70, 250, '', '#5a6499');
  bunk(890, 930, 70, 250, '', '#5a6499');
}

// ---------- scene 1: anjaan ne biscuit diya ----------
function sceneHook(t) {
  const kA = CK('anjaan'), kB = CK('biscuit');
  const sway = Math.sin(t * 9) * 2;
  ctx.save(); ctx.translate(0, sway);
  compartment(t, 0);
  tumFace(285, 860, 0.95, 0);
  chip(285, 1235, 'TUM', C.grn, P(t, 0.15, 0.45), { size: 28, h: 56 });
  const sf = P(t, kA - 0.15, kA + 0.2);
  if (sf > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, sf * 3); stranger(795, 860, 0.95 * L(0.85, 1, back(sf)), 0); ctx.restore(); }
  chip(795, 1235, 'ANJAAN', C.red, P(t, kA, kA + 0.3), { size: 28, h: 56 });
  ctx.restore();
  // the packet travels from the stranger to tum
  const pf = P(t, kB - 0.2, kB + 0.1), mv = eio(P(t, kB + 0.05, kB + 0.75));
  if (pf > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, pf * 3);
    biscuitPack(L(720, 470, mv), L(1000, 960, mv) + sway, L(0.6, 1.05, back(pf)), L(0.2, -0.12, mv));
    ctx.restore();
  }
  bubble(760, 735, 'LO, KHAO!', C.yel, P(t, kB, kB + 0.3), 40);
}

// ---------- scene 2: aankh khuli... sab GAYAB ----------
function sceneWake(t) {
  const t0 = LS(1), kA = CK('Aankh'), kP = CK('phone, laptop'), kM = CK('paise'), kG = CK('GAYAB!');
  const open = t > kA + 0.45;
  const sh = shake(t, kG, 0.5, 12);
  ctx.save(); ctx.translate(sh, 0);
  card(80, 350, 920, 1010, 44, C.box, 6, 12);
  sleepFace(540, 640, 1.35, open);
  zzz(640, 510, t, 1 - P(t, kA + 0.3, kA + 0.5));
  if (open) chip(540, 395, 'SUBAH...', '#ffffff', P(t, kA + 0.45, kA + 0.7), { size: 28, h: 56 });
  // the things he had, then they are gone
  const items = [['phone', 230, kP], ['laptop', 540, kP + 0.35], ['paise', 850, kM]];
  const gone = t > kG;
  items.forEach(([k, x, ts], i) => {
    const f = P(t, ts, ts + 0.3); if (f <= 0) return;
    ctx.save(); ctx.globalAlpha *= Math.min(1, f * 3);
    const y = 1040;
    if (!gone) itemIcon(k, x, y, L(0.7, 0.95, back(f)), false);
    else {
      const g = P(t, kG + i * 0.07, kG + 0.3 + i * 0.07);
      ctx.save(); ctx.globalAlpha *= 1 - g; itemIcon(k, x, y - 120 * eo(g), 0.95 * (1 - 0.4 * g), false); ctx.restore();
      ctx.save(); ctx.globalAlpha *= g; itemIcon(k, x, y, 0.95, true); ctx.restore();
      if (g > 0.3) crossMark(x + 70, y - 70, 32 * back(P(t, kG + 0.1 + i * 0.07, kG + 0.35 + i * 0.07)), C.red);
    }
    ctx.restore();
  });
  ctx.restore();
  stampMark(540, 1240, 'GAYAB!', C.red, P(t, kG + 0.05, kG + 0.3), -0.1, 70);
}

// ---------- scene 3: biscuit me neend ki dawa ----------
function sceneDawa(t) {
  const t0 = LS(2), kN = CK('neend');
  const f = P(t, t0, t0 + 0.35), br = eio(P(t, kN - 0.15, kN + 0.35));
  const cx = 540, cy = 830, r = 230;
  ctx.save(); ctx.globalAlpha *= Math.min(1, f * 2.5);
  // the biscuit splits in two halves
  const s = L(0.6, 1, back(f));
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(cx + side * 140 * br, cy); ctx.rotate(side * 0.16 * br); ctx.scale(s, s);
    ctx.beginPath(); if (side < 0) ctx.rect(-r - 40, -r - 40, r + 40 + (br > 0 ? 0 : 1), 2 * r + 80); else ctx.rect(0, -r - 40, r + 40, 2 * r + 80); ctx.clip();
    biscuitRound(0, 0, r);
    ctx.restore();
  }
  ctx.restore();
  // pills fall out of the crack
  const pf = P(t, kN, kN + 0.4);
  if (pf > 0) {
    [[-20, -110, 0.5, 0], [30, 0, -0.4, 0.08], [-10, 110, 0.9, 0.16]].forEach(([dx, dy, rot, d]) => {
      const g = P(t, kN + d, kN + d + 0.35); if (g <= 0) return;
      ctx.save(); ctx.globalAlpha *= Math.min(1, g * 3); pill(cx + dx, cy + dy, 1.5 * back(g), rot + Math.sin(t * 3 + d * 20) * 0.08); ctx.restore();
    });
  }
  zzz(cx + 60, cy - 220, t, P(t, kN + 0.3, kN + 0.6));
  chip(540, 470, 'BISCUIT', C.yel, P(t, t0 + 0.05, t0 + 0.35), { size: 34, h: 70 });
  chip(540, 1200, 'NEEND KI DAWA', C.red, P(t, kN + 0.15, kN + 0.45), { size: 42, h: 86 });
}

// ---------- scene 4: RPF ne station-station CCTV khangala ----------
const RTE = { y: 760, x0: 150, x1: 930 };
const STN = [[150, 'MANGALURU'], [345, ''], [540, ''], [735, 'KOZHIKODE'], [930, 'TIRUR']];
function sceneCCTV(t) {
  const t0 = LS(3), kS = CK('station-station'), kC = CK('CCTV');
  const rf = P(t, t0 + 0.1, t0 + 0.4);
  ctx.save(); ctx.globalAlpha *= Math.min(1, rf * 3); rpfMan(190, 470, 0.85 * L(0.8, 1, back(rf)), 0); ctx.restore();
  bubble(620, 470, 'CCTV DIKHAO!', C.yel, P(t, t0 + 0.35, t0 + 0.65), 40);
  // route with stations and cameras
  const lf = eo(P(t, kS - 0.2, kS + 0.4));
  if (lf > 0) {
    line([[RTE.x0, RTE.y], [L(RTE.x0, RTE.x1, lf), RTE.y]], INK, 14);
    line([[RTE.x0, RTE.y], [L(RTE.x0, RTE.x1, lf), RTE.y]], '#ffffff', 6, [18, 14]);
  }
  const scan = P(t, kS, kC + 1.2), sx = L(RTE.x0, RTE.x1, eio(scan));
  STN.forEach(([x, name], i) => {
    const sf = P(t, kS - 0.2 + i * 0.1, kS + 0.1 + i * 0.1); if (sf <= 0) return;
    const on = scan > 0 && sx >= x - 4;
    ctx.save(); ctx.globalAlpha *= Math.min(1, sf * 3);
    disc(x, RTE.y, 20 * back(sf), on ? C.yel : '#eef0f8', 4);
    camIcon(x, RTE.y - 40, 0.95, on);
    if (name) txt(name, x, RTE.y + 56, `700 ${name.length > 7 ? 22 : 24}px ${MONO}`, '#ffffff');
    ctx.restore();
  });
  if (scan > 0 && scan < 1) { ping(sx, RTE.y, t, 1, C.yel); disc(sx, RTE.y, 14, C.red, 3); }
  // wall of monitors
  const mf = P(t, kC - 0.1, kC + 0.3);
  if (mf > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, mf * 3); ctx.translate(0, L(50, 0, eo(mf)));
    for (let k = 0; k < 4; k++) monitorStatic(130 + (k % 2) * 430, 900 + Math.floor(k / 2) * 210, 390, 180, t, k);
    ctx.restore();
  }
}

// ---------- scene 5: Kozhikode pe teen chehre ----------
function sceneFaces(t) {
  const t0 = LS(4), kT = CK('teen chehre'), kD = CK('dikhe');
  const f = P(t, t0, t0 + 0.3);
  ctx.save(); ctx.globalAlpha *= Math.min(1, f * 3);
  ctx.translate(540, 820); const s = L(0.9, 1, back(f)); ctx.scale(s, s); ctx.translate(-540, -820);
  card(110, 420, 860, 780, 36, '#1f2647', 6, 12);
  ctx.save(); rr(130, 440, 820, 740, 24); ctx.clip();
  ctx.fillStyle = '#2b3460'; ctx.fillRect(130, 440, 820, 740);
  // platform edge + crowd
  ctx.fillStyle = '#3a4478'; ctx.fillRect(130, 1010, 820, 170); line([[130, 1010], [950, 1010]], hexA('#ffffff', 0.4), 6);
  for (let k = 0; k < 9; k++) person(170 + k * 92, 930 + 30 * hash(k, 5) + 4 * Math.sin(t * 2 + k), 30, '#8a90b8');
  const sus = [[300, 770], [540, 800], [780, 760]];
  sus.forEach(([x, y], i) => { faceX(x, y, 0.7, C.org, { mood: 0 }); });
  // scan line
  const sy = 440 + ((t * 420) % 740); ctx.fillStyle = hexA('#ffffff', 0.12); ctx.fillRect(130, sy, 820, 14);
  ctx.restore();
  txt('CAM 07 · KOZHIKODE STN', 160, 476, `700 24px ${MONO}`, '#ffffff', 'left');
  if (Math.floor(t * 2.5) % 2 === 0) { ctx.beginPath(); ctx.arc(860, 476, 10, 0, 7); ctx.fillStyle = C.red; ctx.fill(); }
  txt('REC', 900, 477, `700 22px ${MONO}`, '#ffffff');
  // red boxes lock on the three faces
  sus.forEach(([x, y], i) => {
    const g = P(t, kT + i * 0.2, kT + i * 0.2 + 0.25); if (g <= 0) return;
    const lock = P(t, kD, kD + 0.25), sz = L(170, 120, eo(g)) + 10 * (1 - lock) * Math.sin(t * 20);
    ctx.save(); ctx.globalAlpha *= Math.min(1, g * 3);
    ctx.lineWidth = L(6, 10, lock); ctx.strokeStyle = C.red; ctx.strokeRect(x - sz / 2, y - sz / 2, sz, sz);
    rr(x - 22, y - sz / 2 - 46, 44, 40, 10); ctx.fillStyle = C.red; ctx.fill(); txt(String(i + 1), x, y - sz / 2 - 25, `800 28px ${SANS}`, INK);
    ctx.restore();
  });
  ctx.restore();
  chip(540, 1290, 'TEEN CHEHRE', C.red, P(t, kD - 0.05, kD + 0.25), { size: 40, h: 84 });
}

// ---------- scene 6: lodge se number... teeno pakde gaye ----------
function sceneCaught(t) {
  const t0 = LS(5), kN = CK('number'), kT = CK('teeno'), kP = CK('pakde');
  const lf = P(t, t0, t0 + 0.3);
  const kA = kT - 0.3;   // the three show up a little before "teeno"
  const up = eio(P(t, kA - 0.15, kA + 0.25));   // lodge part slides up and shrinks when the arrest comes
  ctx.save(); ctx.translate(0, L(0, -150, up));
  ctx.save(); ctx.globalAlpha *= Math.min(1, lf * 3) * L(1, 0.0, P(t, kA + 0.1, kA + 0.35)); lodgeHouse(300, 760, L(0.8, 1, back(lf))); ctx.restore();
  // number slip from the lodge register
  const nf = P(t, kN - 0.05, kN + 0.3);
  if (nf > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, nf * 3) * L(1, 0.0, P(t, kA + 0.1, kA + 0.35));
    line([[430, 700], [L(430, 640, eo(nf)), 700]], '#ffffff', 6, [14, 12]);
    popAt(780, 700, nf, () => {
      card(-170, -70, 340, 140, 24, '#eef0f8', 5, 8);
      disc(-112, 0, 34, C.grn, 0);
      ctx.save(); ctx.translate(-112, 0); ctx.rotate(-0.6); rr(-10, -22, 20, 44, 8); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
      txt('98XXX', 40, -18, `800 40px ${MONO}`, INK); txt('XXXXX', 40, 26, `800 40px ${MONO}`, INK);
    });
    ping(780, 700, t, P(t, kN + 0.4, kN + 0.7), C.grn);
    chip(780, 830, 'TRACK!', C.grn, P(t, kN + 0.4, kN + 0.7), { size: 30, h: 60 });
    ctx.restore();
  }
  ctx.restore();
  // three of them, then the bars
  const kB = kT + 0.05;   // bars slam on "teeno"
  const caught = t > kB + 0.15;
  const row = [230, 540, 850];
  row.forEach((x, i) => {
    const ff = P(t, kA + i * 0.08, kA + 0.3 + i * 0.08); if (ff <= 0) return;
    ctx.save(); ctx.globalAlpha *= Math.min(1, ff * 3); stranger(x, 880, 0.85 * back(ff), caught ? 1 : 0); ctx.restore();
  });
  const bf = P(t, kB - 0.12, kB + 0.18);
  if (bf > 0) {
    const y = L(-300, 900, eo(bf)) + (bf >= 1 ? -Math.sin(P(t, kB + 0.18, kB + 0.5) * Math.PI) * 16 : 0);
    jailBars(540 + shake(t, kB + 0.18, 0.4, 8), y, 900, 330, 1);
  }
  stampMark(540, 1190, 'PAKDE GAYE!', C.grn, P(t, kP - 0.05, kP + 0.2), -0.08, 64);
}

function sceneList() {
  const n = TL.lines.length - 1;
  return [[0, LS(1), sceneHook], [LS(1), LS(2), sceneWake], [LS(2), LS(3), sceneDawa],
          [LS(3), LS(4), sceneCCTV], [LS(4), LS(5), sceneFaces], [LS(5), LS(n) - 0.4, sceneCaught],
          [LS(n) - 0.4, END + 0.4, sceneFollow]];
}
function reelBursts(t) {
  burst(t, CK('biscuit') + 0.75, 470, 960, [C.yel, C.org, '#ffffff'], 20, 1.0);
  burst(t, CK('GAYAB!') + 0.1, 540, 1240, [C.red, C.org, C.yel], 30, 1.5);
  burst(t, CK('neend') + 0.2, 540, 830, [C.pink, '#ffffff', C.yel], 26, 1.3);
  burst(t, CK('dikhe') + 0.1, 540, 800, [C.red, C.org, '#ffffff'], 26, 1.3);
  burst(t, CK('pakde') + 0.15, 540, 1190, [C.grn, C.yel, '#ffffff'], 30, 1.5);
  burst(t, END + 0.4, 540, 560, POP, 34, 1.8);
}

(async () => {
  if (document.readyState !== 'complete') await new Promise(r => window.addEventListener('load', r));
  const fonts = [`800 80px Poppins`, `600 28px Poppins`, `500 30px "JetBrains Mono"`, `700 30px "JetBrains Mono"`];
  await Promise.all(fonts.map(f => document.fonts.load(f, 'Aa°→?₹•·≈✓')));
  await document.fonts.ready;
  draw(0);
  window.ready = true;
})();
