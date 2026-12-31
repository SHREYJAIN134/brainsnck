"""Mix: Bunty's voice + chalk foley (one grain chain per stroke from the page's `chalk` events, orange chalk softer and
duller), a felt pass for the wipe, air on the whip and the pull-back, very low room tone, and a small score written to
the cue map: plucked nylon guitar (Karplus-Strong), marimba and pizzicato bass, all synthesised here.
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
for t, d, f, g, p in [(c1('whip') - .03, .45, 3200, .12, .2), (c1('pull') - .05, 1.0, 2200, .06, 0)]:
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
# 0–4.1: a plucked note on HAWK-EYE; marimba steps along the dotted path; two ticks climb
add(mus, gtr('D4', .5, 2.0), c1('he'), 1.0, -.15); add(mus, piz('D2', .55, 1.0), c1('he'), 1.0, 0)
add(mus, mar('A4', .35), c1('ball'), 1.0, .1)
for i, s in enumerate(['A3', 'B3', 'D4', 'E4', 'F#4', 'A4']): add(mus, mar(s, .28), c1('cross') - .5 + i * .09, 1.0, -.2 + i * .07)
chord(mar, c1('cross'), ['D5', 'F#5'], .4, .05, .25)
add(mus, mar('F#4', .42), c1('tick1'), 1.0, .2); add(mus, mar('A4', .45), c1('tick2'), 1.0, .2)
# 4.1–6.4: a question on the electron, a dull answer on NAHI!
for i, s in enumerate(['A3', 'C#4', 'E4', 'G4']): add(mus, gtr(s, .34, 1.0), c1('el') + i * .16, 1.0, -.15)
add(mus, mute('Bb3', .55), c1('nahi'), 1.0, .2); add(mus, piz('D2', .6), c1('nahi'), 1.0, 0)
# 6.4–9.9: a tall note on the sharp bump, low smeared notes on the wide one
chord(gtr, c1('bumpA'), ['D3', 'A3', 'D4', 'F#4'], .36, B / 2, -.1)
add(mus, mar('D5', .42), c1('bumpA') + .45, 1.0, .2)
for i, s in enumerate(['F#3', 'E3', 'D3']): add(mus, piz(s, .45, 1.0), c1('bumpB') + i * .22, 1.0, .1)
# 9.9–12.5: the wrong idea, silence under the wipe, the rule in orange lands low
chord(gtr, c1('galti'), ['B2', 'F#3', 'B3'], .34, .12, -.1)
tr = c1('rule'); add(mus, piz('B1', .7, 1.2), tr, 1.0, 0); chord(mar, tr, ['B3', 'D4', 'F#4'], .45, .04, .15)
# 12.5–15.0: a rising line under the formula; a chord on UNCERTAINTY and the box
for i, s in enumerate(['D4', 'E4', 'F#4', 'A4', 'B4', 'D5']): add(mus, mar(s, .3 + i * .02), c1('formula') + i * .18, 1.0, -.1 + i * .05)
chord(mar, c1('up'), ['D4', 'F#4', 'A4', 'D5'], .48, .04, .15); add(mus, piz('D2', .65, 1.0), c1('up'), 1.0, 0)
add(mus, mar('A5', .3), c1('box'), 1.0, .25)
# 15.0–17.5: a heavy low pluck for the ball, a light settle on ~0
add(mus, piz('D2', .6, 1.2), c1('heavy'), 1.0, 0); add(mus, gtr('A3', .34, 1.2), c1('heavy') + .1, 1.0, -.1)
chord(mar, c1('zero'), ['A4', 'D5'], .4, .05, .2)
# 17.5–21.6: a soft resolve, the chord rolls on the tick and rings out
for i, s in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4']): add(mus, gtr(s, .3, 1.6), c1('pull') + .1 + i * .3, 1.0, -.1 + i * .05)
ck = c1('check'); chord(gtr, ck, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], .44, .035, 0); chord(mar, ck + .02, ['D5', 'F#5', 'A5'], .32, .06, .25); add(mus, piz('D2', .6, 1.6), ck, 1.0, 0)
t28 = tr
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
