import json, os, numpy as np, soundfile as sf
from scipy.signal import resample_poly, lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
L = json.load(open(os.path.join(HERE, 'lines.json'))); os.makedirs(os.path.join(HERE, 'voices'), exist_ok=True)
dur, lips = {}, {}
def peq(x, f, gdb, q=1.0):
    A = 10 ** (gdb / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b = np.array([1 + al * A, -2 * np.cos(w), 1 - al * A]); a = np.array([1 + al / A, -2 * np.cos(w), 1 - al / A]); return lfilter(b / a[0], a / a[0], x)
for l in L:
    y, sr = sf.read(os.path.join(HERE, 'out/raw', l['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = resample_poly(y, SR, sr)
    y = y / (np.abs(y).max() + 1e-9) * .9
    if l['who'] == 'MUMMY': y = peq(y, 220, 2.0, .8); y = peq(y, 3000, 1.5, 1.0)
    else: y = peq(y, 3200, 2.0, .9)
    y = y / (np.abs(y).max() + 1e-9) * .9
    sf.write(os.path.join(HERE, 'voices', l['id'] + '.wav'), y.astype(np.float32), SR)
    dur[l['id']] = round(len(y) / SR, 3)
    hop = SR // 24; win = 2400; n = len(y) // hop + 1
    o, b = [], []
    pad = np.concatenate([y, np.zeros(win)])
    fr = np.arange(win); w_ = np.hanning(win); fq = np.fft.rfftfreq(4096, 1 / SR)
    R, C_ = [], []
    for i in range(n):
        s = pad[i * hop: i * hop + win]; s = np.pad(s, (0, win - len(s))) * w_
        sp = np.abs(np.fft.rfft(s, 4096)); R.append(np.sqrt((sp ** 2).mean())); C_.append((sp * fq).sum() / (sp.sum() + 1e-9))
    R = np.array(R); p = np.percentile(R, 95) + 1e-9
    o = np.clip((R / p - .1) / .8, 0, 1); b = np.clip((np.array(C_) - 1200) / 2600, 0, 1)
    lips[l['id']] = {'o': [round(float(v), 2) for v in o], 'b': [round(float(v), 2) for v in b]}
json.dump(dur, open(os.path.join(HERE, 'voices/dur.json'), 'w'), indent=0); json.dump(lips, open(os.path.join(HERE, 'voices/lips.json'), 'w'))
print(dur)
