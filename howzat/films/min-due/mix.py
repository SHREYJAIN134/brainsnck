"""Mix: Bunty's voice + pen on paper (from the pen-speed track) + one solo plucked nylon-string line (Karplus-Strong, written to the
drawing's corners) + ink blot swells + room tone with a literal silence while the pen rests on the "?" dot.
usage: LIB=<library> python mix.py   → out/mix.wav (48 kHz stereo; loudness set at mux)"""
import os, sys, json, numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio.sfx import SR, add, bp, lp, hp, compress, limit
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); ev = E['ev']
DUR = E['dur'] + 0.3
N = int(DUR * SR)
rng = np.random.default_rng(7)
get = lambda typ: [e for e in ev if e['type'] == typ]
def smooth(x, ms):
    n = max(1, int(SR * ms / 1000)); return np.convolve(x, np.ones(n) / n, 'same')

QSTOP = get('blot')[0]['t']            # pen stops on the "?" dot
QGO = next(e['t'] for e in get('seg') if e['id'] == 'interest')
YSTOP = get('blot')[1]['t']            # pen stops on the measure
FGO = next(e['t'] for e in get('seg') if e['id'] == 'follow')
TICK = get('tick')[0]['t']

# ---------- pen on paper ----------
track = get('track')[0]['data']
tt = np.array([r[0] for r in track]); v = np.array([r[1] for r in track], float); px = np.array([r[2] for r in track])
T = np.arange(N) / SR
V = np.interp(T, tt, v); PX = np.interp(T, tt, px)
amp = smooth(np.clip(V / 520, 0, 1.5) ** 0.5, 30)
grain = np.zeros(N); p = (np.clip(V / 520, 0, 2) * 90 + (V > 5) * 25) / SR
idx = np.nonzero(rng.random(N) < p)[0]; grain[idx] = rng.standard_normal(len(idx)) * (0.5 + rng.random(len(idx)))
grain = bp(grain, 2500, 9000, 2)
white = rng.standard_normal(N)
bright = np.clip(V / 700, 0, 1)
scr = amp * ((0.55 + 0.45 * bright) * bp(white, 2200, 7500, 2) + (1 - bright) * 0.8 * bp(white, 700, 2400, 2)) + amp * 1.6 * grain
scr = lp(scr, 9000, 2) * 0.12
pan = (PX - .5) * 1.0
pen = np.stack([scr * np.sqrt(np.clip(.5 - pan / 2, 0, 1)), scr * np.sqrt(np.clip(.5 + pan / 2, 0, 1))], 1).astype(np.float32)
sfx = pen.copy()
for e in get('blot'):                  # ink spreading: a faint wet swell
    d = int(1.6 * SR); t = np.arange(d) / SR
    wet = lp(rng.standard_normal(d), 900, 2) * np.sin(np.pi * np.clip(t / 1.6, 0, 1)) ** 2
    add(sfx, (wet * .03).astype(np.float32), e['t'], 1.0, .1)
# the tick: a firm pen flick on paper
d = int(.12 * SR); t = np.arange(d) / SR
flick = bp(rng.standard_normal(d), 1800, 7000) * np.exp(-t / .025) * .14
add(sfx, flick.astype(np.float32), TICK, 1.0, .2)

# ---------- one solo plucked line (Karplus-Strong nylon string) ----------
def pluck(freq, dur=2.2, bright=.55, vel=.6):
    n = int(dur * SR); P = max(2, int(round(SR / freq)))
    y = np.zeros(n + P + 1)
    burst = rng.standard_normal(P); burst = np.convolve(burst, [bright, 1 - bright], 'same')
    y[:P] = burst
    decay = 0.996 ** (440 / freq) if freq < 900 else 0.994
    for k in range(P, n, P):
        a = y[k - P:k]; b = y[k - P - 1:k - 1] if k - P - 1 >= 0 else np.concatenate([[0], y[k - P:k - 1]])
        m = min(P, n - k); y[k:k + m] = (decay * 0.5 * (a + b))[:m]
    y = y[:n]
    y = lp(y, 4200, 2) + 0.35 * bp(y, 180, 420, 2)     # soft nylon top + a little body
    env = np.minimum(1, np.arange(n) / (0.002 * SR)) * np.exp(-np.arange(n) / SR / (dur * .5))
    y = y * env; y = y / (np.abs(y).max() + 1e-9) * vel
    return y.astype(np.float32)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
corners = get('corners')[0]['data']
def cs(seg, every=1): return [c['t'] for c in corners if c['seg'] == seg][::every]
notes = []                             # (time, midi, velocity, pan, dur)
# opening: card and spike, a rising arpeggio, the highest on the spike top
for t0, m in zip([0.02, 0.72, 1.94], [57, 60, 69]): notes.append((t0, m, .55, -.1, 2.0))
# the bank: three soft plucks; the tiny dip: two low notes
for t0, m in zip(cs('bank')[::3], [64, 62, 60]): notes.append((t0, m, .38, .1, 1.4))
for t0, m in zip(cs('dip'), [55, 52]): notes.append((t0, m, .45, 0, 1.6))
# the question: one held note, then nothing while the pen rests
notes.append((4.9, 64, .5, 0, 1.4))
# interest months: a walking minor figure, one note per corner, the highest on "36%"
walk = [57, 60, 59, 62, 60, 64, 63, 59]
for t0, m in zip(cs('interest'), walk): notes.append((t0, m + (12 if abs(t0 - 9.5) < .3 else 0), .5, .15, 1.3))
for t0, m in zip(cs('bag')[::2], [55, 59, 57]): notes.append((t0, m, .42, -.1, 1.2))
# the year: slower and lower, every other corner, stops dead at the measure stop
low = [52, 55, 53, 52, 50, 48, 47, 45]
for t0, m in zip(cs('year', 2), low): notes.append((t0, m, .42, 0, 1.2))
notes.append((15.92, 45, .45, 0, 1.0))
# follow: three bright notes up, the last on the tick
for t0, m, d in [(17.62, 72, 1.8), (18.45, 76, 1.8), (TICK, 81, 2.4)]: notes.append((t0, m, .5, .1, d))
mus = np.zeros((N, 2), np.float32)
for t0, m, vel, pn, d in notes:
    if QSTOP - .05 < t0 < QGO or YSTOP - .05 < t0 < FGO: continue
    add(mus, pluck(midi(m), d, vel=vel), t0, 1.0, pn)
# a little room on the guitar (short reverb by summed delays)
for dl, g in [(.031, .22), (.047, .17), (.073, .12), (.109, .08)]:
    k = int(dl * SR); mus[k:] += mus[:-k][:, ::-1] * g
# literal silence: zero the music bus (tails included) while the pen rests
gate = np.ones(N, np.float32)
for a, b in [(QSTOP, QGO), (YSTOP + .05, FGO)]:
    i0, i1 = int(a * SR), int(b * SR); fade = int(.06 * SR)
    gate[i0:i1] = 0; gate[i0 - fade:i0] = np.linspace(1, 0, fade); gate[i1:i1 + fade] = np.linspace(0, 1, fade)
mus *= gate[:, None]

# room tone, dropped to 15 % during the first silence
room = lp(np.cumsum(rng.standard_normal(N)) * .002, 400, 2); room = room - smooth(room, 500)
room = (room / (np.abs(room).max() + 1e-9) * .004).astype(np.float32)
rg = np.ones(N, np.float32); rg[int(QSTOP * SR):int(QGO * SR)] = .15
sfx += np.stack([room, room], 1) * rg[:, None]

# ---------- voice ----------
y, sr = sf.read(os.path.join(HERE, 'out', 'bunty48.wav'))
if y.ndim > 1: y = y.mean(1)
y = hp(y, 80, 2)
y = compress(y / (np.abs(y).max() + 1e-9), thr=.3, ratio=3, att=.004, rel=.1)
y = (y / (np.abs(y).max() + 1e-9) * .62).astype(np.float32)
vo = np.zeros((N, 2), np.float32); add(vo, y, 0.0, 1.0, 0)
env = smooth(np.abs(y) > .02, 150)[:N] if len(y) >= N else np.concatenate([smooth((np.abs(y) > .02).astype(float), 150), np.zeros(N - len(y))])
duck = np.clip(smooth((env > .05).astype(float), 250), 0, 1).astype(np.float32)
mus *= (1 - 0.44 * duck)[:, None]        # about −5 dB under the voice
sfx *= (1 - 0.37 * duck)[:, None]        # about −4 dB

mix = mus * .28 + sfx * .82 + vo * 1.0
mix = limit(mix, .95)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
for i in range(0, int(DUR), 2):
    sl = slice(i * SR, (i + 2) * SR)
    print(f'{i:2d}s  music {db(mus[sl] * .28):6.1f}  pen {db(sfx[sl]):6.1f}  vo {db(vo[sl]):6.1f}')
spoken = vo[:, 0] ** 2 > 1e-6
print('voice vs bed (dB, where voice):', round(db(vo[spoken]) - db((mus * .28 + sfx * .82)[spoken]), 1))
print('mix.wav', mix.shape, 'peak', float(np.abs(mix).max()))
