"""Mix: Bunty's voice + pencil on paper (driven by the page's marks, events.json) + a small acoustic score written to the
marks (Karplus-Strong nylon guitar, a soft kalimba-like mallet, a light shaker), with a near-silence (pencil and room only)
from the coral cross on ₹6 to the scissors' snip. Foley recipe after the library's ipad-sketch demo.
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
CUT, TICK, RIP = first('snip'), first('tick'), first('rip')
QUIET = (7.98, CUT)                                  # near-silence: pencil and room only; the snip is the first sound after it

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
    elif e['type'] == 'rip':                          # the packet torn open: a short crackly paper-foil rip
        n = int(0.24 * SR); u = np.linspace(0, 1, n)
        crk = (rng.random(n) < 0.035) * rng.standard_normal(n)
        x = bp(rng.standard_normal(n), 1500, 7500, 2) * (0.4 + 0.6 * np.abs(np.sin(u * 38))) + bp(crk, 2000, 9000, 2) * 3
        x *= np.minimum(1, u / 0.04) * np.exp(-u * 3.2)
        add(fol, x / (np.abs(x).max() + 1e-9) * 0.16, t, 1.0, 0.1)
    elif e['type'] == 'scurry':                       # tiny feet running off
        for k in range(9):
            tk = t + k * 0.055 + rng.uniform(-0.01, 0.01)
            s = lp(hp(rng.standard_normal(int(0.03 * SR)), 300), 2500) * np.exp(-np.arange(int(0.03 * SR)) / (0.006 * SR))
            add(fol, s * 0.05 * (1 - k / 12), tk, 1.0, np.clip(-0.1 + k * 0.1, -1, 1))
    elif e['type'] == 'snip':                         # scissors: two metal blades meeting
        for dt, pit, v in [(0, 2.2, 1.0), (0.045, 1.7, 0.6)]:
            c = hp(click(pitch=pit, v=1.0), 2500); m = len(c); tt_ = np.arange(m) / SR
            ring = np.sin(2 * np.pi * 3900 * tt_) * np.exp(-tt_ / 0.03) * 0.4
            add(fol, (c + ring) * 0.13 * v, t + dt, 1.0, p)
    elif e['type'] == 'slide':                        # the cut piece lifted away
        n = int(d * SR); u = np.linspace(0, 1, n)
        x = bp(rng.standard_normal(n), 400, 3000, 2) * np.sin(np.pi * u) ** 2
        add(fol, x / (np.abs(x).max() + 1e-9) * 0.05, t, 1.0, 0.4)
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
G += [(0.02, 62, .5, -.1, 2.0), (0.56, 66, .45, 0, 1.8), (0.92, 69, .45, .1, 1.8)]
M += [(1.14, 81, .42, .1, 1.6)]; G += [(1.14, 74, .4, -.1, 1.6)]
G += [(2.52, 67, .45, 0, 1.6), (2.80, 71, .45, .1, 1.6)]; M += [(2.80, 79, .3, 0, 1.4)]
G += [(3.55, 62, .45, 0, 1.4), (3.70, 66, .42, .1, 1.4), (3.97, 69, .42, .1, 1.4), (4.20, 71, .5, .15, 1.6), (4.52, 74, .5, .15, 1.6)]
G += [(5.06, 50, .55, 0, 2.0), (5.36, 55, .4, 0, 1.6)]
G += [(6.32, 64, .45, .2, 1.4), (6.60, 67, .5, .2, 1.6)]
G += [(7.20 + k * 0.08, m, .42, .3, 1.0) for k, m in enumerate([71, 72, 74, 76, 79])]
G += [(7.76, 52, .5, 0, .35), (7.86, 50, .5, 0, .35)]
G += [(10.10, 62, .35, -.1, 1.6), (10.40, 59, .35, -.1, 1.6)]
G += [(11.36, 74, .5, .2, 1.8)]; G += [(12.47, 57, .5, .2, 1.4)]; M += [(12.62, 69, .3, .2, 1.2)]
G += [(13.10, 52, .45, .1, 1.4)]
G += [(13.80, 62, .45, 0, 1.4), (14.10, 66, .45, 0, 1.4), (14.30, 69, .45, 0, 1.4)]
M += [(14.50, 74, .45, 0, 2.0), (14.50, 78, .35, 0, 2.0), (14.50, 81, .35, 0, 2.0)]
M += [(15.30, 74, .35, 0, 2.0), (15.30, 79, .3, 0, 2.0), (15.95, 83, .3, 0, 2.0)]
G += [(16.40, 67, .4, -.1, 1.6), (16.98, 74, .45, .1, 1.8), (17.52, 78, .45, .1, 1.8)]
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
for a, b in [(3.5, 7.95), (10.6, 16.2)]:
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

MG, FG = .15, .40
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
