// THE drawing: one line that is the debt. Paper units, y down. Debt level: y = -520 at Rs 50,000 (10.4 units per Rs 1,000).
//   card (ground, y 0..145)  →  spike up to the bill (Rs 50,000)  →  a small bank on the plateau  →  the tiny first payment (Rs 2,500)
//   →  a "?" whose dot is the pen stop  →  the interest months (red)  →  the shopping bag (day 1)  →  the rest of the year
//   →  a measure of what actually came down (Rs 10,000)  →  the follow box below, ticked.
import { T as TM } from './story.js';

const f = v => +v.toFixed(2);
const L = pts => pts.map(p => `L ${f(p[0])},${f(p[1])}`).join(' ');

// ---------- card: entry line along the table → bottom edge → right edge (chip on the way) → top edge → left edge → retrace up to the top-left corner ----------
const R = 12;   // corner radius
const CARD = `M -230,145 L -127,145 Q -115,145 -103,145 L 103,145 Q 115,145 115,133 L 115,84
 L 92,84 L 92,58 Q 92,52 86,52 L 62,52 Q 56,52 56,58 L 56,84 Q 56,90 62,90 L 86,90 Q 92,90 92,84 L 92,72 L 76,72 L 92,72 L 92,84 L 115,84
 L 115,${R} Q 115,0 103,0 L -103,0 Q -115,0 -115,${R} L -115,133 Q -115,145 -103,145 Q -115,145 -115,133 L -115,${R} Q -115,0 -115,-6`;

// ---------- the bill: a tall spike (Rs 50,000) ----------
const SPIKE = `M -115,-6 L -115,-512 Q -115,-520 -107,-520 L -95,-520`;

// ---------- bank on the plateau: square-wave columns, then the roof (pediment), back down the left wall, plinth along the ground ----------
const bx = -95, by = -520, bw = 84, bh = 53, col = 21, gap = 10.5, roof = 31, eave = 7;
function bank() {
  const p = [[bx, by], [bx, by - bh]];
  let x = bx;
  for (let i = 0; i < 3; i++) {
    x += col; p.push([x, by - bh]);            // top of a column pair
    p.push([x, by]);                          // down
    if (i < 2) { x += gap; p.push([x, by]); p.push([x, by - bh]); }   // along the ground, up
  }
  // right wall is the last "down"; go back up it, roof, down the left wall, plinth along the ground to the right
  p.push([x, by - bh], [x + eave, by - bh], [bx + bw / 2, by - bh - roof], [bx - eave, by - bh], [bx, by - bh], [bx, by], [x, by], [x + 22, by]);
  return 'M ' + p.slice(0).map((q, i) => (i ? 'L ' : '') + `${f(q[0])},${f(q[1])}`).join(' ');
}
const BANK = bank();

// ---------- the first minimum payment: a tiny step down (Rs 2,500 = 26 units) ----------
const DIP = `M ${bx + bw + 22},-520 L 40,-520 L 40,-494 L 75,-494`;

// ---------- "?": up the stem from the line, round hook to its curled tip, then back down the same way (an invisible retrace) to the line,
// where the pen stops and the blot becomes the dot. ----------
const QUP = `M 75,-494 L 132,-494 L 132,-530 C 132,-552 136,-562 146,-570 C 160,-580 170,-592 170,-610 C 170,-634 152,-650 132,-650 C 112,-650 96,-638 94,-618 C 93,-610 96,-604 101,-602`;
function reverseD(d) {   // reverse a path made of M, L and C commands (absolute)
  const toks = d.replace(/([MLC])/g, ' $1 ').trim().split(/[\s,]+/);
  const segs = []; let cur = null, i = 0, cmd = null;
  while (i < toks.length) {
    if (/[MLC]/.test(toks[i])) { cmd = toks[i++]; }
    const n = cmd === 'C' ? 6 : 2; const nums = toks.slice(i, i + n).map(Number); i += n;
    if (cmd === 'M') cur = [nums[0], nums[1]];
    else { segs.push({ cmd, from: cur, nums }); cur = [nums[n - 2], nums[n - 1]]; }
  }
  let out = `M ${cur[0]},${cur[1]}`;
  for (let k = segs.length - 1; k >= 0; k--) {
    const g = segs[k];
    if (g.cmd === 'L') out += ` L ${g.from[0]},${g.from[1]}`;
    else out += ` C ${g.nums[2]},${g.nums[3]} ${g.nums[0]},${g.nums[1]} ${g.from[0]},${g.from[1]}`;
  }
  return out;
}
const QM = QUP + ' ' + reverseD(QUP.replace('M 75,-494 L 132,-494 ', 'M 132,-494 ')).replace(/^M [^ ]+ /, '');
export const QDOT = [132, -494];

// ---------- the months: interest rises (diagonal), the payment drops (vertical). 11 more months after the first dip. ----------
export const STEP = 40, RISE = 16.3, DROP = 23.4;
function teeth(x, y, n) {
  const p = [];
  for (let i = 0; i < n; i++) {
    p.push([x + 26, y - RISE]); p.push([x + 30, y - RISE]); p.push([x + 30, y - RISE + DROP]); p.push([x + STEP, y - RISE + DROP]);
    x += STEP; y += DROP - RISE;
  }
  return { d: L(p), x, y };
}
const M2 = teeth(132, -494, 4);                 // months 2–5 (red)
const INTEREST = `M 132,-494 ` + M2.d;
// bag (the purchase day): sits on the line
const gx = M2.x, gy = M2.y;
const BAG = `M ${f(gx)},${f(gy)} L ${f(gx + 6)},${f(gy)} L ${f(gx + 6)},${f(gy - 52)} L ${f(gx + 56)},${f(gy - 52)} L ${f(gx + 44)},${f(gy - 52)}
 C ${f(gx + 44)},${f(gy - 84)} ${f(gx + 18)},${f(gy - 84)} ${f(gx + 18)},${f(gy - 52)} L ${f(gx + 56)},${f(gy - 52)} L ${f(gx + 56)},${f(gy)} L ${f(gx + 64)},${f(gy)}`;
export const BAGPOS = [gx + 31, gy - 52];
const M6 = teeth(gx + 64, gy, 7);                // months 6–12
const YEAR = `M ${f(gx + 64)},${f(gy)} ` + M6.d;
export const END = [M6.x, M6.y];
// the measure: what actually came down (start level −520 vs now)
const mx = M6.x + 22;
const MEASURE = `M ${f(M6.x)},${f(M6.y)} L ${f(mx)},${f(M6.y)} L ${f(mx)},-520 L ${f(mx - 9)},-520 L ${f(mx + 9)},-520 L ${f(mx)},-520`;
export const MTOP = [mx, -520];

// ---------- follow box below the picture, ticked on "follow" ----------
const PX0 = 100, PX1 = 460, PY0 = 268, PY1 = 352, PR = 42, PM = (PY0 + PY1) / 2;
const FOLLOW = `M ${f(mx)},-520 C ${f(mx + 30)},-560 ${f(mx + 70)},-500 ${f(mx + 50)},-380 C ${f(mx + 20)},-160 ${f(PX1 + 60)},${PY0 - 90} ${PX1},${PM}
 L ${PX1},${PY0 + PR} Q ${PX1},${PY0} ${PX1 - PR},${PY0} L ${PX0 + PR},${PY0} Q ${PX0},${PY0} ${PX0},${PY0 + PR}
 L ${PX0},${PY1 - PR} Q ${PX0},${PY1} ${PX0 + PR},${PY1} L ${PX1 - PR},${PY1} Q ${PX1},${PY1} ${PX1},${PY1 - PR} L ${PX1},${PM}`;
const TICK = `M ${PX1},${PM} C ${PX1 - 14},${PM + 2} ${PX1 - 70},${PM - 12} ${PX1 - 96},${PM - 2} L ${PX1 - 76},${PM + 20} L ${PX1 - 38},${PM - 26}`;
export const PILL = { x0: PX0, x1: PX1, y0: PY0, y1: PY1 };

// chapters: time windows from the voice (story.js). holds = pen stops (blot).
export const SEGS = [
  { id: 'card', style: 'line', t: [TM.start, 0.95], parts: [{ d: CARD }], slowK: 1.2 },
  { id: 'spike', style: 'line', t: [0.95, 2.05], parts: [{ d: SPIKE }], slowK: 2.5 },
  { id: 'bank', style: 'fine', t: [2.05, 3.3], parts: [{ d: BANK }], slowK: 1.4 },
  { id: 'dip', style: 'line', t: [3.3, 4.6], parts: [{ d: DIP }], marks: [{ at: [40, -507], t: 3.62 }], slowK: 3.0 },
  { id: 'qmark', style: 'line', t: [4.6, 6.75], parts: [{ d: QM }], marks: [{ at: [132, -531], t: 5.05 }, { at: [101, -602], t: 5.78 }], holds: [{ f: 0.999, t: 6.02, dur: 0.73, r: 7.5 }], slowK: 1.6 },
  { id: 'interest', style: 'red', t: [6.75, 11.2], parts: [{ d: INTEREST }], slowK: 2.0 },
  { id: 'bag', style: 'line', t: [11.2, 12.7], parts: [{ d: BAG }], slowK: 1.8 },
  { id: 'year', style: 'line', t: [12.7, 15.75], parts: [{ d: YEAR }], slowK: 1.6 },
  { id: 'measure', style: 'line', t: [15.75, 17.5], parts: [{ d: MEASURE }], holds: [{ f: 0.999, t: 17.05, dur: 0.45, r: 5 }], slowK: 1.2 },
  { id: 'follow', style: 'fine', t: [17.5, 19.3], parts: [{ d: FOLLOW }], slowK: 0.8 },
  { id: 'tick', style: 'line', t: [19.3, 19.62], parts: [{ d: TICK }], slowK: 0.6 },
];
