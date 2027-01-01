import json, os, numpy as np, soundfile as sf
from scipy.signal import resample_poly, lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
L = json.load(open(os.path.join(HERE, 'lines.json'))); os.makedirs(os.path.join(HERE, 'voices'), exist_ok=True)
dur = {}
for l in L:
    y, sr = sf.read(os.path.join(HERE, 'out/raw', l['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = resample_poly(y, SR, sr); y = y / (np.abs(y).max() + 1e-9) * .9
    sf.write(os.path.join(HERE, 'voices', l['id'] + '.wav'), y.astype(np.float32), SR); dur[l['id']] = round(len(y) / SR, 3)
json.dump(dur, open(os.path.join(HERE, 'voices/dur.json'), 'w'))
print(dur)
