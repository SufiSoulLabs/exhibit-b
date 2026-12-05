#!/usr/bin/env python3
"""Turn a soft TTS read into a true whisper (Qwen3-TTS cannot whisper: its "whispers" stay ~60% voiced).

LPC vocoder: keep each 25 ms frame's vocal-tract filter (the mouth shape, so the words stay), replace the
voiced excitation with breath noise of the same energy. Then air EQ and a small room.

    python3 engine/whisper.py in.wav assets/sfx/whisper_exhibit_b.wav      # needs numpy + scipy
"""
import subprocess
import sys

import numpy as np
from scipy.linalg import solve_toeplitz
from scipy.signal import lfilter

SR = 24000


def whisper(src: str, dst: str, seed: int = 7):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16) / 32768.0
    x = np.append(x[0], x[1:] - 0.9 * x[:-1])                     # pre-emphasis
    n, hop, p = int(.025 * SR), int(.025 * SR) // 4, 26
    win, rng = np.hanning(n), np.random.default_rng(seed)
    y, wsum = np.zeros(len(x) + n), np.zeros(len(x) + n)
    for i in range(0, len(x) - n, hop):
        fr = x[i:i + n] * win
        r = np.correlate(fr, fr, "full")[n - 1:n + p]
        if r[0] < 1e-8:
            continue
        a = solve_toeplitz(r[:p], r[1:p + 1])
        A = np.concatenate([[1], -a])
        g = np.sqrt((lfilter(A, [1], fr) ** 2).mean())             # residual energy -> breath level
        y[i:i + n] += lfilter([1], A, rng.standard_normal(n) * g) * win
        wsum[i:i + n] += win ** 2
    y = y[:len(x)] / np.maximum(wsum[:len(x)], 1e-3)
    y = lfilter([1], [1, -0.9], y)                                 # de-emphasis
    y = y / (np.abs(y).max() + 1e-9) * .8
    af = ("highpass=f=300,equalizer=f=3000:t=q:w=1.5:g=3,lowpass=f=9000,"
          "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
          "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
          "loudnorm=I=-20:TP=-3,aecho=0.8:0.5:40|80:0.12|0.06")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", af, dst],
                   input=(y * 32767).astype(np.int16).tobytes(), check=True)


if __name__ == "__main__":
    whisper(sys.argv[1], sys.argv[2])
