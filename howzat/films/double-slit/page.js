// The page: an electron gun, a wall with two slits and a screen (top); the same with a detector (below); the rule; follow.
// Yellow = what the electron's wave does (the stripes, "DONO"). World units: 1080 wide, the finished page runs y 360–1760.
// Times are Bunty's chunk starts (timings.json): 0.10 do darwaaze · 1.35 ek electron · 2.49 kis se · 3.60 ek-ek · 4.81 dhaariyan ·
// 6.33 wave ban ke · 7.54 DONO · 8.76 detector · 9.93 kis se gaya · 10.78 gaayab · 12.09 do patti · 13.58 naapna · 15.57 quantum ·
// 17.30 follow
const CUE = { wall: 0.1, gun: 1.38, paths: 2.52, dots: 3.62, stripes: 4.84, waves: 6.36, dono: 7.56, down: 8.6, det: 8.8, path2: 9.96,
  gone: 10.8, bars: 11.2, patti: 12.12, rule: 13.6, page: 15.4, handle: 15.6, box: 16.3, tick: 17.48, end: 19.7 };

// ---------- shapes ----------
const WX = 430, WW = 40;                                     // the wall: x 430–470
const SA = [600, 640], SB = [700, 740];                      // top setup: the two slits (y ranges)
const SCR = { x: 820, y: 450, w: 40, h: 440 };               // top screen
const STRIPES = [[520, 52], [596, 96], [672, 132], [748, 96], [824, 52]];   // y and length of each bright band (centre brightest)
const DY = 540;                                              // the lower setup = the top one moved down by DY
const pen = (pts, w, t0, d, o = {}) => INK_(pts, { w, amp: 1.6, ...o }, t0, d);
function wall(dy, t0) {
  const segs = [[470 + dy, SA[0] + dy], [SA[1] + dy, SB[0] + dy], [SB[1] + dy, 870 + dy]];
  segs.forEach(([a, b], i) => { const p = rrect(WX, a, WW, b - a, 6); FILL(p, t0 + i * 0.08); MRK([p], { col: GRYD, w: 18 }, t0 + 0.2 + i * 0.05, 0.08); pen(p, 3, t0 + i * 0.08, 0.12, { closed: true, amp: 0.8 }); });
  return t0 + 0.4;
}
function screen(dy, t0) {
  const p = rrect(SCR.x, SCR.y + dy, SCR.w, SCR.h - (dy ? 60 : 0), 8);
  dropShadow(p, 9, 10, t0 + 0.2, 0.08, { w: 14 });
  FILL(p, t0); MRK([p], { col: GRY, w: 20 }, t0 + 0.14, 0.12); return pen(p, 3.2, t0, 0.2, { closed: true });
}
function gun(t0) {
  const b = rrect(80, 600, 130, 90, 14), nz = [[210, 628], [246, 634], [246, 656], [210, 662]];
  dropShadow(b, 9, 10, t0 + 0.3, 0.08, { w: 14 });
  FILL(b, t0); MRK([b], { col: GRY, w: 20 }, t0 + 0.2, 0.1); pen(b, 3.2, t0, 0.18, { closed: true });
  FILL(nz, t0 + 0.12); pen(nz, 3, t0 + 0.12, 0.08, { closed: true, amp: 0.6 });
  return t0 + 0.3;
}
function dot(x, y, r, t0, d = 0.05) { const c = ell(x, y, r, r, 0, TAU, 18); MST(c, { w: r * 1.6, col: INKM(0.9), amp: 0.2 }, t0, d); return t0 + d; }
function eye(cx, cy, t0) {
  pen(bez([cx - 46, cy], [cx - 22, cy - 30], [cx + 22, cy - 30], [cx + 46, cy]), 3, t0, 0.1);
  pen(bez([cx - 46, cy], [cx - 22, cy + 28], [cx + 22, cy + 28], [cx + 46, cy]), 3, t0 + 0.1, 0.1);
  const ir = ell(cx + 2, cy, 15, 15, 0, TAU, 24); MRK([ir], { col: YEL, w: 12 }, t0 + 0.22, 0.06); pen(ir, 2.6, t0 + 0.2, 0.06, { closed: true, passes: 1 });
  return dot(cx + 2, cy, 6, t0 + 0.28);
}

function buildPage() {
  // ================= "Do darwaaze, ek electron... kis se niklega?" =================
  GROUP = 'top';
  wall(0, CUE.wall);
  TXT('2 darwaaze', 450, 440, 56, { f: 'KB', align: 'center', jit: 0.6 }, CUE.wall + 0.45, 0.5);
  gun(CUE.gun);
  dot(268, 645, 10, CUE.gun + 0.34, 0.08);
  TXT('e', 262, 610, 40, { f: 'KB', align: 'center' }, CUE.gun + 0.44, 0.15);
  pen([[282, 642], [440, 622]], 2.4, CUE.paths, 0.18, { passes: 1, amp: 0.5, dash: [14, 11] });
  pen([[282, 648], [440, 718]], 2.4, CUE.paths + 0.2, 0.18, { passes: 1, amp: 0.5, dash: [14, 11] });
  TXT('?', 350, 600, 70, { f: 'KB', align: 'center' }, CUE.paths + 0.42, 0.2);
  screen(0, CUE.paths + 0.5);
  // ================= "Ek-ek karke bhejo... screen pe dhaariyan!" =================
  const hits = [700, 610, 520, 752, 688, 598, 824, 672, 540, 760, 660, 600, 690, 745, 515, 830, 676, 592, 658, 740];
  hits.forEach((y, i) => dot(840 + ((i * 37) % 13) - 6, y + ((i * 53) % 17) - 8, 4.5, CUE.dots + i * 0.055, 0.03));
  STRIPES.forEach(([y, L], i) => MST([[872, y], [872 + L, y + 1]], { w: 34, col: YEL, amp: 1.5 }, CUE.stripes + i * 0.12, 0.14));
  TXT('dhaariyan!', 800, 950, 54, { f: 'KB', align: 'center', jit: 0.6 }, CUE.stripes + 0.62, 0.45);
  // ================= "Matlab wave ban ke DONO se guzra." =================
  let t = CUE.waves;
  for (let k = 1; k <= 5; k++) {
    const r = k * 56;
    pen(ell(470, (SA[0] + SA[1]) / 2, r, r, -1.0, 1.0, 40), 2.2, t, 0.09, { passes: 1, amp: 0.6, alpha: 0.85 });
    pen(ell(470, (SB[0] + SB[1]) / 2, r, r, -1.0, 1.0, 40), 2.2, t + 0.05, 0.09, { passes: 1, amp: 0.6, alpha: 0.85 });
    t += 0.17;
  }
  MST(bez([120, 838], [220, 830], [320, 842], [400, 834]), { w: 66, col: YEL, amp: 2 }, CUE.dono + 0.05, 0.22);
  TXT('DONO se!', 110, 858, 78, { f: 'KB', jit: 0.6 }, CUE.dono, 0.45);
  GROUP = '';

  // ================= "Ab detector lagao, kis se gaya..." (the same set-up, below) =================
  GROUP = 'low';
  wall(DY, CUE.det);
  screen(DY, CUE.det + 0.2);
  dot(268, 645 + DY, 10, CUE.det + 0.3, 0.06);
  eye(560, 1060, CUE.det + 0.4);
  pen([[540, 1084], [470, 1150]], 2.2, CUE.det + 0.78, 0.1, { passes: 1, amp: 0.4, dash: [10, 9] });
  TXT('DETECTOR', 300, 1046, 48, { f: 'KB', align: 'center', jit: 0.6 }, CUE.det + 0.7, 0.45);
  pen([[282, 1182], [440, 1162], [820, 1158]], 2.6, CUE.path2, 0.3, { passes: 1, amp: 0.5, dash: [14, 11] });
  pen([[424, 1128], [438, 1144], [466, 1112]], 4.4, CUE.path2 + 0.34, 0.1, { amp: 0.5 });
  // ================= "dhaariyan gaayab! Sirf do patti." =================
  TXT('GAAYAB!', 300, 1352, 66, { f: 'KB', align: 'center', jit: 0.6 }, CUE.gone, 0.42);
  MST(bez([160, 1372], [240, 1366], [330, 1376], [402, 1368]), { w: 12, col: YELD, amp: 2 }, CUE.gone + 0.42, 0.14);
  [[SA, 0], [SB, 1]].forEach(([s, i]) => MST([[872, (s[0] + s[1]) / 2 + DY], [990, (s[0] + s[1]) / 2 + DY + 1]], { w: 34, col: GRYD, amp: 1.5 }, CUE.bars + i * 0.18, 0.16));
  TXT('2 patti', 925, 1345, 46, { f: 'KB', align: 'center', jit: 0.6 }, CUE.patti, 0.4);
  GROUP = '';

  // ================= "Naapna hi game badal deta hai." =================
  MST(bez([150, 1520], [260, 1512], [380, 1524], [470, 1516]), { w: 70, col: YEL, amp: 2 }, CUE.rule + 0.4, 0.22);
  TXT('Naapna = game badal!', 540, 1540, 80, { f: 'KB', align: 'center', jit: 0.6 }, CUE.rule, 0.75);
  sparks(540, 1510, 330, 372, [-2.9, -2.6, -0.54, -0.24], CUE.rule + 0.78, 0.14);

  // ================= follow strip =================
  pen([[90, 1636], [990, 1636]], 1.8, CUE.page + 0.1, 0.3, { passes: 1, amp: 1, dash: [20, 15], alpha: 0.8 });
  TXT('@howzat.tech', 84, 1732, 76, { f: 'KB', jit: 0.7 }, CUE.handle, 0.8);
  const fb = rrect(626, 1664, 360, 98, 26);
  dropShadow(fb, 10, 11, CUE.box + 0.4, 0.1, { w: 16 });
  FILL(fb, CUE.box); MRK([fb], { col: YEL, w: 28 }, CUE.box + 0.26, 0.26); pen(fb, 3.4, CUE.box, 0.3, { closed: true });
  const cb = rrect(654, 1686, 54, 54, 9);
  FILL(cb, CUE.box + 0.3); pen(cb, 3, CUE.box + 0.3, 0.16, { closed: true, amp: 0.8 });
  TXT('Follow', 728, 1734, 70, { f: 'KB', jit: 0.6 }, CUE.box + 0.36, 0.4);
  pen([[662, 1710], [680, 1732], [722, 1668]], 6, CUE.tick, 0.2, { amp: 0.8 });
  sparks(684, 1708, 62, 92, [-2.6, -2.1, -1.57, -1.05], CUE.tick + 0.16, 0.14);
}
