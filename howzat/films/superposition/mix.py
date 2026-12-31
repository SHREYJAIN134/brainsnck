"""Mix: Bunty's voice + pencil on paper (driven by the page's marks, events.json) + a small acoustic score written to the
voice lines and the page's cues (Karplus-Strong nylon guitar, a soft kalimba-like mallet, a light shaker), with a short
near-silence (pencil and room only) between the magnifier and the moment the mix breaks. Foley recipe after the library's
ipad-sketch demo.
usage: LIB=<library> python mix.py   → out/mix.wav (48 kHz stereo; loudness set at mux)"""
import os, sys, json, numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio.sfx import SR, add, bp, lp, hp, compress, limit, click, thump
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); EV = E['ev']
DUR = E['dur'] + 0.3
N = int(DUR * SR)
rng = np.random.default_rng(14)
def smooth(x, ms):
    n = max(1, int(SR * ms / 1000)); return np.convolve(x, np.ones(n) / n, 'same')
first = lambda typ: next(e['t'] for e in EV if e['type'] == typ)
COL, TICK = first('collapse'), first('tick')
QUIET = (COL - 0.42, COL)                            # near-silence: pencil and room only; the collapse is the first sound after it
VOC = json.load(open(os.path.join(HERE, 'timings.json'))); LS = [l['s'] for l in VOC['lines']]

# ---------- pencil foley from the marks ----------
def activity(kinds):
    a = np.zeros(N); pw = np.zeros(N)
    for e in EV:
        if e['type'] not in kinds: continue
        i0 = int(e['t'] * SR); i1 = min(N, int((e['t'] + max(e['d'], 0.035)) * SR))
        if i1 <= i0: continue
        n = i1 - i0; env = np.ones(n); r = min(n // 3, int(0.01 * SR))
        if r > 0: env[:r] = np.linspace(0, 1, r); env[-r:] = np.linspace(1, 0, r)
        a[i0:i1] += env; pw[i0:i1] += env * e.get('pan', 0)
    pan = np.where(a > 1e-6, pw / np.maximum(a, 1e-6), 0)
    level = 1 - np.exp(-a * 1.1); k = int(0.015 * SR); ker = np.ones(k) / k
    return np.convolve(level, ker, 'same'), np.convolve(pan, ker, 'same')
def tooth_noise(lo, hi, grain_hz, depth, seed):
    r = np.random.default_rng(seed); x = bp(r.standard_normal(N), lo, hi, 2)
    g = lp(np.abs(r.standard_normal(N)), grain_hz, 1); g = g / (np.percentile(g, 95) + 1e-9)
    return x * ((1 - depth) + depth * np.clip(g, 0, 2.5))
def hand(rate, seed, sharp=1.0):
    r = np.random.default_rng(seed); ph = np.cumsum(rate * (1 + 2.5 * lp(r.standard_normal(N), 3, 1)) / SR) * 2 * np.pi
    return (0.5 + 0.5 * np.abs(np.sin(ph))) ** sharp
def pan_st(x, pan):
    th = (pan + 1) * np.pi / 4; return np.stack([x * np.cos(th), x * np.sin(th)], 1)

fol = np.zeros((N, 2))
lv, pn = activity(['pencil']); fol += pan_st(tooth_noise(700, 4200, 380, 0.9, 1) * hand(5, 2) * lv, pn * 0.55) * 0.28
lv, pn = activity(['light']); fol += pan_st(tooth_noise(1400, 5200, 500, 0.9, 3) * hand(7, 4) * lv, pn * 0.55) * 0.11
lv, pn = activity(['write']); fol += pan_st(tooth_noise(900, 4800, 450, 0.92, 5) * hand(10, 6, 1.6) * lv, pn * 0.55) * 0.27
lv, pn = activity(['color']); fol += pan_st(tooth_noise(320, 2600, 220, 0.75, 7) * hand(13, 8, 2.0) * lv, pn * 0.55) * 0.23
for e in EV:
    t, d, p = e['t'], e['d'], e.get('pan', 0)
    if e['type'] == 'tap':
        add(fol, hp(click(pitch=0.7 + rng.random() * 0.25, v=1.0), 1800) * 0.035, t, 1.0, p * 0.5)
    elif e['type'] in ('gesture', 'punch'):           # the sheet sliding under two fingers
        n = int(d * SR); x = lp(hp(rng.standard_normal(n), 150), 1300, 2)
        u = np.linspace(0, 1, n); env = np.sin(np.pi * u) ** 1.5
        g = np.stack([x * env, np.roll(x, 211) * env], 1) * (0.05 if e['type'] == 'gesture' else 0.07)
        i0 = int(t * SR); i1 = min(N, i0 + n); fol[i0:i1] += g[:i1 - i0]
    elif e['type'] == 'collapse':                     # the mix breaks: a soft low knock and a short glassy click
        n = int(0.5 * SR); tt_ = np.arange(n) / SR
        knock = np.sin(2 * np.pi * 110 * tt_) * np.exp(-tt_ / 0.08) * 0.5 + lp(rng.standard_normal(n), 600) * np.exp(-tt_ / 0.03) * 0.3
        add(fol, knock * 0.22, t, 1.0, p)
        c = hp(click(pitch=2.4, v=1.0), 3000); add(fol, c * 0.10, t + 0.01, 1.0, p)
    elif e['type'] == 'tick':                         # a firm pencil flick on the follow box
        n = int(0.12 * SR); tt_ = np.arange(n) / SR
        add(fol, bp(rng.standard_normal(n), 1800, 7000) * np.exp(-tt_ / 0.025) * 0.12, t, 1.0, p)
room = lp(rng.standard_normal(N), 420, 2) * 0.003
fol += np.stack([room, np.roll(room, 1013)], 1)

# ---------- score: nylon guitar (Karplus-Strong) + soft mallet + shaker ----------
def pluck(freq, dur=2.0, bright=.55, vel=.6):
    n = int(dur * SR); P = max(2, int(round(SR / freq))); y = np.zeros(n + P + 1)
    burst = rng.standard_normal(P); y[:P] = np.convolve(burst, [bright, 1 - bright], 'same')
    decay = 0.996 ** (440 / freq) if freq < 900 else 0.994
    for k in range(P, n, P):
        a = y[k - P:k]; b = y[k - P - 1:k - 1] if k - P - 1 >= 0 else np.concatenate([[0], y[k - P:k - 1]])
        m = min(P, n - k); y[k:k + m] = (decay * 0.5 * (a + b))[:m]
    y = y[:n]; y = lp(y, 4200, 2) + 0.35 * bp(y, 180, 420, 2)
    env = np.minimum(1, np.arange(n) / (0.002 * SR)) * np.exp(-np.arange(n) / SR / (dur * .5))
    y = y * env; return (y / (np.abs(y).max() + 1e-9) * vel).astype(np.float32)
def mallet(freq, dur=1.6, vel=.5):
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.42) + 0.22 * np.sin(2 * np.pi * freq * 5.4 * t) * np.exp(-t / 0.05) + 0.12 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t / 0.2)
    y *= np.minimum(1, t / 0.003); return (y / (np.abs(y).max() + 1e-9) * vel).astype(np.float32)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
G = []   # guitar: (t, midi, vel, pan, dur)
M = []   # mallet
CH = [(62, 66, 69), (67, 71, 74), (64, 67, 71), (69, 73, 76), (62, 66, 69), (67, 71, 74), (69, 73, 76)]   # D G Em A D G A
for i, t0 in enumerate(LS):                          # a small arpeggio on every new line (one idea per line)
    a, b, c = CH[i % len(CH)]
    G += [(max(0.02, t0 - 0.04), a, .45, -.1, 1.8), (t0 + 0.22, b, .40, 0, 1.6), (t0 + 0.44, c, .40, .1, 1.6)]
for e in EV:                                         # one soft accent note per punch-in
    if e['type'] == 'punch': M += [(e['t'] + e['d'], 81, .32, .1, 1.4)]
CUE_T = {'mix': 8.80, 'title': 10.60, 'result': 13.36}
M += [(CUE_T['mix'], 79, .38, .1, 1.6), (CUE_T['title'], 74, .40, 0, 2.0), (CUE_T['title'], 78, .32, 0, 2.0), (CUE_T['title'], 81, .32, 0, 2.0)]
G += [(COL + 0.07, 50, .55, 0, 2.0), (CUE_T['result'], 74, .45, .2, 1.6)]
G += [(TICK, 86, .5, .2, 2.4)]; M += [(TICK, 86, .4, .2, 2.4)]
mus = np.zeros((N, 2), np.float32)
for t0, m, vel, pn, d in G:
    if QUIET[0] - .02 < t0 < QUIET[1] + .05: continue
    add(mus, pluck(midi(m), d, vel=vel), t0, 1.0, pn)
for t0, m, vel, pn, d in M:
    if QUIET[0] - .02 < t0 < QUIET[1] + .05: continue
    add(mus, mallet(midi(m), d, vel=vel), t0, 1.0, pn)
# a soft shaker on eighths (96 bpm feel) under the middle sections
BEAT = 60 / 96
for a, b in [(LS[1], QUIET[0] - 0.05), (COL + 0.6, LS[-1])]:
    k = 0; t = a
    while t < b:
        n = int(0.06 * SR); tt_ = np.arange(n) / SR
        s = bp(rng.standard_normal(n), 5000, 11000, 2) * np.exp(-tt_ / (0.018 if k % 2 else 0.03)) * (0.6 if k % 2 else 1.0)
        add(mus, (s * 0.05).astype(np.float32), t, 1.0, 0.25 if k % 2 else -0.25); k += 1; t += BEAT / 2
for dl, g in [(.031, .22), (.047, .17), (.073, .12), (.109, .08)]:   # a little room
    k = int(dl * SR); mus[k:] += mus[:-k][:, ::-1] * g
gate = np.ones(N, np.float32)                        # the near-silence: the music bus (tails included) goes out
i0, i1, fd = int(QUIET[0] * SR), int(QUIET[1] * SR), int(.08 * SR)
gate[i0:i1] = 0; gate[i0 - fd:i0] = np.linspace(1, 0, fd)
mus *= gate[:, None]

# ---------- voice ----------
y, sr = sf.read(os.path.join(HERE, 'out', 'bunty48.wav'))
if y.ndim > 1: y = y.mean(1)
y = hp(y, 80, 2)
y = compress(y / (np.abs(y).max() + 1e-9), thr=.3, ratio=3, att=.004, rel=.1)
y = (y / (np.abs(y).max() + 1e-9) * .62).astype(np.float32)
vo = np.zeros((N, 2), np.float32); add(vo, y, 0.0, 1.0, 0)
act = np.abs(vo[:, 0]) > .02
duck = np.clip(smooth(smooth(act.astype(float), 150) > .05, 250), 0, 1).astype(np.float32)
mus *= (1 - 0.44 * duck)[:, None]                    # about −5 dB under the voice
fol = fol * (1 - 0.37 * duck)[:, None]               # about −4 dB

MG, FG = .27, .58
mix = mus * MG + fol * FG + vo
mix = limit(mix, .95)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
for i in range(0, int(DUR), 2):
    sl = slice(i * SR, (i + 2) * SR)
    print(f'{i:2d}s  music {db(mus[sl] * MG):6.1f}  foley {db(fol[sl] * FG):6.1f}  vo {db(vo[sl]):6.1f}')
spoken = vo[:, 0] ** 2 > 1e-6
print('voice vs bed (dB, where voice):', round(db(vo[spoken]) - db((mus * MG + fol * FG)[spoken]), 1))
print('mix.wav', mix.shape, 'peak', float(np.abs(mix).max()))
