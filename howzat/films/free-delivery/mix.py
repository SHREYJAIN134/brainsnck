"""Mix: Bunty's voice + felt-tip marker on matte paper (driven by the page's pen-downs, events.json) + paper (three
peels, the push through the wheel) + a small "thinking" acoustic score written to the cue map (TREATMENT.md §6):
pizzicato double bass walking, staccato clarinet, shaker and claves, glockenspiel only where red lands. All synthesised
here (Karplus-Strong bass, additive clarinet and glockenspiel, noise percussion); foley recipe after the library's
Marker on Paper demo mix. Near-silences on the first peel and on the push.
usage: LIB=<library> python mix.py   → out/mix.wav (48 kHz stereo; loudness set at mux)"""
import os, sys, json, numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio.sfx import SR, add, bp, lp, hp, compress, limit
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); EV = E['ev']
DUR = E['dur'] + 0.3
N = int(DUR * SR)
rng = np.random.default_rng(16)
cue = {e['name']: e['t'] for e in EV if e['type'] == 'cue'}
peels = [(e['t'], e['d']) for e in EV if e['type'] == 'peel']
push = next((e['t'], e['d']) for e in EV if e['type'] == 'push')
QUIET = [(peels[0][0], peels[0][0] + peels[0][1]), (push[0], push[0] + push[1])]      # music out: paper only
THIN = [(p, p + d) for p, d in peels[1:]]                                               # music thinned

def smooth(x, ms):
    n = max(1, int(SR * ms / 1000)); return np.convolve(x, np.ones(n) / n, 'same')

# ---------- foley: a bullet-tip felt marker on matte paper (STYLE.md §7) ----------
def felt(d, v, seed, bright=1.0):
    n = max(int(d * SR), 64); r = np.random.default_rng(seed)
    x = bp(r.standard_normal(n), 550 * bright, min(5200, (1700 + v * .45) * bright), 2)
    tooth = lp(np.abs(r.standard_normal(n)), 60 + v * .02, 1); tooth = tooth / (np.percentile(tooth, 90) + 1e-9)
    x *= .55 + .45 * np.clip(tooth, 0, 1.6)
    env = np.ones(n); a = min(n // 3, int(.006 * SR)); rel = min(n // 3, int(.025 * SR))
    env[:a] = np.linspace(0, 1, a); env[-rel:] *= np.linspace(1, 0, rel) ** 1.5
    if d > .15 and v > 1400:
        tt = np.arange(n) / SR; f0 = 1750 + 300 * r.random()
        sq = np.sin(2 * np.pi * (f0 * tt + 14 * np.cumsum(lp(r.standard_normal(n), 6, 1)) / SR))
        x += sq * np.clip(lp(np.abs(r.standard_normal(n)), 8, 1) * 6, 0, 1) * .05
    return x * env * np.clip(v / 2500, .35, 1.0) ** .7
def tok(seed, v=1.0):
    r = np.random.default_rng(seed); n = int(.05 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (210 + 40 * r.random()) * tt) * np.exp(-tt / .009) * .6 + bp(r.standard_normal(n), 900, 3200, 2) * np.exp(-tt / .003) * .5) * v

fol = np.zeros((N, 2), np.float32)
for i, e in enumerate(EV):
    k = e['type']; t = e['t']
    if k not in ('line', 'write', 'dash'): continue
    pan, bright = e.get('pan', 0) * .55, (.92 if e.get('col') != 'black' else 1.0)
    if k == 'dash': add(fol, felt(e['d'], e['v'], i, bright), t, .30, pan); add(fol, tok(i, .5), t, .16, pan)
    elif k == 'write':
        x = felt(e['d'], e['v'], i, bright * 1.05); tt = np.arange(len(x)) / SR
        x *= .55 + .45 * np.abs(np.sin(2 * np.pi * (9 + 4 * rng.random()) * tt + rng.random() * 3))
        add(fol, x, t, .30, pan)
        if rng.random() < .55: add(fol, tok(i + 999, .55), t, .14, pan)
    else: add(fol, felt(e['d'], e['v'], i, bright), t, .42, pan); add(fol, tok(i, .8), t, .20, pan)
def peel_sound(d, seed):
    r = np.random.default_rng(seed); n = int((d + .5) * SR); tt = np.arange(n) / SR
    crack = np.zeros(n)
    for _ in range(40):
        j = int(r.uniform(0, .4) * SR); m = int(.006 * SR)
        if j + m < n: crack[j:j + m] += r.standard_normal(m) * np.exp(-np.arange(m) / (.0015 * SR)) * r.uniform(.3, 1)
    crack = bp(crack, 1500, 7000, 2)
    slide = bp(r.standard_normal(n), 400, 3500, 2) * np.clip(np.sin(np.pi * np.clip((tt - .15) / (d + .1), 0, 1)), 0, 1) ** 1.5
    return crack * .5 + slide * .35
for j, (p, d) in enumerate(peels): add(fol, peel_sound(d, 3 + j), p, .9 if j == 0 else .7, .3)
def air(d, seed):
    r = np.random.default_rng(seed); n = int(d * SR); tt = np.arange(n) / SR
    x = lp(r.standard_normal(n), 900, 2) * (tt / d) ** 2.2
    return x / (np.abs(x).max() + 1e-9)
add(fol, air(push[1], 5), push[0], .16, .2)
room = lp(rng.standard_normal(N), 420, 2) * .0035
fol += np.stack([room, np.roll(room, 1301)], 1).astype(np.float32)

# ---------- score: 100 bpm, beat 0.6 s, bar 2.4 s (cue map) ----------
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'])}
def nm(s): return 12 * (int(s[-1]) + 1) + NOTE[s[:-1]]
def pizz(freq, dur=.7, vel=.6):                     # plucked double bass (Karplus-Strong), short and woody
    n = int(dur * SR); P = max(2, int(round(SR / freq))); y = np.zeros(n + P + 1)
    y[:P] = np.convolve(rng.standard_normal(P), [.35, .65], 'same')
    for k in range(P, n, P):
        a = y[k - P:k]; b = y[k - P - 1:k - 1] if k - P - 1 >= 0 else np.concatenate([[0], y[k - P:k - 1]])
        m = min(P, n - k); y[k:k + m] = (.993 * .5 * (a + b))[:m]
    y = lp(y[:n], 900, 2) + .5 * bp(y[:n], 60, 220, 2)
    env = np.minimum(1, np.arange(n) / (.003 * SR)) * np.exp(-np.arange(n) / SR / (dur * .38))
    y = y * env; return (y / (np.abs(y).max() + 1e-9) * vel).astype(np.float32)
def clar(freq, dur=.16, vel=.4):                    # staccato clarinet: odd harmonics, soft attack
    n = int(dur * SR); t = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * freq * h * t) for h, a in [(1, 1), (3, .42), (5, .22), (7, .1), (9, .05)])
    env = np.minimum(1, t / .012) * np.minimum(1, (dur - t) / .04).clip(0, 1)
    return (lp(y * env, 3500, 2) / 3 * vel).astype(np.float32)
def glock(freq, dur=1.6, vel=.5):
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / .55) + .35 * np.sin(2 * np.pi * freq * 2.76 * t) * np.exp(-t / .18) + .12 * np.sin(2 * np.pi * freq * 5.4 * t) * np.exp(-t / .06)
    y *= np.minimum(1, t / .002); return (y / (np.abs(y).max() + 1e-9) * vel).astype(np.float32)
def shaker(v=1.0):
    n = int(.06 * SR); tt = np.arange(n) / SR
    return (bp(rng.standard_normal(n), 5000, 11000, 2) * np.minimum(1, tt / .008) * np.exp(-tt / .022) * v).astype(np.float32)
def claves(v=1.0):
    n = int(.12 * SR); tt = np.arange(n) / SR
    return ((np.sin(2 * np.pi * 2480 * tt) * np.exp(-tt / .02) + .3 * np.sin(2 * np.pi * 3750 * tt) * np.exp(-tt / .01)) * v).astype(np.float32)

BEAT = .6
mus = np.zeros((N, 2), np.float32)
def walk(t0, notes, vel=.55, step=BEAT):
    for i, n_ in enumerate(notes):
        if n_: add(mus, pizz(midi(nm(n_)), .7, vel), t0 + i * step, 1.0, -.08)
# A, sheet ① (0–7.0): the bass walks the problem forward; shaker from 2.0; clarinet joins on the red gap
walk(0.0, ['D2', 'F2', 'A2', 'C3', 'D3', 'C3', 'A2', 'G2', 'G2', 'Bb2', 'D3', 'C3'])
for k in range(int((6.95 - 2.0) / (BEAT / 2))): add(mus, shaker(.9 if k % 2 == 0 else .55), 2.0 + k * BEAT / 2, 1.0, .25 if k % 2 else -.25)
for i, n_ in enumerate(['A4', 'C5', 'D5', 'C5', 'A4', 'G4', 'A4', 'C5']): add(mus, clar(midi(nm(n_))), cue['gap'] + .3 + i * BEAT / 2 + BEAT / 4, 1.0, .25)
for n_, dt in [('A5', 0), ('E6', .25)]: add(mus, glock(midi(nm(n_)), 1.6, .5), cue['gap'] + dt, 1.0, .3)          # the unknown: left hanging
for n_, dt in [('D6', 0), ('F6', .12), ('A6', .24)]: add(mus, glock(midi(nm(n_)), 1.6, .45), cue['fill'] + dt, 1.0, .3)
add(mus, pizz(midi(nm('D2')), .9, .7), cue['fill'], 1.0, 0)
# near-silence: the first peel (7.0–7.5), paper only
# B, sheet ② (7.5–11.35): lighter; bass + claves on 2 and 4
walk(7.5, ['D2', None, 'A2', None, 'F2', None, 'C3', None, 'Bb2', None, 'F2', None])
for k in range(6): add(mus, claves(.32), 7.5 + BEAT + k * 2 * BEAT, 1.0, -.3)
for n_, dt in [('F5', 0), ('A5', .1), ('C6', .2)]: add(mus, glock(midi(nm(n_)), 1.4, .42), cue['same'] + dt, 1.0, .3)
# near-silence: the push through the wheel (11.35–11.84), a breath of air; a low pluck on the cut
add(mus, pizz(midi(nm('D2')), .9, .75), push[0] + push[1], 1.0, 0)
# C, sheet ③ (11.84–16.25): full; the walk rises into ₹199
walk(12.44, ['D2', 'E2', 'F2', 'G2', 'A2', 'Bb2', 'C3'])
for k in range(int((16.2 - 12.0) / (BEAT / 2))): add(mus, shaker(.85 if k % 2 == 0 else .5), 12.0 + k * BEAT / 2, 1.0, .25 if k % 2 else -.25)
for i, n_ in enumerate(['D5', 'F5', 'E5', 'D5', 'C5', 'D5']): add(mus, clar(midi(nm(n_))), 12.6 + i * BEAT / 2 + BEAT / 4, 1.0, .25)
for i, n_ in enumerate(['C6', 'D6', 'E6', 'F6']): add(mus, glock(midi(nm(n_)), .8, .32 + .05 * i), cue['moved'] + i * .1, 1.0, .25)
add(mus, glock(midi(nm('A6')), 1.8, .5), cue['flag'], 1.0, .3); add(mus, pizz(midi(nm('F2')), .9, .7), cue['flag'], 1.0, 0)
walk(15.2, ['F2', 'A2'])
# D, sheet ④ (16.65–19.15): the bass sits on A (unresolved) until the red circle resolves it to F major
walk(16.8, ['A1', 'A1', 'A1', 'A1'], .5)
for i, n_ in enumerate(['E5', 'C#5', 'E5']): add(mus, clar(midi(nm(n_)), .22, .32), 17.1 + i * BEAT, 1.0, .25)
c = cue['circle']
add(mus, pizz(midi(nm('F1')), 1.2, .75), c, 1.0, 0)
for n_, dt in [('F5', 0), ('A5', .06), ('C6', .12), ('F6', .18)]: add(mus, glock(midi(nm(n_)), 2.0, .45), c + dt, 1.0, .3)
walk(c + BEAT, ['C2', 'F2'], .45)
# E, the end page (20.72–23.7): soft bass, the tick rings, the chord settles
walk(20.8, ['F2', None, 'C2'], .4)
tk = cue['tick']
add(mus, pizz(midi(nm('F1')), 1.6, .6), tk, 1.0, 0)
for n_, dt in [('C6', 0), ('F6', .1), ('A6', .2), ('C7', .3)]: add(mus, glock(midi(nm(n_)), 2.4, .42), tk + dt, 1.0, .3)
for dl, g in [(.031, .2), (.047, .15), (.073, .1), (.109, .07)]:   # a little room
    k = int(dl * SR); mus[k:] += mus[:-k][:, ::-1] * g
gate = np.ones(N, np.float32); fd = int(.08 * SR)
for a, b in QUIET:
    i0, i1 = int(a * SR), int(b * SR); gate[i0:i1] = 0; gate[max(0, i0 - fd):i0] = np.linspace(1, 0, min(fd, i0))
for a, b in THIN:
    i0, i1 = int(a * SR), int(b * SR); gate[i0:i1] = np.minimum(gate[i0:i1], .4)
gate = smooth(gate, 40).astype(np.float32)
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
fol = fol * (1 - 0.30 * duck)[:, None]

def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
spoken = smooth(act.astype(float), 200) > .05
# set the bed so the voice sits ~14 dB above it where Bunty speaks (music ~2 dB over the marker)
mg = 10 ** ((db(vo[spoken]) - 16.0 - db(mus[spoken])) / 20)
fg = 10 ** ((db(vo[spoken]) - 18.0 - db(fol[spoken])) / 20)
mix = mus * mg + fol * fg + vo
mix = limit(mix, .95)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
for i in range(0, int(DUR), 2):
    sl = slice(i * SR, (i + 2) * SR)
    print(f'{i:2d}s  music {db(mus[sl] * mg):6.1f}  foley {db(fol[sl] * fg):6.1f}  vo {db(vo[sl]):6.1f}')
print('voice vs bed (dB, where voice):', round(db(vo[spoken]) - db((mus * mg + fol * fg)[spoken]), 1))
print('mix.wav', mix.shape, 'peak', float(np.abs(mix).max()))
