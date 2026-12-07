"""Synthesize assets/sfx/burn.wav: the narrator's match burning a line of type to ash (verdict cross-out).

No recording is involved (CC0 by construction). Three layers, all band-limited and enveloped so nothing reads as a
static bed on a phone speaker: a soft ignite, a short fluttering flame breath, and sparse paper crackle pops.
Fixed seed, so the file is reproducible:  python3 engine/synth_burn.py
"""
import numpy as np
from scipy.signal import butter, sosfilt
import wave, pathlib

SR, DUR = 44100, 1.5
rng = np.random.default_rng(1007)
n = int(SR * DUR)
t = np.arange(n) / SR


def band(x, lo, hi, order=4):
    return sosfilt(butter(order, [lo, hi], btype='band', fs=SR, output='sos'), x)


# 1. ignite: a low, soft 'fwmp' as the ember meets the paper
ign = band(rng.standard_normal(n), 120, 900) * np.where(t < .035, t / .035, np.exp(-(t - .035) / .16))
# 2. flame breath: mid-band noise with a slow irregular flutter, rising and gone in about a second
flut = np.interp(t, np.linspace(0, DUR, 40), .55 + .45 * rng.random(40))
env = np.clip(t / .08, 0, 1) * np.clip((1.05 - t) / .35, 0, 1)
flame = band(rng.standard_normal(n), 350, 2400) * flut * env
# 3. crackle: sparse pops (2-6 ms bursts), denser while the flame runs, a few late ones as the ash cools
crack = np.zeros(n)
times = np.concatenate([rng.uniform(.04, .95, 26), rng.uniform(.95, 1.35, 5)])
for k, tp in enumerate(times):
    i, L = int(tp * SR), int(SR * rng.uniform(.002, .006))
    if i + L >= n:
        continue
    a = rng.uniform(.25, 1.0) * (.5 if tp > .95 else 1)
    crack[i:i + L] += a * rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 4))
crack = band(crack, 1200, 9000, 2)

mix = .55 * ign / np.abs(ign).max() + .32 * flame / np.abs(flame).max() + .6 * crack / np.abs(crack).max()
mix *= np.clip((DUR - t) / .1, 0, 1)
mix = mix / np.abs(mix).max() * 10 ** (-1 / 20)
pcm = (mix * 32767).astype('<i2')
out = pathlib.Path(__file__).resolve().parent.parent / 'assets/sfx/burn.wav'
with wave.open(str(out), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(out)
