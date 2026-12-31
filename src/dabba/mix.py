import json, os, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
ev = json.load(open(os.path.join(HERE, 'events.json')))['ev']; DUR = 40.0
rng = np.random.default_rng(3)
N = int(DUR * SR); buf = {k: np.zeros(N, np.float32) for k in ['vo', 'fx', 'mu']}
T = lambda d: np.arange(int(d * SR)) / SR
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
def add(k, x, t, g=1.0):
    i = int(t * SR); 
    if i >= N: return
    x = x[:N - i] * g; buf[k][i:i + len(x)] += x.astype(np.float32)
def clang(f0=420, d=.9, tau=.25):
    t = T(d); x = sum(a * np.sin(2 * np.pi * f0 * r * t + rng.random() * 6) * np.exp(-t / (tau * s)) for r, a, s in [(1, 1, 1), (2.76, .7, .7), (5.4, .5, .45), (8.93, .35, .3), (11.3, .25, .2)])
    x = x + hp(rng.standard_normal(len(t)), 2000) * np.exp(-t / .006) * .8
    return x / np.abs(x).max()
def thud(d=.4): t = T(d); return np.sin(2 * np.pi * (90 - 40 * t) * t) * np.exp(-t / .1) + lp(rng.standard_normal(len(t)), 300) * np.exp(-t / .05)
def whoosh(d=.35, a=500, b=3000): t = T(d); n = rng.standard_normal(len(t)); return (bp(n, a, b) * np.sin(np.pi * t / d) ** 2)
def click(): t = T(.08); return (hp(rng.standard_normal(len(t)), 2500) * np.exp(-t / .004) + .6 * np.sin(2 * np.pi * 3100 * t) * np.exp(-t / .015)) 
def tick(): t = T(.05); return (np.sin(2 * np.pi * 1800 * t) * np.exp(-t / .006) + .3 * hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / .003))
def tink(f=2600): t = T(.25); return np.sin(2 * np.pi * f * t) * np.exp(-t / .05) + .4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .03)
def pluck(f, d=.5, br=3):
    t = T(d); return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.3 * np.exp(-t / (.18 / k ** .5)) for k in range(1, br + 1)) * np.minimum(1, t / .003)
def bass(f, d=.4): t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t / .2) * np.minimum(1, t / .004)
def sparkle(f, d=.6): t = T(d); return (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*2*t)) * np.exp(-t / .2) * np.minimum(1, t / .003)
for e in ev:
    ty, t0 = e['type'], e['t']; g = e.get('g', 1)
    if ty == 'vo': 
        y, _ = sf.read(os.path.join(HERE, 'voices', e['id'] + '.wav')); add('vo', y, t0, 1.0)
    elif ty == 'clang': add('fx', clang(e.get('f', 1) * 380, .8, .2), t0, .38 * min(g, 1.2))
    elif ty == 'lidclatter': add('fx', clang(e.get('f', 1) * 900, .5, .12), t0, .22 * g)
    elif ty == 'crash':
        for k in range(8): add('fx', clang(300 + 80 * k, .9, .3), t0 + k * .035, .3)
        add('fx', lp(rng.standard_normal(int(1.2 * SR)), 1200) * np.exp(-T(1.2) / .4), t0, .4)
    elif ty == 'rumble': add('fx', lp(rng.standard_normal(int(.4 * SR)), 200) * np.sin(np.pi * T(.4) / .4), t0, .6)
    elif ty == 'thud': add('fx', thud(), t0, .6)
    elif ty == 'plink': add('fx', tink(1500), t0, .5)
    elif ty == 'bigclang': add('fx', clang(150, 1.6, .5), t0, .9); add('fx', thud(), t0, .5)
    elif ty == 'ring': add('fx', clang(520, 1.2, .5), t0, .25)
    elif ty == 'plinkin': add('fx', tink(2200), t0, .5); add('fx', tink(1700), t0 + .3, .25)
    elif ty == 'clack': add('fx', click(), t0, .8); add('fx', clang(700, .5, .1), t0, .35)
    elif ty == 'rattle': 
        for k in range(5): add('fx', click(), t0 + k * .06 * (1 + k * .3), .3)
    elif ty == 'whoosh': add('fx', whoosh(.3, 600, 4000), t0, .3 * g); add('fx', click(), t0 + .24, .25)
    elif ty == 'tick': add('fx', tick(), t0, .35 if int(t0) % 2 else .28)
    elif ty == 'tink': add('fx', tink(2400 + 120 * (g * 5)), t0, .35 * g)
    elif ty == 'click': add('fx', click(), t0, .9); add('fx', thud(.2), t0, .3)
    elif ty == 'ting': add('fx', clang(1500, 1.4, .6), t0, .35)
    elif ty == 'blip': add('fx', tink(900), t0, .3)
    elif ty == 'pop': add('fx', thud(.3), t0, .5); add('fx', hp(rng.standard_normal(int(.5 * SR)), 1000) * np.exp(-T(.5) / .15), t0 + .02, .25)
# room tone during silence
t = T(DUR); hum = (np.sin(2 * np.pi * 100 * t) * .5 + np.sin(2 * np.pi * 50 * t)) * .01
seg = ((t > 22.4) & (t < 30.6)).astype(float)
buf['fx'] += (hum * np.convolve(seg, np.ones(2400) / 2400, 'same')).astype(np.float32)
# ---- music: playful pizzicato in D minor pentatonic, 112 bpm ----
bpm = 112; beat = 60 / bpm
mel = [0, 3, 5, 7, 5, 3, 7, 10, 7, 5, 3, 5, 0, 3, 5, 3]
root = 146.83
def mnote(i, st): return root * 2 ** ((st + 12) / 12)
def music_span(t0, t1, vol=1.0, oct_=0):
    k = 0; t = t0
    while t < t1 - .05:
        st = mel[k % len(mel)]; f = mnote(0, st) * (2 ** oct_)
        add('mu', pluck(f, .45), t, .5 * vol)
        if k % 2 == 0: add('mu', bass(root / 2 * (1 if (k // 8) % 2 == 0 else 1.335), .4), t, .8 * vol)
        if k % 2 == 1: add('mu', hp(rng.standard_normal(int(.05 * SR)), 5000) * np.exp(-T(.05) / .012), t, .25 * vol)
        t += beat / 2; k += 1
music_span(3.9, 17.5, .7)
# montage: snare roll accel + riser
t = 17.55; gap = .12
while t < 19.3:
    add('mu', hp(rng.standard_normal(int(.08 * SR)), 1500) * np.exp(-T(.08) / .02), t, .5); gap = max(.04, gap * .92); t += gap
add('mu', whoosh(1.7, 300, 5000), 17.55, .3)
music_span(19.4, 22.5, .35)
# soft end of cue then silence 22.55-31.8
for i, f in enumerate([587, 698, 880]): add('mu', sparkle(f, 1.0), 32.0 + i * .08, .25)   # sparkle after the click
music_span(32.4, 33.7, .3); 
# end fanfare
for t0 in [37.5]:
    for k, f in enumerate([294, 370, 440, 587]): add('mu', pluck(f, 1.2, 5), t0 + k * .06, .6)
    add('mu', bass(147, .8), t0, 1.0)
music_span(37.9, 39.9, .8, 1)
# ---- mixing: duck music under voice ----
vo_env = np.convolve(np.abs(buf['vo']), np.ones(4800) / 4800, 'same'); duck = 1 - .6 * np.clip(vo_env / .05, 0, 1)
mix = buf['vo'] * 1.0 + buf['fx'] * .8 + buf['mu'] * .5 * duck
mix = np.tanh(mix * 1.1) / 1.1
mix[:int(.03 * SR)] *= np.linspace(0, 1, int(.03 * SR)); mix[-int(.2 * SR):] *= np.linspace(1, 0, int(.2 * SR))
sf.write(os.path.join(HERE, 'mix.wav'), mix.astype(np.float32), SR)
print('peak', np.abs(mix).max(), 'rms', np.sqrt((mix ** 2).mean()))
