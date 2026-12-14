
// ---------- cover: the half-air packet and the hook, handwritten on the empty page (Instagram frame 0) ----------
const COVER_T = 3.45;
function drawCoverText() {
  const lines = [['Daam wahi', 104, 0], ['5 rupaye...', 104, 0], ['par maal', 104, 0], ['AADHA?', 150, 1]];
  let y = 712; const x = 548;
  ctx.save(); ctx.textBaseline = 'alphabetic';
  lines.forEach(([s, size, acc], i) => {
    ctx.font = `${size}px CB`; const w = ctx.measureText(s).width;
    if (acc) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = C.mustard; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.moveTo(x - 10, y - size * 0.62); ctx.lineTo(x + w + 14, y - size * 0.66); ctx.lineTo(x + w + 18, y + 12); ctx.lineTo(x - 6, y + 16); ctx.closePath(); ctx.fill();
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
    ctx.fillStyle = C.graphite; ctx.fillText(s, x, y);
    y += i === 1 ? size * 1.28 : size * 1.08;
  });
  // the accent word: a coral pencil capsule
  ctx.font = '84px CB'; const pw = ctx.measureText('TRICK!').width, px = x + 4, py = y + 4;
  ctx.fillStyle = '#f6c9b8'; ctx.beginPath(); ctx.roundRect(px + 9, py - 70 + 8, pw + 56, 104, 52); ctx.fill();
  ctx.strokeStyle = C.coral; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(px, py - 70, pw + 56, 104, 52); ctx.stroke();
  ctx.fillStyle = C.coral; ctx.fillText('TRICK!', px + 28, py + 10);
  ctx.restore();
}

// ---------- render ----------
window.DUR = TO - FROM;
function renderFull(t) {
  const c = cam(t);
  renderMarks(t);
  const [x0, y0, w, h] = composite(c);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(1, 0, 0, 1, W / 2, H / 2); ctx.rotate(c.r); ctx.scale(c.z / S, c.z / S); ctx.translate(-(c.x - X0) * S, -(c.y - Y0) * S);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(WC, x0, y0, w, h, x0, y0, w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const d of DYN) if (t >= d.t0 && t < d.t1) d.draw(t, c);
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.75);
  g.addColorStop(0, 'rgba(120,100,80,0)'); g.addColorStop(1, 'rgba(120,100,80,0.10)');
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  if (COVER) { drawCoverText(); return; }
  if (CLEAN) return;
  drawStylus(t);
  drawSubs(t);
}
window.render = t => { if (COVER) { CAMOVR = { x: 540, y: 800, z: 1.16, r: 0 }; return renderFull(COVER_T); } renderFull(FROM + t); };
window.CAMAT = cam;

// every on-canvas text with its screen box, for readcheck (subtitles are checked from their timings)
window.TEXTS = t => {
  t += FROM; const c = cam(t), out = [];
  EL.forEach((e, i) => { if (e.kind !== 'write' || t < e.t0) return; const [a, b, cc, d] = e.T.box;
    const cs = [[a, b], [cc, b], [a, d], [cc, d]].map(([x, y]) => toScreen(c, x, y)), bb = bbox(cs);
    out.push({ id: 'txt' + i, text: e.T.s, x0: bb[0], y0: bb[1], x1: bb[2], y1: bb[3] }); });
  return out;
};

async function boot() {
  GLY = await (await fetch('glyphs.json')).json();
  VOC = await (await fetch('timings.json')).json();
  await Promise.all([['CB', 'Ag₹'], ['CM', 'Ag₹']].map(([f, s]) => document.fonts.load(`40px ${f}`, s)));
  buildGrain();
  CACHE = mkTarget(); WORK = mkTarget(); TG = CACHE;
  buildPage();
  NIBS = EL.filter(e => e.nib);
  const ev = [];
  for (const e of EL) { if (e.kind === 'occ' || e.kind === 'none') continue; const tm = e.t0 + e.d / 2, c = cam(tm), p = e.nib ? e.nib(0.5) : e.wx;
    ev.push({ t: e.t0, type: e.kind, d: e.d, pan: clamp(toScreen(c, p[0], p[1])[0] / W * 2 - 1, -1, 1) }); }
  NIBS.forEach((e, i) => { const prev = NIBS.slice(0, i).reduce((m, q) => Math.max(m, q.t0 + q.d), -1); if (e.t0 - prev > 0.1) { const c = cam(e.t0), p = e.nib(0); ev.push({ t: e.t0, type: 'tap', d: 0, pan: clamp(toScreen(c, p[0], p[1])[0] / W * 2 - 1, -1, 1) }); } });
  ev.push(...SFX, { t: CUE.done, type: 'done', d: 0, pan: 0 });
  window.EV = ev.filter(e => e.t >= FROM && e.t < TO).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4), d: +e.d.toFixed(4), pan: +e.pan.toFixed(3) }));
  window.CUE = CUE;
  window.READY = true;
}
boot();
</script>
</body></html>
