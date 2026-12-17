"""Mix: Bunty's voice + pen foley (one layer each for fineliner, lettering and marker, driven by the page's strokes in
events.json) + paper-and-air whooshes on the big camera moves + a small wooden score written to the cue map (TREATMENT.md
§6): marimba, pizzicato, kalimba, glockenspiel, all synthesised here. Foley recipe after the library's sketchnote demo.
Near-silence (pen only) before the stripes. usage: LIB=<library> python mix.py → out/mix.wav (48 kHz stereo)"""
import json, os, sys
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, click, whoosh
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); EV = E['ev']
DUR = E['dur'] + 0.2; N = int(DUR * SR); tt = np.arange(N) / SR
C = {e['name']: e['t'] for e in EV if e['type'] == 'cue'}
rng = np.random.default_rng(17)

def smooth(x, sec):
    k = max(1, int(sec * SR)); return np.convolve(x, np.ones(k) / k, 'same')
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)

# ---------- pen foley: level follows how many strokes are on, pan follows where they are ----------
def activity(kind):
    a = np.zeros(N); pw = np.zeros(N)
    for e in EV:
        if e['type'] != kind: continue
        i0 = int(e['t'] * SR); i1 = min(N, int((e['t'] + max(e['d'], .03)) * SR)); n = i1 - i0
        if n <= 0: continue
        env = np.ones(n); r = min(n // 3, int(.012 * SR))
        if r: env[:r] = np.linspace(0, 1, r); env[-r:] = np.linspace(1, 0, r)
        a[i0:i1] += env; pw[i0:i1] += env * e.get('pan', 0)
    return smooth(1 - np.exp(-a * .9), .02), smooth(np.where(a > 1e-6, pw / np.maximum(a, 1e-6), 0), .02)
def scratch(lo, hi, grain, depth, seed):
    r = np.random.default_rng(seed); x = bp(r.standard_normal(N), lo, hi, 2)
    g = lp(np.abs(r.standard_normal(N)), grain, 1); g /= np.percentile(g, 95) + 1e-9
    return x * ((1 - depth) + depth * g)
def wobble(rate, seed):
    r = np.random.default_rng(seed); ph = np.cumsum(rate * (1 + .35 * lp(r.standard_normal(N), 3, 1) * 8) / SR) * 2 * np.pi
    return .55 + .45 * np.abs(np.sin(ph))
def pan_st(x, p):
    th = (p + 1) * np.pi / 4; return np.stack([x * np.cos(th), x * np.sin(th)], 1)
fol = np.zeros((N, 2))
for kind, lo, hi, gh, dep, rate, pw, g, sd in [('pen', 2400, 6500, 900, .85, 6, 1.0, .14, 1), ('write', 2000, 6000, 700, .9, 11, 1.5, .17, 3), ('marker', 700, 3200, 300, .6, 14, 2.0, .20, 5)]:
    lv, pn = activity(kind); fol += pan_st(scratch(lo, hi, gh, dep, sd) * wobble(rate, sd + 1) ** pw * lv, pn * .6) * g
for e in EV:
    if e['type'] in ('pen', 'write') and e['d'] >= .12: add(fol, hp(click(pitch=.55 + rng.random() * .2, v=1.0), 1500) * .05, e['t'], 1.0, e.get('pan', 0) * .6)
room = lp(rng.standard_normal(N), 500, 2) * .004; fol += np.stack([room, np.roll(room, 997)], 1)
for t, d, f, g, p in [(C['whip'] - .02, .5, 3000, .11, -.1), (C['up'] - .05, .55, 3000, .10, .1), (C['down'], .6, 2300, .06, 0), (C['push'] + .1, .7, 2000, .05, -.1), (C['s3'] - .2, .5, 2300, .05, .2), (C['wide'], .9, 2400, .06, 0), (C['page'], .8, 2400, .06, 0)]:
    add(fol, lp(whoosh(d, 1.0), f) * g, t, 1.0, p)

# ---------- instruments ----------
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'])}
fr = lambda s: 440 * 2 ** ((12 * (int(s[-1]) + 1) + NOTE[s[:-1]] - 69) / 12)
def modal(f, parts, dur, vel, strike=0.0, lpf=9000):
    n = int(dur * SR); t = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in parts)
    if strike: y = y + strike * bp(rng.standard_normal(n), 900, 4200, 2) * np.exp(-t / .006)
    y = lp(y * np.minimum(1, t / .0015), lpf, 1); return (y / (np.abs(y).max() + 1e-9) * vel).astype(np.float32)
mar = lambda s, v=.5: modal(fr(s), [(1, 1, .28), (3.93, .22, .07), (9.3, .06, .03)], .9, v, .35, 5000)
kal = lambda s, v=.5: modal(fr(s), [(1, 1, .55), (2.02, .12, .3), (5.9, .22, .09), (9.1, .07, .04)], 1.5, v, .15, 8000)
glk = lambda s, v=.5: modal(fr(s), [(1, 1, .6), (2.76, .3, .2), (5.4, .12, .07)], 1.8, v, .05, 12000)
def piz(s, v=.55, dur=.8):
    f = fr(s); n = int(dur * SR); P = max(2, int(round(SR / f))); y = np.zeros(n + P + 1); y[:P] = np.convolve(rng.standard_normal(P), [.35, .65], 'same')
    for k in range(P, n, P):
        a = y[k - P:k]; b = np.concatenate([[y[k - P - 1] if k > P else 0], y[k - P:k - 1]]); m = min(P, n - k); y[k:k + m] = (.994 * .5 * (a + b))[:m]
    y = lp(y[:n], 1400, 2); y *= np.minimum(1, np.arange(n) / (.002 * SR)) * np.exp(-np.arange(n) / SR / (dur * .4)); return (y / (np.abs(y).max() + 1e-9) * v).astype(np.float32)

# ---------- score: G major, 100 bpm (beat 0.6 s), anchored to the marks ----------
mus = np.zeros((N, 2), np.float32); B = .6
def seq(fn, t0, notes, step=B, v=.45, pan=0.0):
    for i, s in enumerate(notes):
        if s: add(mus, fn(s, v), t0 + i * step, 1.0, pan)
def chord(fn, t, notes, v=.45, sp=.06, pan=.2):
    for i, s in enumerate(notes): add(mus, fn(s, v), t + i * sp, 1.0, pan)
# A: the ticket (0–3.0): two-note marimba steps over pizzicato
seq(piz, 0.2, ['G2', None, 'D2', None, 'G2'], B, .6, -.1); seq(mar, 0.5, ['B3', 'D4', 'G4', 'D4', 'B3', 'D4', 'E4', 'D4'], B / 2, .42, .15)
chord(kal, C['n300'] + .05, ['G5', 'B5'], .42, .14, .25)
# the whip: a run down, then the cheeky minor second on ₹400?!, stop
seq(piz, C['whip'], ['G4', 'E4', 'D4', 'B3', 'A3', 'G3'], .07, .5, -.1); add(mus, piz('G2', .7), C['tub'] + .3, 1.0, 0)
for s in ('F#4', 'G4'): add(mus, mar(s, .6), C['n400'], 1.0, .2); add(mus, mar(s, .55), C['n400'] + .3, 1.0, .2)
add(mus, glk('C#6', .3), C['n400'] + .46, 1.0, .3)
# B: the cut (4.7–7.3): pizzicato only, a falling third when half is gone
seq(piz, 4.72, ['E3', 'B2', 'E3', 'G3'], B / 2, .5, -.1); seq(piz, C['half'], ['G3', None, 'E3', None, 'B2'], B / 2, .6, -.15); chord(mar, C['film'] + .05, ['E4', 'C4', 'A3'], .42, .15, -.2)
seq(piz, 6.9, ['A2'], B, .5)
# C: the popcorn's money (7.6–10.1): marimba climbs to the fat arrow
add(mus, kal('D5', .4), C['q'], 1.0, .2); add(mus, kal('G5', .36), C['q'] + .16, 1.0, .2)
seq(piz, 7.62, ['D2', None, 'D3', None, 'D2'], B / 2, .55, -.1); seq(mar, C['yellow'], ['D4', 'E4', 'G4', 'A4'], .16, .5, .15)
chord(mar, C['arrow'], ['B4', 'D5', 'G5'], .5, .05, .2); add(mus, piz('G2', .75, 1.0), C['arrow'], 1.0, 0); add(mus, glk('G6', .3), C['arrow'] + .24, 1.0, .3)
# silence, pen only (10.1–10.9)
# D: the stripes: four ticks, three rising kalimba notes, the dull cost
add(mus, piz('G2', .6), C['hundred'], 1.0, 0)
for i in range(4): add(mus, mar('D4', .42), C['hundred'] + .62 + i * .16, 1.0, -.3 + .2 * i)
for k, (s, p) in {'s1': ('G5', -.3), 's2': ('B5', -.1), 's3': ('D6', .1)}.items(): add(mus, kal(s, .55), C[k], 1.0, p); add(mus, mar(s[0] + '4', .4), C[k], 1.0, p)
chord(glk, C['n75'] + .12, ['G6', 'B6'], .34, .1, .3); add(mus, piz('G2', .75, 1.0), C['n75'] + .1, 1.0, 0); add(mus, mar('C3', .5), C['cost'], 1.0, .1)
# E: the two roles (14.2–17.2): a question, then its answer
seq(piz, 14.2, ['G2', 'B2', 'D3', 'B2', 'C3', 'E3'], B / 2 * 1.5, .55, -.1)
seq(mar, C['bulati'], ['D4', 'G4', 'A4', 'C5'], .15, .48, -.25); seq(mar, C['kamata'], ['C5', 'B4', 'A4', 'G4'], .12, .5, .25); chord(kal, C['loop'] + .25, ['D5', 'G5', 'B5'], .42, .08, .3)
add(mus, piz('D2', .7), C['kamata'], 1.0, 0)
# F: follow: a soft vamp, the chord rolls on the tick and rings
seq(piz, 17.54, ['G2', 'D3', 'E3', 'D3'], B / 2 * 1.4, .5, -.1); seq(mar, 17.75, ['B3', 'D4', 'G4', 'D4', 'E4'], .28, .36, .15)
tk = C['tick']; chord(kal, tk, ['G4', 'B4', 'D5', 'G5', 'B5', 'D6'], .46, .035, 0); chord(glk, tk + .2, ['G6', 'D6'], .32, .1, .3); add(mus, piz('G2', .8, 1.6), tk, 1.0, 0); add(mus, mar('G3', .5), tk, 1.0, 0)
for dl, g in [(.029, .2), (.043, .15), (.071, .1), (.103, .07)]: k = int(dl * SR); mus[k:] += mus[:-k][:, ::-1] * g      # a little room
gate = np.ones(N); gate[int(10.25 * SR):int(10.9 * SR)] = 0; mus *= smooth(gate, .08)[:, None].astype(np.float32)
mus = mus - .3 * np.stack([bp(mus[:, 0], 400, 3500), bp(mus[:, 1], 400, 3500)], 1)                                      # leave room for the voice

# ---------- voice and balance ----------
y, sr = sf.read(os.path.join(HERE, 'out', 'bunty48.wav')); y = y if y.ndim == 1 else y.mean(1)
y = hp(y, 80, 2); y = compress(y / (np.abs(y).max() + 1e-9), thr=.3, ratio=3, att=.004, rel=.1); y = (y / (np.abs(y).max() + 1e-9) * .62).astype(np.float32)
vo = np.zeros((N, 2), np.float32); add(vo, y, 0.0, 1.0, 0)
act = np.abs(vo[:, 0]) > .02; duck = np.clip(smooth(smooth(act.astype(float), .15) > .05, .25), 0, 1)
mus = mus * (1 - .44 * duck)[:, None]; fol = fol * (1 - .35 * duck)[:, None]           # about −5 dB under the voice
sp = smooth(act.astype(float), .2) > .05
mg = 10 ** ((db(vo[sp]) - 15.5 - db(mus[sp])) / 20); fg = 10 ** ((db(vo[sp]) - 19.0 - db(fol[sp])) / 20)
bed = mus * mg + fol * fg
mix = limit(bed + vo, .95) * np.clip((E['dur'] - tt) / .5, 0, 1)[:, None] ** .5
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
for i in range(0, int(DUR), 2):
    s = slice(i * SR, (i + 2) * SR); print(f'{i:2d}s  music {db(mus[s] * mg):6.1f}  foley {db(fol[s] * fg):6.1f}  vo {db(vo[s]):6.1f}')
print('voice vs bed (dB, where voice):', round(db(vo[sp]) - db(bed[sp]), 1), ' peak', round(float(np.abs(mix).max()), 3))
