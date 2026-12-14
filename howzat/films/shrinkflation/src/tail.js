
// ---------- camera ----------
const gease = u => 0.45 * eio(u) + 0.55 * eo(u);
const sstep = x => { x = clamp(x); return x * x * (3 - 2 * x); };
let CAMOVR = null;
function cam(t) {
  if (CAMOVR) return CAMOVR;
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1], span = b.t - a.t, u0 = span > 1e-6 ? clamp((t - a.t) / span) : 1;
  const u = b.k === 'g' ? gease(u0) : b.k === 'p' ? eo(u0) : eio(u0);
  let x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u);
  if (b.k === 'f') { const p = b.fn(t), w = sstep(u0 / 0.25) * (1 - sstep((u0 - 0.8) / 0.2)); x = lerp(x, p[0], w); y = lerp(y, p[1], w); }
  return { x, y, z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u)), r: lerp(a.r, b.r, u) * Math.PI / 180 };
}
function toScreen(c, x, y) { const dx = (x - c.x) * c.z, dy = (y - c.y) * c.z, cs = Math.cos(c.r), sn = Math.sin(c.r); return [W / 2 + dx * cs - dy * sn, H / 2 + dx * sn + dy * cs]; }
function toWorld(c, X, Y) { const dx = X - W / 2, dy = Y - H / 2, cs = Math.cos(-c.r), sn = Math.sin(-c.r); return [c.x + (dx * cs - dy * sn) / c.z, c.y + (dx * sn + dy * cs) / c.z]; }

// ---------- stylus: on the mark being made; lifts between marks; leaves the frame in long pauses ----------
let NIBS = [];
const OFF = [W + 220, H + 160];
function stylusAt(t) {
  const c = cam(t); let act = null;
  for (const e of NIBS) if (t >= e.t0 && t < e.t0 + e.d) act = e;
  if (act) { const p = act.nib((t - act.t0) / act.d); return { P: toScreen(c, p[0], p[1]), lift: 0 }; }
  let prev = null, next = null;
  for (const e of NIBS) { if (e.t0 + e.d <= t && (!prev || e.t0 + e.d >= prev.t0 + prev.d)) prev = e; if (e.t0 > t && (!next || e.t0 < next.t0)) next = e; }
  const ta = prev ? prev.t0 + prev.d : -9, tb = next ? next.t0 : 1e9, gap = tb - ta;
  const pa = prev ? toScreen(c, ...prev.nib(1)) : OFF, pb = next ? toScreen(c, ...next.nib(0)) : OFF;
  if (gap > 1.1 || !prev || !next) {
    if (prev && t - ta < 0.45) { const u = eio((t - ta) / 0.45); return { P: [lerp(pa[0], OFF[0], u), lerp(pa[1], OFF[1], u)], lift: Math.min(1, u * 2) }; }
    if (next && tb - t < 0.45) { const u = eio(1 - (tb - t) / 0.45); return { P: [lerp(OFF[0], pb[0], u), lerp(OFF[1], pb[1], u)], lift: Math.min(1, (1 - u) * 2) }; }
    return null;
  }
  const u = (t - ta) / gap;
  return { P: [lerp(pa[0], pb[0], eio(u)), lerp(pa[1], pb[1], eio(u))], lift: Math.sin(Math.PI * u) * clamp(gap / 0.3, 0.25, 1) };
}
function drawStylus(t) {
  const n = stylusAt(t); if (!n) return;
  const [X, Y] = n.P, n2 = stylusAt(t + 1 / 60), lean = n2 ? clamp((n2.P[0] - X) * 0.004, -0.06, 0.06) : 0;
  const ang = 0.72 + lean, d = [Math.cos(ang), Math.sin(ang)], nn = [-d[1], d[0]], h0 = 4 + n.lift * 24;
  const P = (s, o) => [X + d[0] * s + nn[0] * o, Y + d[1] * s + nn[1] * o];
  const Lb = 520, rw = 11.5;
  const body = (k = 0) => { const sh = s => [k * (h0 + s * 0.05) * 0.9, k * (h0 + s * 0.05) * 0.35];
    return [[0, 0], [11, -2.4], [42, -rw], [Lb, -rw], [Lb + 8, -rw * 0.6], [Lb + 8, rw * 0.6], [Lb, rw], [42, rw], [11, 2.4]].map(([s, o]) => { const q = P(s, o), e = sh(s); return [q[0] + e[0], q[1] + e[1]]; }); };
  ctx.save();
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(120,98,76,0.16)'; ctx.beginPath(); polyPath(ctx, body(1)); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#fbf8f2'; ctx.beginPath(); polyPath(ctx, body(0)); ctx.fill();
  ctx.fillStyle = '#ebe5da'; ctx.beginPath(); polyPath(ctx, [P(42, 4), P(Lb, 4), P(Lb, rw), P(42, rw)]); ctx.fill();
  ctx.fillStyle = '#ddd6cb'; ctx.beginPath(); polyPath(ctx, [P(11, -2.4), P(42, -rw), P(42, rw), P(11, 2.4)]); ctx.fill();
  ctx.fillStyle = '#4a3f37'; ctx.beginPath(); polyPath(ctx, [P(0, 0), P(11, -2.4), P(11, 2.4)]); ctx.fill();
  ctx.strokeStyle = '#c9bdab'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round'; ctx.beginPath(); polyPath(ctx, body(0)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(...P(42, -rw)); ctx.lineTo(...P(42, rw)); ctx.stroke();
  ctx.restore();
}

// ---------- subtitles: a paper chip (colour-block grammar), Hinglish handwriting, one spoken line at a time ----------
// The chip wipes in left to right with the line; each chunk's words appear as Bunty says them; red keywords in coral.
const SUBF = 64, SUBLH = 74, SUBX = 56, SUBMAX = 930, SUBY = 1548;
const subCache = {};
function subLayout(li) {
  if (subCache[li]) return subCache[li];
  const chunks = VOC.chunks.filter(c => c.line === li);
  ctx.save(); ctx.font = `${SUBF}px CB`;
  const words = []; chunks.forEach((c, ci) => c.text.split(' ').forEach(w => words.push({ w, ci, kw: c.kw && c.col === 'r' && c.kw.split(' ').some(k => w.replace(/[.,!?]/g, '').toLowerCase() === k.toLowerCase()) })));
  const sp = ctx.measureText(' ').width, rows = [[]]; let rw = 0;
  for (const o of words) { o.wd = ctx.measureText(o.w).width; if (rows.at(-1).length && rw + sp + o.wd > SUBMAX) { rows.push([]); rw = 0; } rw += (rows.at(-1).length ? sp : 0) + o.wd; rows.at(-1).push(o); }
  let maxw = 0; rows.forEach((r, ri) => { let x = 0; r.forEach(o => { o.x = x; o.ri = ri; x += o.wd + sp; }); maxw = Math.max(maxw, x - sp); });
  ctx.restore();
  return subCache[li] = { chunks, words, rows: rows.length, maxw };
}
function drawSubs(t) {
  if (!VOC) return;
  const L = VOC.lines; let li = -1;
  for (let i = 0; i < L.length; i++) { const end = i + 1 < L.length ? L[i + 1].s : FULL + 1; if (t >= L[i].s - 0.04 && t < end - 0.04) li = i; }
  if (li < 0) return;
  const lay = subLayout(li), q = L[li], next = li + 1 < L.length ? L[li + 1].s : FULL + 1;
  const fin = clamp((t - (q.s - 0.04)) / 0.2), fout = clamp((next - 0.04 - t) / 0.12);
  const w = lay.maxw + 56, h = lay.rows * SUBLH + 36, x = SUBX, y = SUBY - h / 2;
  ctx.save(); ctx.globalAlpha = fout;
  ctx.beginPath(); ctx.rect(x - 20, y - 20, (w + 40) * eo(fin), h + 44); ctx.clip();
  ctx.fillStyle = '#e4d6bd'; ctx.globalAlpha = fout * 0.8; ctx.beginPath(); ctx.roundRect(x + 10, y + 9, w, h, 12); ctx.fill();
  ctx.fillStyle = '#fbf7ee'; ctx.globalAlpha = fout * 0.96; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.font = `${SUBF}px CB`; ctx.textBaseline = 'alphabetic';
  for (const o of lay.words) {
    const c = lay.chunks[o.ci], a = clamp((t - c.s + 0.02) / 0.12) * fout; if (a <= 0) continue;
    ctx.globalAlpha = a; ctx.fillStyle = o.kw ? C.coral : C.graphite;
    ctx.fillText(o.w, x + 28 + o.x, y + 18 + SUBLH * 0.78 + o.ri * SUBLH);
  }
  ctx.restore();
}
