"""Mix: Bunty's voice + whiteboard foley from the page's events + a small synthesised score (TREATMENT.md, cue map).
Foley: every stroke sounds (felt-on-gloss noise shaped by the engine's hand-speed curve, a nib tick, stick-slip grains,
an occasional dry-erase squeak; each pen slightly different; pan = the stroke's screen x), magnets (drop click + steel
modes + board thump, a felt slide, a soft sink, the far-side lift-off), an air pass on the pull-back, the marker cap.
Score (no samples): a triangle-pluck arpeggio in A minor at 100 bpm; kalimba pings for the electron; a sine bass for
the wave; a pad on "tunnelling"; up a fourth at the pull-back; a bright chord on "follow". Real silence 3.62-4.07,
near-silence before "Ye hai tunnelling". usage: LIB=<library> python mix.py -> out/mix.wav (48 kHz stereo)"""
import json, os, sys
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, whoosh
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); EV = E['ev']
DUR = E['dur'] + 0.2; N = int(DUR * SR); tt = np.arange(N) / SR
C = {}
for e in EV:
    if e['type'] == 'cue': C.setdefault(e['name'], []).append(e)
c1 = lambda k: C[k][0]['t']
rng = np.random.default_rng(22)
def smooth(x, sec):
    k = max(1, int(sec * SR)); return np.convolve(x, np.ones(k) / k, 'same')
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
T = lambda d: np.arange(int(d * SR)) / SR
mus = np.zeros((N, 2), np.float32); fol = np.zeros((N, 2), np.float32)
def put(buf, x, t, g=1., pan=0.):
    if 0 <= t < DUR: add(buf, np.asarray(x, np.float32), t, g, pan)

# ---------- marker on a glossy board ----------
_band = {}
def band(n, lo, hi):
    k = (int(lo), int(hi))
    if k not in _band: _band[k] = bp(rng.standard_normal(SR * 6), lo, hi, 2).astype(np.float32)
    b = _band[k]; i = int(rng.integers(0, len(b) - n - 1)); return b[i:i + n]
def marker(dur, length, kind, pen, z=1.):
    d = max(.03, dur); n = int(d * SR); u = np.linspace(0, 1, n)
    v = 1 - .8 * np.cos(2 * np.pi * u)
    if kind == 'dash': v = np.ones(n) * 1.2
    a = (v / 1.8) ** .8 * np.minimum(1, u * d / .006) * np.minimum(1, (1 - u) * d / .012)
    br = {'black': 1.0, 'black2': .96, 'orange': 1.12, 'blue': .9}.get(pen, 1.)
    hiss = band(n, 2200 * br, 7500 * br) * (.55 + .45 * v / 1.8)
    body = band(n, 500 * br, 1500 * br) * .45
    grain = (rng.random(n) < .004 * (1 + v)) * rng.standard_normal(n) * .8
    x = (hiss + body + bp(grain, 1500, 6000)) * a
    if kind != 'dash' and length > 160 and d > .2 and rng.random() < .3:
        s0 = rng.uniform(.15, .5) * d; sd = min(d - s0, rng.uniform(.06, .14))
        if sd > .03:
            m = int(sd * SR); ts = np.arange(m) / SR; f0 = rng.uniform(1500, 2500) * br
            f = f0 * (1 + .03 * np.sin(2 * np.pi * rng.uniform(7, 13) * ts))
            sq = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * ts / sd) ** 1.5 * .3
            i0 = int(s0 * SR); x[i0:i0 + m] += sq[:len(x) - i0]
    k = int(.004 * SR); x[:k] += bp(rng.standard_normal(k), 2500, 6500) * np.linspace(1, 0, k) * 1.4
    return x * .32 * min(1.3, max(.45, z) ** .5)
def tap(z=1.):
    n = int(.03 * SR); return bp(rng.standard_normal(n), 1800, 6000) * np.exp(-T(.03) / .004) * .36 * min(1.3, max(.45, z) ** .5)
def ring(fs, taus, amps, d):
    x = np.zeros(int(d * SR)); t = T(d)
    for f, ta, am in zip(fs, taus, amps): x += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / ta) * am
    return x
def magnet(big=0, soft=0):
    d = .5; x = np.zeros(int(d * SR)); k = int(.005 * SR)
    x[:k] += bp(rng.standard_normal(k), 2000, 9000) * np.linspace(1, 0, k) * 1.5
    x += ring([830, 1370, 2210, 3120], [.07, .05, .035, .02], [.35, .25, .15, .08], d)
    x += ring([140 + 30 * big], [.09 + .06 * big], [.9 + .6 * big], d) * .9
    return x * (.55 + .35 * big) * (.5 if soft else 1)
def magnet_off():
    d = .35; x = lp(rng.standard_normal(int(d * SR)), 1800) * np.minimum(1, T(d) / .15) * np.exp(-T(d) / .1) * .25
    k = int(.004 * SR); x[:k] += bp(rng.standard_normal(k), 2500, 8000) * .8; return x
def slide(d, v=1.):
    n = int(d * SR); t = T(d); x = bp(rng.standard_normal(n), 300, 2200) * (.6 + .4 * np.sin(np.pi * t / d)) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .05)
    return x * .16 * v
def thud(v=1.):
    d = .4; return (ring([95, 180], [.08, .05], [1, .4], d) + lp(rng.standard_normal(int(d * SR)), 600) * np.exp(-T(d) / .03) * .5) * .6 * v
def cap_on():
    d = .2; x = np.zeros(int(d * SR))
    for kk, o in enumerate([0, .045]):
        i = int(o * SR); k = int(.006 * SR); x[i:i + k] += bp(rng.standard_normal(k), 2500, 9000) * np.linspace(1, 0, k) * (1 - .4 * kk)
        r = ring([2600], [.015], [.4], .06); x[i:i + len(r)] += r
    return x * .7

for e in EV:
    ty, t = e['type'], e['t']; pan = e.get('pan', 0); z = e.get('z', 1); off = .35 if e.get('on', 1) == 0 else 1
    if ty in ('stroke', 'write', 'dash'): put(fol, marker(e['dur'], e['len'], ty, e.get('pen'), z), t, off * (.8 if ty == 'write' else 1.), pan)
    elif ty == 'tap': put(fol, tap(z), t, off, pan)
for e in C.get('ballDrop', []): put(fol, magnet(), e['t'], 1.0, -.25)
for e in C.get('ballRoll', []): put(fol, slide(e['d'], 1.2), e['t'], 1, -.2)
put(fol, magnet(big=1), c1('ballHit'), 1.15, 0); put(fol, thud(1.0), c1('ballHit'), 1, 0)
for e in C.get('eDrop', []): put(fol, magnet(big=e.get('big', 0), soft=e.get('soft', 0)), e['t'], .9, .15)
put(fol, slide(C['eSlide'][0]['d'], .8), C['eSlide'][0]['t'], 1, -.1)
put(fol, thud(.45), c1('eSink'), 1, 0); put(fol, magnet_off(), c1('eSink') + .05, .6, 0)
put(fol, magnet_off(), c1('eOut'), .8, .3); put(fol, magnet(soft=1), c1('eLand'), 1, .3)
for e in C.get('magOff', []): put(fol, magnet_off(), e['t'], .9, .2)
put(fol, whoosh(1.0, .7), c1('pull') + .05, .45, 0); put(fol, whoosh(.9, .5), c1('pan'), .35, 0)
put(fol, cap_on(), c1('capOn'), 1, .4)
# pens flying in / out of frame
by_pen = {}
for e in EV:
    if e['type'] in ('stroke', 'write', 'dash', 'tap'): by_pen.setdefault(e['pen'], []).append(e)
for pen, L in by_pen.items():
    L.sort(key=lambda e: e['t'])
    for a, b in zip(L, L[1:]):
        if b['t'] - (a['t'] + a['dur']) > .75:
            put(fol, whoosh(.36, .3), a['t'] + a['dur'], .5, .5); put(fol, whoosh(.4, .35), b['t'] - .4, .5, .4)

# ---------- score ----------
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'])}
midi = lambda s: 12 * (int(s[-1]) + 1) + NOTE[s[:-1]]
fq = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, v=.5, d=.5, bright=3200):
    t = T(d); f = fq(m); y = sum((1 / k ** 2) * (-1) ** ((k - 1) // 2) * np.sin(2 * np.pi * f * k * t) for k in (1, 3, 5, 7))
    y = y * np.exp(-t / .16) * np.minimum(1, t / .003); y = lp(y, bright, 1); return (y / (np.abs(y).max() + 1e-9) * v).astype(np.float32)
def kal(m, v=.5):
    d = 1.3; t = T(d); f = fq(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / .5) + .18 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .05) + .05 * np.sin(2 * np.pi * f * 8.9 * t) * np.exp(-t / .02)
    y = y * np.minimum(1, t / .0015) + bp(rng.standard_normal(len(t)), 900, 4200, 2) * np.exp(-t / .006) * .12
    return (y / (np.abs(y).max() + 1e-9) * v).astype(np.float32)
def bass(m, v=.5, d=.55):
    t = T(d); f = fq(m); y = np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)
    y *= np.minimum(1, t / .01) * np.exp(-t / .35); return (y / (np.abs(y).max() + 1e-9) * v).astype(np.float32)
def pad(ms, t0, t1, v=.06):
    d = t1 - t0; t = T(d); y = np.zeros(len(t))
    for m in ms:
        for det in (-.12, .12): y += np.sin(2 * np.pi * fq(m + det) * t) + .2 * np.sin(4 * np.pi * fq(m + det) * t)
    y = lp(y, 2200) * np.minimum(1, t / .6) * np.minimum(1, (d - t) / .8); return (y / (np.abs(y).max() + 1e-9) * v).astype(np.float32)
BEAT = .6; t_arp = .1
CH = [('A', [57, 64, 69, 72, 76, 72, 69, 64]), ('F', [53, 60, 65, 69, 72, 69, 65, 60]), ('C', [48, 55, 60, 64, 67, 64, 60, 55]), ('G', [55, 62, 67, 71, 74, 71, 67, 62])]
ROOT = {'A': 45, 'F': 41, 'C': 48, 'G': 43}
keyUp = c1('keyUp'); fol_t = c1('follow'); END = E['dur']
i = 0; t = t_arp
while t < fol_t - .05:
    bar = int((t - t_arp) / (8 * BEAT / 2)); ch, notes = CH[bar % 4]; step = int(round((t - t_arp) / (BEAT / 2))) % 8
    tr = 5 if t >= keyUp else 0
    lvl = .3 if t < 5.6 else .26
    put(mus, pluck(notes[step] + tr, lvl * (1.0 if step % 2 == 0 else .75)), t, 1, -.25 + .5 * (step % 2))
    if 5.55 <= t and step % 2 == 0: put(mus, bass(ROOT[ch] + tr, .5), t, 1, 0)   # the wave: a bass in quarters
    t += BEAT / 2
for k, m in enumerate([76, 81]): put(mus, kal(m, .45), c1('eDrop') - .02 + k * .09, 1, .2)            # electron arrives
put(mus, kal(88, .55), c1('ping'), 1, .3); put(mus, kal(81, .4), c1('ping') + .11, 1, .35)            # first sound after the silence
put(mus, kal(84, .45), c1('eLand'), 1, .3)
for e in C['eDrop'][1:]: put(mus, kal(84 if e.get('big') else 76, .45), e['t'], 1, .25)
tu = c1('tunnel'); put(mus, pad([57, 64, 69, 72], tu, keyUp + .1, .07), tu, 1, 0)
put(mus, pad([62, 69, 74, 77], keyUp, fol_t + .2, .06), keyUp, 1, 0)
sw = T(1.05); f = 600 * 2 ** (sw / 1.05 * 1.6); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * sw / 1.05) ** 2 * .12; put(mus, y, keyUp, 1, 0)   # rising sweep on the pull-back
for k, m in enumerate([62, 69, 74, 78, 81, 86]): put(mus, kal(m, .34), fol_t + .08 + k * .035, 1, -.3 + k * .12)   # D major on "follow"
put(mus, pad([62, 66, 69, 74], fol_t + .05, END, .07), fol_t + .05, 1, 0); put(mus, bass(38, .55, 1.6), fol_t + .05, 1, 0)
for dl, gg in [(.031, .2), (.047, .14), (.073, .1), (.109, .06)]: kk = int(dl * SR); mus[kk:] += mus[:-kk][:, ::-1] * gg

# ---------- silences ----------
gate = np.ones(N)
for a0, b0 in [(c1('silence'), c1('ping') - .01), (c1('hush'), c1('tunnel') + .05)]:
    gate[int(a0 * SR):int(b0 * SR)] = 0
mus *= smooth(gate, .04)[:, None].astype(np.float32)
fgate = np.ones(N); fgate[int((c1('silence') + .1) * SR):int((c1('ping') - .01) * SR)] = .35
fol *= smooth(fgate, .04)[:, None].astype(np.float32)
room = lp(rng.standard_normal(N), 500, 2) * .004; fol += np.stack([room, np.roll(room, 1301)], 1).astype(np.float32)
mus = mus - .3 * np.stack([bp(mus[:, 0], 400, 3500), bp(mus[:, 1], 400, 3500)], 1)

# ---------- voice and balance ----------
y, sr = sf.read(os.path.join(HERE, 'out', 'bunty48.wav')); y = y if y.ndim == 1 else y.mean(1)
y = hp(y, 80, 2); y = compress(y / (np.abs(y).max() + 1e-9), thr=.3, ratio=3, att=.004, rel=.1); y = (y / (np.abs(y).max() + 1e-9) * .62).astype(np.float32)
vo = np.zeros((N, 2), np.float32); add(vo, y, 0.0, 1.0, 0)
act = np.abs(vo[:, 0]) > .02; duck = np.clip(smooth(smooth(act.astype(float), .15) > .05, .25), 0, 1)
mus = mus * (1 - .44 * duck)[:, None]; fol = fol * (1 - .25 * duck)[:, None]          # music ~5 dB down under the voice
sp = smooth(act.astype(float), .2) > .05
mg = 10 ** ((db(vo[sp]) - 16.5 - db(mus[sp])) / 20); fg = 10 ** ((db(vo[sp]) - 18.5 - db(fol[sp])) / 20)
bed = mus * mg + fol * fg
mix = limit(bed + vo, .95) * np.clip((E['dur'] - tt) / .5, 0, 1)[:, None] ** .5
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
for i in range(0, int(DUR), 2):
    s = slice(i * SR, (i + 2) * SR); print(f'{i:2d}s  music {db(mus[s] * mg):6.1f}  foley {db(fol[s] * fg):6.1f}  vo {db(vo[s]):6.1f}')
print('voice vs bed (dB, where voice):', round(db(vo[sp]) - db(bed[sp]), 1), ' peak', round(float(np.abs(mix).max()), 3))
