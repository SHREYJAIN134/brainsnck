// Camera keyframes: t seconds, (x,y) composition centre (paper units), z zoom (1 px per unit at z=1 on a 1080×1920 frame),
// r roll (degrees), f follow weight (0 = composed, 1 = locked to the nib). One continuous move, no cuts.
export const CAM = [
  { t: -1.0, x: -40, y: 80, z: 3.0, r: -2, f: .45 },           // mid-line at speed: the card
  { t: 0.7, x: 0, y: 70, z: 3.0, r: -1, f: .35 },
  { t: 1.15, x: -80, y: -80, z: 2.3, r: 0, f: .7 },            // crane up with the spike
  { t: 1.9, x: -100, y: -470, z: 2.4, r: 0, f: .55 },
  { t: 2.35, x: -52, y: -570, z: 4.0, r: 0, f: .15 },           // the bank, composed
  { t: 3.25, x: -40, y: -560, z: 4.1, r: 0, f: .15 },
  { t: 3.75, x: 32, y: -505, z: 6.2, r: 0, f: .2 },             // macro on the tiny step (2,500)
  { t: 4.35, x: 50, y: -505, z: 6.0, r: 0, f: .25 },
  { t: 5.05, x: 118, y: -565, z: 3.5, r: 0, f: .12 },           // the question mark, composed
  { t: 5.95, x: 122, y: -548, z: 3.7, r: 0, f: .05 },
  { t: 6.75, x: 128, y: -520, z: 4.3, r: 0, f: .0 },            // slow push-in while the pen is stopped on the dot
  { t: 7.4, x: 170, y: -500, z: 3.2, r: 1.5, f: .55 },          // lateral scroll, the line running ahead
  { t: 10.9, x: 270, y: -490, z: 3.0, r: -1, f: .6 },
  { t: 11.6, x: 330, y: -500, z: 3.4, r: 0, f: .2 },            // the bag
  { t: 12.6, x: 335, y: -495, z: 3.4, r: 0, f: .2 },
  { t: 16.3, x: 236, y: -280, z: 0.96, r: 0, f: 0 },            // one continuous pull-back: the whole year
  { t: 17.4, x: 238, y: -272, z: 0.955, r: 0, f: 0 },
  { t: 18.9, x: 250, y: -150, z: 0.94, r: 0, f: 0 },            // settle to take in the follow box
  { t: 21.6, x: 252, y: -146, z: 0.95, r: 0, f: 0 },
];
