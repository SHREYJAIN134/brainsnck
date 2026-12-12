// Single source of truth for timings (seconds). Voice: ElevenLabs Bunty, one take, 20.19 s, placed at t = 0.
// Line and chunk times: Kokoro reference + DTW onto Bunty (howzat/engine/align.py), boundaries snapped to his pauses.
export const DUR = 21.6;
export const T = { start: -1.0, follow: 19.3, tick: 19.5 };
export const VO = [{"i": 0, "text": "Bill aaya 50 HAZAAR... bank bola, bas 2,500 bhar do!", "t0": 0.116, "t1": 5.028, "chunks": [[0.116, 0.948, "Bill aaya"], [0.948, 2.088, "50 HAZAAR..."], [2.088, 3.228, "bank bola,"], [3.228, 4.06, "bas 2,500"], [4.06, 5.028, "bhar do!"]]}, {"i": 1, "text": "Itna meherbaan kyun?", "t0": 5.028, "t1": 6.612, "chunks": [[5.028, 6.04, "Itna meherbaan"], [6.04, 6.612, "kyun?"]]}, {"i": 2, "text": "Baaki pe byaaj... mahine ka 3%, saal ka 36%!", "t0": 6.612, "t1": 11.244, "chunks": [[6.612, 7.96, "Baaki pe byaaj..."], [7.96, 9.52, "mahine ka 3%,"], [9.52, 11.244, "saal ka 36%!"]]}, {"i": 3, "text": "Kharidari ke din se hi.", "t0": 11.244, "t1": 12.67, "chunks": [[11.244, 12.11, "Kharidari ke"], [12.11, 12.67, "din se hi."]]}, {"i": 4, "text": "Saal bhar me 27 hazaar bhare...", "t0": 12.67, "t1": 15.056, "chunks": [[12.67, 13.57, "Saal bhar me"], [13.57, 15.056, "27 hazaar bhare..."]]}, {"i": 5, "text": "karz ghata sirf 10 HAZAAR!", "t0": 15.056, "t1": 17.436, "chunks": [[15.056, 15.78, "karz ghata"], [15.78, 17.436, "sirf 10 HAZAAR!"]]}, {"i": 6, "text": "Paise ke aise raaz... follow karo!", "t0": 17.436, "t1": 20.1, "chunks": [[17.436, 18.21, "Paise ke"], [18.21, 19.26, "aise raaz..."], [19.26, 20.1, "follow karo!"]]}];
// numbers written on the paper next to the drawing (world units): text, x, y, size, t0, align
export const LABELS = [
  { text: '₹50,000', x: -128, y: -540, size: 34, t0: 1.25, align: 'right' },
  { text: '−₹2,500', x: 46, y: -466, size: 13, t0: 3.68, align: 'left' },
  { text: '+3% har mahine', x: 150, y: -558, size: 15, t0: 8.0, align: 'left' },
  { text: '= 36% saal', x: 150, y: -538, size: 15, t0: 9.55, align: 'left' },
  { text: 'Day 1', x: 0, y: 0, size: 16, t0: 11.85, align: 'left', at: 'bag' },
  { text: '₹27,000 bhare...', x: 0, y: 0, size: 30, t0: 14.45, align: 'center', at: 'paid' },
  { text: 'sirf ₹10,000 kam!', x: 0, y: 0, size: 30, t0: 15.85, align: 'center', at: 'measure' },
  { text: 'Follow', x: 0, y: 0, size: 52, t0: 19.0, align: 'left', at: 'pill' },
];
export const HANDLE = { text: '@howzat.tech', t0: 17.7 };
