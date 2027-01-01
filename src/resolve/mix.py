import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
d = json.load(open(os.path.join(HERE, 'events.json'))); ev = d['ev']; DUR = 34.0
rng = np.random.default_rng(7)
N = int(DUR * SR); buf = {k: np.zeros(N, np.float32) for k in ['vo', 'fx', 'mu']}
T = lambda d: np.arange(int(d * SR)) / SR
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
def add(k, x, t, g=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i] * g; buf[k][i:i + len(x)] += x.astype(np.float32)
def key(): t = T(.04); return hp(rng.standard_normal(len(t)), 1800) * np.exp(-t / .006) + .5 * np.sin(2 * np.pi * 2400 * t) * np.exp(-t / .01)
def thump(d=.3): t = T(d); return np.sin(2 * np.pi * (110 - 50 * t) * t) * np.exp(-t / .08)
def tink(f=1500, d=.25): t = T(d); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .03)) * np.exp(-t / .06) * np.minimum(1, t / .002)
def bonk(): t = T(.35); f = 190 * np.exp(-t * 4); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sign(np.sin(ph)) * .4 + np.sin(ph)) * np.exp(-t / .09)
def whoosh(d=.5, a=300, b=4000): t = T(d); return bp(rng.standard_normal(len(t)), a, b) * np.sin(np.pi * t / d) ** 2
def bell(f, d=1.2): t = T(d); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (.5 * s)) for r, a, s in [(1, 1, 1), (2.76, .5, .6), (5.4, .3, .35)]) * np.minimum(1, t / .002)
def mar(f, d=.4): t = T(d); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / .05)) * np.exp(-t / .16) * np.minimum(1, t / .003)
def bass(f, d=.4): t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t / .22) * np.minimum(1, t / .004)
def hat(): t = T(.05); return hp(rng.standard_normal(len(t)), 6000) * np.exp(-t / .01)
def kick(): t = T(.25); return np.sin(2 * np.pi * (120 * np.exp(-t * 18) + 45) * t) * np.exp(-t / .09)
def wah():
    t = T(1.3); f = 330 * np.exp(-t * .9) ; ph = 2 * np.pi * np.cumsum(f) / SR; vib = 1 + .03 * np.sin(2 * np.pi * 6 * t)
    return (np.sin(ph * vib) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * np.minimum(1, t / .02) * np.exp(-t / .8) * .6
for e in ev:
    ty, t0 = e['type'], e['t']; g = e.get('g', 1); n = e.get('n', 0)
    if ty == 'vo':
        y, _ = sf.read(os.path.join(HERE, 'voices', e['id'] + '.wav')); add('vo', y, t0, 1.0)
    elif ty == 'key': add('fx', key(), t0, .28 * g)
    elif ty == 'enter': add('fx', key(), t0, .5); add('fx', thump(.2), t0, .35)
    elif ty == 'pop': add('fx', tink(900 * 2 ** (n / 12 * 1.5), .25), t0, .35)
    elif ty == 'bonk': add('fx', bonk(), t0, .5)
    elif ty == 'tick': add('fx', key(), t0, .22 * g)
    elif ty == 'blip': add('fx', tink(700 * 2 ** (n / 30), .08), t0, .12)
    elif ty == 'count':
        for k in range(18): add('fx', tink(500 * 2 ** (k / 14), .1), t0 + k * .04, .16)
    elif ty == 'wah': add('fx', wah(), t0 + .15, .5)
    elif ty == 'whoosh': add('fx', whoosh(.7, 200, 5000), t0, .5); add('fx', thump(.4), t0 + .4, .5)
    elif ty == 'stab': add('fx', thump(.4), t0, .6); add('mu', mar(196, .6), t0, .3)
    elif ty == 'ding': add('fx', bell(1568, 1.6), t0, .35); add('fx', bell(2093, 1.2), t0 + .12, .25)
    elif ty == 'fan':
        for k, f in enumerate([392, 494, 587, 784]): add('mu', mar(f, .9), t0 + k * .07, .5)
        add('mu', bass(98, .8), t0, .9); add('fx', bell(1568, 1.5), t0 + .3, .25)
# music: light office-pop, 104 bpm, C pentatonic, sections thicken
bpm = 104; beat = 60 / bpm; pent = [0, 2, 4, 7, 9]; root = 261.63
def sect(t0, t1, vol, drums, lead):
    t = t0; k = 0
    while t < t1 - .05:
        st = pent[(k * 3 + (k // 4)) % 5] + (12 if k % 7 == 5 else 0); f = root * 2 ** (st / 12)
        if lead: add('mu', mar(f, .4), t, .35 * vol)
        if k % 2 == 0: add('mu', bass(root / 4 * (1 if (k // 8) % 2 == 0 else 1.335), .4), t, .8 * vol)
        if drums:
            if k % 4 == 0: add('mu', kick(), t, .7 * vol)
            add('mu', hat(), t, .3 * vol)
        t += beat / 2; k += 1
sect(0.2, 3.3, .8, False, True)
sect(3.4, 16.4, 1.0, True, True)
sect(16.5, 19.1, .3, False, False)
sect(19.2, 21.9, .9, True, True)
sect(21.95, 24.5, .5, False, False)
sect(29.0, 33.6, .9, True, True)
# mix with ducking
vo_env = np.convolve(np.abs(buf['vo']), np.ones(4800) / 4800, 'same'); duck = 1 - .55 * np.clip(vo_env / .04, 0, 1)
mix = buf['vo'] * 1.0 + buf['fx'] * .8 + buf['mu'] * .42 * duck
mix = np.tanh(mix * 1.1) / 1.1
mix[:int(.03 * SR)] *= np.linspace(0, 1, int(.03 * SR)); mix[-int(.25 * SR):] *= np.linspace(1, 0, int(.25 * SR))
sf.write(os.path.join(HERE, 'mix.wav'), mix.astype(np.float32), SR)
print('peak', np.abs(mix).max(), 'rms', np.sqrt((mix ** 2).mean()))
