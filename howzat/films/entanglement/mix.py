"""Mix: Bunty's voice + foley from the film's cue events (pops as the figures arrive, a filtered sweep for the link, soft
taps when a particle is shown, air on the pans, a paper rustle for the message and a dry cross, quick blips for the random
flicker, an alarm blip when the thief breaks the link) + a small score written to the cue map in the style's palette, all
synthesised here: modal bars (kalimba, celesta, marimba, glockenspiel, vibraphone), Karplus-Strong pizzicato and harp, a
soft sine pad. A near-silence just before the alarm. usage: LIB=<library> python mix.py -> out/mix.wav (48 kHz stereo)"""
import json, os, sys
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, click, whoosh, thump
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); EV = E['ev']
DUR = E['dur'] + 0.2; N = int(DUR * SR); tt = np.arange(N) / SR
C = {}
for e in EV:
    if e['type'] == 'cue': C.setdefault(e['name'], []).append(e)
c1 = lambda k: C[k][0]['t']
rng = np.random.default_rng(31)
def smooth(x, sec):
    k = max(1, int(sec * SR)); return np.convolve(x, np.ones(k) / k, 'same')
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)

# ---------- instruments ----------
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'])}
fr = lambda s: 440 * 2 ** ((12 * (int(s[-1]) + 1) + NOTE[s[:-1]] - 69) / 12)
def modal(f, parts, dur, vel, strike=0.0, lpf=9000):
    n = int(dur * SR); t = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in parts)
    if strike: y = y + strike * bp(rng.standard_normal(n), 900, 4200, 2) * np.exp(-t / .006)
    y = lp(y * np.minimum(1, t / .0015), lpf, 1); return (y / (np.abs(y).max() + 1e-9) * vel).astype(np.float32)
mar = lambda s, v=.5: modal(fr(s), [(1, 1, .3), (3.93, .22, .07), (9.3, .06, .03)], .9, v, .3, 5000)
kal = lambda s, v=.5: modal(fr(s), [(1, 1, .45), (5.4, .18, .05), (8.9, .05, .02)], 1.2, v, .15, 7000)
cel = lambda s, v=.5: modal(fr(s), [(1, 1, .5), (2, .25, .2), (3, .1, .1)], 1.2, v, .1, 9000)
glk = lambda s, v=.5: modal(fr(s), [(1, 1, .7), (2.76, .3, .25), (5.4, .12, .1)], 1.4, v, .2, 11000)
def vib(s, v=.5, dur=2.4):
    y = modal(fr(s), [(1, 1, 1.1), (4, .12, .3), (10, .03, .08)], dur, v, .05, 7000)
    return (y * (1 + .25 * np.sin(2 * np.pi * 5.5 * np.arange(len(y)) / SR))).astype(np.float32)
def ks(s, v=.5, dur=1.2, bright=3200, damp=.996):
    f = fr(s); n = int(dur * SR); P = max(2, int(round(SR / f))); y = np.zeros(n + P + 1); y[:P] = np.convolve(rng.standard_normal(P), [.3, .7], 'same')
    for i in range(P, n, P):
        a = y[i - P:i]; b = np.concatenate([[y[i - P - 1] if i > P else 0], y[i - P:i - 1]]); m = min(P, n - i); y[i:i + m] = (damp * .5 * (a + b))[:m]
    y = lp(y[:n], bright, 2); y *= np.minimum(1, np.arange(n) / (.002 * SR)); return (y / (np.abs(y).max() + 1e-9) * v).astype(np.float32)
piz = lambda s, v=.55, dur=.8: ks(s, v, dur, 1300, .992) * np.exp(-np.arange(int(dur * SR)) / SR / (dur * .45)).astype(np.float32)
harp = lambda s, v=.45, dur=1.6: ks(s, v, dur, 4200, .998)
def pad(notes, t0, t1, v=.06):
    n = int((t1 - t0) * SR); t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * fr(s) * t) + .3 * np.sin(2 * np.pi * fr(s) * 2.002 * t) for s in notes)
    env = np.minimum(1, t / .6) * np.clip((n / SR - t) / .8, 0, 1)
    return (y / len(notes) * env * v).astype(np.float32)

mus = np.zeros((N, 2), np.float32); fol = np.zeros((N, 2), np.float32)
def chord(fn, t, notes, v=.45, sp=.04, pan=.1):
    for i, s in enumerate(notes): add(mus, fn(s, v), t + i * sp, 1.0, pan)
def tick(t, v=.5, pan=.35, pitch=1.0):                       # the countdown: a small dry wooden tick
    n = int(.06 * SR); x = bp(rng.standard_normal(n), 1800 * pitch, 5200 * pitch, 2) * np.exp(-np.arange(n) / SR / .008)
    tone = np.sin(2 * np.pi * 1450 * pitch * np.arange(n) / SR) * np.exp(-np.arange(n) / SR / .012)
    y = .7 * x / (np.abs(x).max() + 1e-9) + .5 * tone; add(fol, (y * v * .5).astype(np.float32), t, 1.0, pan)
def air(t, d, f=2400, g=.1, pan=0.0): add(fol, (lp(whoosh(d, 1.0), f) * g).astype(np.float32), t, 1.0, pan)
def tap(t, g=.18, pan=0.0, f=700):                            # a soft rounded tap (two palms, a finger on a button)
    n = int(.09 * SR); tn = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * tn) * np.exp(-tn / .018) + .4 * lp(rng.standard_normal(n), 2500) * np.exp(-tn / .006)
    add(fol, (y / np.abs(y).max() * g).astype(np.float32), t, 1.0, pan)
def blip(t, g=.06, f0=900, f1=1500, pan=0.0):
    n = int(.08 * SR); tn = np.arange(n) / SR; f = np.linspace(f0, f1, n)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tn / tn[-1]) ** 2; add(fol, (y * g).astype(np.float32), t, 1.0, pan)

# ---------- 0–4.2: two pops, a harp rising as the pair is held, a sweep for the link ----------
for e in C['pop']: blip(e['t'], .06, 700, 1300, e.get('pan', 0) * .6); add(mus, piz('D2', .5, .8), e['t'], 1.0, e.get('pan', 0) * .3)
add(mus, kal('A4', .36), C['pop'][0]['t'] + .05, 1.0, -.3); add(mus, kal('C#5', .36), C['pop'][1]['t'] + .05, 1.0, .3)
for e in C['hold']: tap(e['t'], .1, e['pan'] * .6, 760)
lk = C['link'][0]; n = int(lk['d'] * SR + .2 * SR); sw = bp(rng.standard_normal(n), 1500, 6000) * np.sin(np.linspace(0, np.pi, n)) ** 2 * .035
pan = np.linspace(-.7, .7, n); add(fol, (sw * 1.0).astype(np.float32), lk['t'], 1.0, 0)
for i, s in enumerate(['D4', 'F#4', 'A4', 'D5']): add(mus, harp(s, .3, 1.6), lk['t'] + i * .14, 1.0, -.3 + .2 * i)
add(mus, pad(['D3', 'A3', 'F#4'], lk['t'] + .3, c1('lift') + .2, .04), lk['t'] + .3, 1.0, 0)
# ---------- 4.2–9.5: UP (bright), the pan, DOWN (low), "hamesha ulta" as a two-note answer ----------
air(c1('lift'), .3, 2600, .05, -.3)
u = c1('up'); tap(u, .14, -.3, 900); add(mus, glk('A5', .4), u, 1.0, -.3); add(mus, kal('D5', .4), u, 1.0, -.2)
air(c1('pan') - .05, C['pan'][0]['d'] + .2, 2400, .07, .2)
d = c1('down'); tap(d, .16, .3, 420); add(mus, mar('D3', .55), d, 1.0, .3); add(mus, piz('D2', .7, 1.1), d, 1.0, .1)
ul = c1('ulta'); add(mus, cel('A5', .38), ul, 1.0, -.2); add(mus, cel('D4', .38), ul + .18, 1.0, .2)
# ---------- 9.5–11.8: the name, a vibraphone chord ----------
ti = c1('title'); chord(vib, ti, ['D4', 'F#4', 'A4', 'D5'], .32, .05, .1); add(mus, piz('D2', .6, 1.2), ti, 1.0, 0)
# ---------- 11.8–14.5: the message rustles along, a dry cross; random blips, always paired ----------
ms = C['msg'][0]; add(fol, (bp(rng.standard_normal(int(ms['d'] * SR)), 600, 4000) * .03).astype(np.float32), ms['t'], 1.0, -.1)
cr = c1('cross'); tap(cr, .18, 0, 300); add(mus, mar('F3', .5), cr, 1.0, 0)
for e in C['flick']: blip(e['t'], .04, 1300 if e['k'] % 2 else 900, 1600 if e['k'] % 2 else 700, -.4); blip(e['t'] + .01, .04, 900 if e['k'] % 2 else 1300, 700 if e['k'] % 2 else 1600, .4)
st = c1('settle'); add(mus, kal('E5', .36), st, 1.0, -.2); add(mus, kal('A4', .36), st + .1, 1.0, .2)
# ---------- 14.5–17.4: the thief (a sly pizzicato), silence, the alarm ----------
ch = c1('chor'); blip(ch, .05, 600, 1000, 0)
for i, s in enumerate(['D3', 'F3', 'G#3', 'B3', 'D4']): add(mus, piz(s, .4, .5), ch + .1 + i * .22, 1.0, -.1 + .05 * i)
al = c1('alarm')
for k in range(3): blip(al + k * .16, .09, 1800, 1200, 0)
add(fol, (lp(thump(1.0, 70), 600) * .22).astype(np.float32), al, 1.0, 0); chord(vib, al + .05, ['F4', 'B4', 'D5'], .3, .04, 0)
# ---------- 17.4–21.4: a light pizzicato walk into D major; the handle on a kalimba; the FOLLOW tick on a bright chord ----------
fo = c1('fol')
for i, s in enumerate(['D2', 'E2', 'F#2', 'G2', 'A2', 'B2', 'C#3']): add(mus, piz(s, .45, .6), fo + i * .25, 1.0, -.1 + .03 * i)
add(mus, kal('A4', .38), c1('handle'), 1.0, .1); blip(c1('box'), .05, 700, 1400, -.3)
ck = c1('check'); tap(ck, .16, -.3, 800); add(mus, kal('D5', .45), ck, 1.0, -.2)
chord(harp, ck + .02, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], .34, .04, 0); chord(vib, ck + .03, ['F#4', 'A4', 'D5'], .26, .05, .2); add(mus, piz('D2', .6, 1.8), ck, 1.0, 0)
air(c1('wave'), .5, 2200, .025, -.2)
for dl, gg in [(.031, .2), (.047, .14), (.073, .1), (.109, .06)]: kk = int(dl * SR); mus[kk:] += mus[:-kk][:, ::-1] * gg     # a little room

# ---------- silence: music gated just before the alarm ----------
gate = np.ones(N); gate[int((al - .45) * SR):int((al - .01) * SR)] = 0
mus *= smooth(gate, .05)[:, None].astype(np.float32)
mus = mus - .3 * np.stack([bp(mus[:, 0], 400, 3500), bp(mus[:, 1], 400, 3500)], 1)        # leave room for the voice
room = lp(rng.standard_normal(N), 400, 2) * .003; fol += np.stack([room, np.roll(room, 1301)], 1).astype(np.float32)

# ---------- voice and balance ----------
y, sr = sf.read(os.path.join(HERE, 'out', 'bunty48.wav')); y = y if y.ndim == 1 else y.mean(1)
y = hp(y, 80, 2); y = compress(y / (np.abs(y).max() + 1e-9), thr=.3, ratio=3, att=.004, rel=.1); y = (y / (np.abs(y).max() + 1e-9) * .62).astype(np.float32)
vo = np.zeros((N, 2), np.float32); add(vo, y, 0.0, 1.0, 0)
act = np.abs(vo[:, 0]) > .02; duck = np.clip(smooth(smooth(act.astype(float), .15) > .05, .25), 0, 1)
mus = mus * (1 - .44 * duck)[:, None]; fol = fol * (1 - .3 * duck)[:, None]               # music ~5 dB down under the voice
sp = smooth(act.astype(float), .2) > .05
mg = 10 ** ((db(vo[sp]) - 16.0 - db(mus[sp])) / 20); fg = 10 ** ((db(vo[sp]) - 19.0 - db(fol[sp])) / 20)
bed = mus * mg + fol * fg
mix = limit(bed + vo, .95) * np.clip((E['dur'] - tt) / .5, 0, 1)[:, None] ** .5
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
for i in range(0, int(DUR), 2):
    s = slice(i * SR, (i + 2) * SR); print(f'{i:2d}s  music {db(mus[s] * mg):6.1f}  foley {db(fol[s] * fg):6.1f}  vo {db(vo[s]):6.1f}')
print('voice vs bed (dB, where voice):', round(db(vo[sp]) - db(bed[sp]), 1), ' peak', round(float(np.abs(mix).max()), 3))
