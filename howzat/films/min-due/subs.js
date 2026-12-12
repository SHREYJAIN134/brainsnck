// Text is written, like the line: Caveat handwriting, warm ink, no box, a paper-coloured halo behind it.
// Subtitles: one spoken line at a time, written on chunk by chunk as Bunty says it (Hinglish), centred low in the frame.
// Labels: numbers written on the paper beside the drawing (world space, they move with the camera and stay).
import { clamp, ss } from '/core/lib.js';
const INK = 'rgba(29,26,23,';
const PAPER = 'rgba(244,239,228,';

function halo(ctx, text, x, y, w, a = 0.92) {
  ctx.save(); ctx.strokeStyle = PAPER + a + ')'; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.filter = 'blur(4px)';
  ctx.strokeText(text, x, y); ctx.restore();
}

// lay out one line into rows of words; returns [{word, chunk, x, y, w}]
const cache = new Map();
function layout(ctx, v, W, size, maxW, y0, lh) {
  const key = v.i + ':' + size; if (cache.has(key)) return cache.get(key);
  ctx.font = `700 ${size}px Caveat`;
  const words = [];
  v.chunks.forEach((c, ci) => c[2].split(' ').forEach(w => words.push({ word: w, chunk: ci })));
  const sp = ctx.measureText(' ').width;
  const rows = [[]]; let rw = 0;
  for (const w of words) {
    w.w = ctx.measureText(w.word).width;
    if (rows.at(-1).length && rw + sp + w.w > maxW) { rows.push([]); rw = 0; }
    rw += (rows.at(-1).length ? sp : 0) + w.w; rows.at(-1).push(w);
  }
  rows.forEach((r, ri) => {
    const tw = r.reduce((a, w) => a + w.w, 0) + sp * (r.length - 1); let x = W / 2 - tw / 2;
    r.forEach(w => { w.x = x; w.y = y0 + ri * lh - (rows.length - 1) * lh / 2; x += w.w + sp; });
  });
  const out = rows.flat(); cache.set(key, out); return out;
}

export function subtitles(ctx, VO, t, W, H) {
  const size = 72, y0 = 1530, lh = 82;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  VO.forEach((v, vi) => {
    const next = VO[vi + 1];
    const tEnd = next ? next.t0 : 99;
    if (t < v.t0 - 0.02 || t > tEnd + 0.05) return;
    const fade = 1 - clamp((t - (tEnd - 0.12)) / 0.15);
    const words = layout(ctx, v, W, size, 900, y0, lh);
    ctx.font = `700 ${size}px Caveat`;
    v.chunks.forEach((c, ci) => {
      const cw = words.filter(w => w.chunk === ci); if (!cw.length) return;
      const dur = Math.min(Math.max(0.18, c[1] - c[0]) * 0.8, 0.16 + c[2].length * 0.03);
      const tot = cw.reduce((a, w) => a + w.word.length + 1, 0); let acc = 0;
      for (const w of cw) {
        const s0 = c[0] + dur * acc / tot, s1 = c[0] + dur * (acc + w.word.length + 1) / tot; acc += w.word.length + 1;
        const u = clamp((t - s0) / Math.max(0.05, s1 - s0)); if (u <= 0) continue;
        ctx.save(); ctx.globalAlpha = fade;
        ctx.beginPath(); ctx.rect(w.x - 20, w.y - size * 1.1, (w.w + 40) * ss(u), size * 1.6); ctx.clip();
        halo(ctx, w.word, w.x, w.y, 16);
        ctx.fillStyle = INK + '0.88)'; ctx.fillText(w.word, w.x, w.y);
        ctx.restore();
      }
    });
  });
  ctx.restore();
}

// world-space label, written on left to right over `wd` seconds
export function label(ctx, cam, W, H, L, t, opt = {}) {
  if (t < L.t0) return;
  const c = Math.cos(-cam.r), s = Math.sin(-cam.r), k = cam.k;
  ctx.save();
  ctx.setTransform(c * k, s * k, -s * k, c * k, W / 2 - (c * cam.cx - s * cam.cy) * k, H / 2 - (s * cam.cx + c * cam.cy) * k);
  const font = opt.font || `700 ${L.size}px Caveat`;
  ctx.font = font; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const w = ctx.measureText(L.text).width;
  const x = L.align === 'right' ? L.x - w : L.align === 'center' ? L.x - w / 2 : L.x;
  const wd = opt.wd ?? Math.min(0.9, 0.25 + L.text.length * 0.04);
  const u = ss(clamp((t - L.t0) / wd));
  ctx.beginPath(); ctx.rect(x - L.size * .3, L.y - L.size * 1.2, (w + L.size * .6) * u, L.size * 1.8); ctx.clip();
  halo(ctx, L.text, x, L.y, L.size * 0.32);
  ctx.fillStyle = INK + (opt.alpha ?? 0.86) + ')'; ctx.fillText(L.text, x, L.y);
  ctx.restore();
}
