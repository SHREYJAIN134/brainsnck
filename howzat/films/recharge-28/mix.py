"""Mix: Bunty's voice + chalk foley (one grain chain per stroke from the page's `chalk` events, orange chalk softer and
duller), a felt pass for the wipe, air on the whip and the pull-back, very low room tone, and a small score written to
the cue map (TREATMENT.md §6): plucked nylon guitar (Karplus-Strong), marimba and pizzicato bass, all synthesised here.
The chalk recordings the library demo uses (Wikimedia Commons) can't be downloaded here, so the chalk is synthesised.
Silence under the wipe. usage: LIB=<library> python mix.py → out/mix.wav (48 kHz stereo)"""
import json, os, sys
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, click, whoosh
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); EV = E['ev']
DUR = E['dur'] + 0.2; N = int(DUR * SR); tt = np.arange(N) / SR
C = {}
for e in EV:
    if e['type'] == 'cue': C.setdefault(e['name'], []).append(e['t'])
c1 = lambda k: C[k][0]
rng = np.random.default_rng(23)

def smooth(x, sec):
    k = max(1, int(sec * SR)); return np.convolve(x, np.ones(k) / k, 'same')
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)

# ---------- chalk: a grain chain per stroke (scratchy band-passed noise, grains from the chalk catching the slate) ----------
fol = np.zeros((N, 2), np.float32)
def chalk(d, ln, orange, seed):
    r = np.random.default_rng(seed); n = int(max(d, .03) * SR + .02 * SR); t = np.arange(n) / SR
    x = r.standard_normal(n)
    lo, hi = (900, 3800) if orange else (1500, 6500)
    x = bp(x, lo, hi, 2)
    g = lp(np.abs(r.standard_normal(n)), 120 if orange else 180, 1); g /= np.percentile(g, 92) + 1e-9      # grains
    burst = (r.random(n) < 40 / SR).astype(float); burst = lp(burst, 900, 1) * 30                          # skips over the grain
    env = np.minimum(1, t / .006) * np.clip((n / SR - t) / .02, 0, 1)
    y = x * (.35 + .65 * g + .5 * burst) * env
    lvl = np.clip(.35 + .22 * np.log10(1 + ln / 40), .3, 1.0) * (.7 if orange else 1.0)
    return (y / (np.abs(y).max() + 1e-9) * lvl).astype(np.float32)
k = 0
for e in EV:
    if e['type'] != 'chalk': continue
    k += 1; o = e['color'] == 'orange'
    add(fol, chalk(e['d'], e['len'], o, 100 + k) * .32, e['t'], 1.0, e['pan'])
    if e['d'] <= .09: add(fol, hp(click(pitch=.4 + rng.random() * .15, v=1.0), 600) * (.05 if o else .07), e['t'], 1.0, e['pan'])   # a light knock on short strokes
room = lp(rng.standard_normal(N), 400, 2) * .0035; fol += np.stack([room, np.roll(room, 1301)], 1).astype(np.float32)
# the felt wipe: a soft, low swish over its half second
wt = c1('wipe'); n = int(.6 * SR); fe = bp(rng.standard_normal(n), 180, 1400, 2) * np.sin(np.linspace(0, np.pi, n)) ** 1.5
add(fol, (fe / np.abs(fe).max() * .22).astype(np.float32), wt - .02, 1.0, -.1)
for t, d, f, g, p in [(c1('whip') - .03, .45, 3200, .12, .2), (c1('pull') - .05, 1.0, 2200, .06, 0), (c1('thread') + .3, 1.2, 1800, .035, .3)]:
    add(fol, lp(whoosh(d, 1.0), f) * g, t, 1.0, p)

# ---------- instruments ----------
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'])}
fr = lambda s: 440 * 2 ** ((12 * (int(s[-1]) + 1) + NOTE[s[:-1]] - 69) / 12)
def modal(f, parts, dur, vel, strike=0.0, lpf=9000):
    n = int(dur * SR); t = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in parts)
    if strike: y = y + strike * bp(rng.standard_normal(n), 900, 4200, 2) * np.exp(-t / .006)
    y = lp(y * np.minimum(1, t / .0015), lpf, 1); return (y / (np.abs(y).max() + 1e-9) * vel).astype(np.float32)
mar = lambda s, v=.5: modal(fr(s), [(1, 1, .3), (3.93, .22, .07), (9.3, .06, .03)], .9, v, .35, 5000)
def ks(s, v=.5, dur=1.2, bright=3200, damp=.996):
    f = fr(s); n = int(dur * SR); P = max(2, int(round(SR / f))); y = np.zeros(n + P + 1); y[:P] = np.convolve(rng.standard_normal(P), [.3, .7], 'same')
    for i in range(P, n, P):
        a = y[i - P:i]; b = np.concatenate([[y[i - P - 1] if i > P else 0], y[i - P:i - 1]]); m = min(P, n - i); y[i:i + m] = (damp * .5 * (a + b))[:m]
    y = lp(y[:n], bright, 2); y *= np.minimum(1, np.arange(n) / (.002 * SR)); return (y / (np.abs(y).max() + 1e-9) * v).astype(np.float32)
gtr = lambda s, v=.5, dur=1.4: ks(s, v, dur, 3400, .997)                        # nylon guitar
piz = lambda s, v=.55, dur=.8: ks(s, v, dur, 1300, .992) * np.exp(-np.arange(int(dur * SR)) / SR / (dur * .45)).astype(np.float32)
mute = lambda s, v=.5: ks(s, v, .5, 1100, .975)                                  # a dull, muted pluck

# ---------- score: D major, 100 bpm (beat 0.6 s), anchored to the marks ----------
mus = np.zeros((N, 2), np.float32); B = .6
def chord(fn, t, notes, v=.45, sp=.05, pan=.15):
    for i, s in enumerate(notes): add(mus, fn(s, v), t + i * sp, 1.0, pan)
# 0–2.7: one plucked note born from the "1"; marimba steps under the running line; ticks climb
add(mus, gtr('D4', .5, 2.0), .07, 1.0, -.15); add(mus, piz('D2', .55, 1.0), .07, 1.0, 0)
for i, s in enumerate(['A3', 'D4', 'F#4', 'D4', 'A3', 'D4']): add(mus, mar(s, .3), c1('line') + i * B / 2, 1.0, .1)
for t, s in zip(C['tick'], ['F#4', 'A4', 'B4']): add(mus, mar(s, .42), t, 1.0, .2)
add(mus, mar('D5', .45), c1('bar'), 1.0, .2); add(mus, piz('A2', .5), c1('bar'), 1.0, 0)
# 29... PHIR?!: a cheeky minor second, then stop
for s in ('G#4', 'A4'): add(mus, mar(s, .55), c1('phir'), 1.0, .2); add(mus, mar(s, .5), c1('phir') + .28, 1.0, .2)
# 4.0–5.0: guitar arpeggio under the claim; silence under the wipe; low hit on the orange 28
chord(gtr, c1('claim'), ['D3', 'A3', 'D4', 'F#4'], .38, B / 2, -.1)
t28 = c1('n28'); add(mus, piz('B1', .7, 1.2), t28, 1.0, 0); chord(mar, t28, ['B3', 'D4', 'F#4'], .45, .04, .15)
# 7.1–8.8: the two days fall away
add(mus, mar('A4', .42), c1('n30'), 1.0, .2); add(mus, mar('F#4', .42), c1('n30') + .3, 1.0, .2)
add(mus, mar('E4', .4), c1('m2'), 1.0, .2); add(mus, mar('C#4', .4), c1('m2') + .3, 1.0, .2); add(mus, piz('F#2', .45), c1('bracket'), 1.0, 0)
# 8.8–10.7: one marimba note per tally, rising; the 13th a dull muted off-note
scale = ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5']
for i, s in enumerate(scale): add(mus, mar(s, .26 + i * .012), c1('tally%d' % i), 1.0, -.25 + i * .04)
add(mus, mute('Bb3', .55), c1('tally12'), 1.0, .25); add(mus, piz('D2', .55), c1('eq13'), 1.0, 0)
# 10.7–14.1: a plucked question on "299 wala plan?", the answer on EXTRA!
for i, s in enumerate(['A3', 'C#4', 'E4', 'G4']): add(mus, gtr(s, .36, 1.0), c1('p299') + i * .16, 1.0, -.15)
add(mus, mar('E4', .35), c1('ring'), 1.0, .2); add(mus, mar('G4', .35), c1('ring') + .2, 1.0, .2)
chord(mar, c1('extra'), ['D4', 'F#4', 'A4', 'D5'], .48, .04, .15); add(mus, piz('D2', .65, 1.0), c1('extra'), 1.0, 0)
# 14.1–17.5: a pizzicato walk follows the orange line; landing note on the pocket
for i, s in enumerate(['D2', 'E2', 'F#2', 'G2', 'A2', 'B2']): add(mus, piz(s, .5), c1('thread') + i * B / 2.4, 1.0, -.1 + i * .05)
chord(gtr, c1('pocket'), ['A3', 'D4'], .38, .08, .1); chord(mar, c1('jeb'), ['A4', 'D5'], .45, .05, .2); add(mus, piz('D2', .6, 1.0), c1('jeb'), 1.0, 0)
# 17.5–21.5: a soft resolve, the chord rolls on the tick and rings out
for i, s in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4']): add(mus, gtr(s, .3, 1.6), c1('pull') + .1 + i * .3, 1.0, -.1 + i * .05)
ck = c1('check'); chord(gtr, ck, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], .44, .035, 0); chord(mar, ck + .02, ['D5', 'F#5', 'A5'], .32, .06, .25); add(mus, piz('D2', .6, 1.6), ck, 1.0, 0)
for dl, g in [(.031, .2), (.047, .14), (.073, .1), (.109, .06)]: kk = int(dl * SR); mus[kk:] += mus[:-kk][:, ::-1] * g       # a little room
gate = np.ones(N); gate[int((wt - .1) * SR):int((t28 - .02) * SR)] = 0; mus *= smooth(gate, .06)[:, None].astype(np.float32)   # silence under the wipe
mus = mus - .3 * np.stack([bp(mus[:, 0], 400, 3500), bp(mus[:, 1], 400, 3500)], 1)                                        # leave room for the voice

# ---------- voice and balance ----------
y, sr = sf.read(os.path.join(HERE, 'out', 'bunty48.wav')); y = y if y.ndim == 1 else y.mean(1)
y = hp(y, 80, 2); y = compress(y / (np.abs(y).max() + 1e-9), thr=.3, ratio=3, att=.004, rel=.1); y = (y / (np.abs(y).max() + 1e-9) * .62).astype(np.float32)
vo = np.zeros((N, 2), np.float32); add(vo, y, 0.0, 1.0, 0)
act = np.abs(vo[:, 0]) > .02; duck = np.clip(smooth(smooth(act.astype(float), .15) > .05, .25), 0, 1)
mus = mus * (1 - .44 * duck)[:, None]; fol = fol * (1 - .3 * duck)[:, None]            # music ~5 dB down under the voice
sp = smooth(act.astype(float), .2) > .05
mg = 10 ** ((db(vo[sp]) - 16.0 - db(mus[sp])) / 20); fg = 10 ** ((db(vo[sp]) - 19.0 - db(fol[sp])) / 20)
bed = mus * mg + fol * fg
mix = limit(bed + vo, .95) * np.clip((E['dur'] - tt) / .5, 0, 1)[:, None] ** .5
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
for i in range(0, int(DUR), 2):
    s = slice(i * SR, (i + 2) * SR); print(f'{i:2d}s  music {db(mus[s] * mg):6.1f}  foley {db(fol[s] * fg):6.1f}  vo {db(vo[s]):6.1f}')
print('voice vs bed (dB, where voice):', round(db(vo[sp]) - db(bed[sp]), 1), ' peak', round(float(np.abs(mix).max()), 3))
