#!/usr/bin/env python3
"""Build an episode's burn cue from two licensed takes (downloaded for THIS episode, never committed):

    python3 engine/make_burn.py episodes/epNNN MATCH.mp3 PAPER.mp3 [--match 0:1.4] [--paper 1.55:3.9]

Also writes flare.wav, the hook's match catch. Layers the match strike + flare (its first ~1.4 s) with a burst of burning paper 0.15 s later, compresses the strike
transient, and levels it to the house cue (mean about -21 dB, peak -1 dBFS) -> episodes/epNNN/build/sfx/burn.wav,
which render.js prefers over assets/sfx/burn.wav. Trims are seconds into each source; check them by ear/envelope.
"""
import argparse, re, subprocess
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument("ep"); ap.add_argument("match"); ap.add_argument("paper")
ap.add_argument("--match", dest="mt", default="0:1.4"); ap.add_argument("--paper", dest="pt", default="1.55:3.9")
a = ap.parse_args()
out = Path(a.ep) / "build/sfx"; out.mkdir(parents=True, exist_ok=True)
m0, m1 = map(float, a.mt.split(":")); p0, p1 = map(float, a.pt.split(":"))
raw, comp = out / "burn_raw.wav", out / "burn_c.wav"
fc = (f"[0:a]atrim={m0}:{m1},asetpts=PTS-STARTPTS,afade=t=out:st={m1 - m0 - .4:.2f}:d=0.4,aresample=48000,pan=stereo|c0=c0|c1=c1[m];"
      f"[1:a]atrim={p0}:{p1},asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st={p1 - p0 - .75:.2f}:d=0.75,aresample=48000,"
      f"adelay=150|150,pan=stereo|c0=c0|c1=c1[p];[m][p]amix=inputs=2:normalize=0,highpass=f=60")
run = lambda *x: subprocess.run(["ffmpeg", "-v", "error", "-y", *x], check=True)
run("-i", a.match, "-i", a.paper, "-filter_complex", fc, "-ar", "48000", str(raw))
run("-i", str(raw), "-af", "acompressor=threshold=-26dB:ratio=4:attack=3:release=120:makeup=1,alimiter=limit=0.89", str(comp))
e = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(comp), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
mean = float(re.search(r"mean_volume: (-?[\d.]+)", e).group(1))
run("-i", str(comp), "-af", f"volume={-21 - mean:.2f}dB,alimiter=limit=0.89", str(out / "burn.wav"))
raw.unlink(); comp.unlink()
print(out / "burn.wav")
# the opening (EP.opening): the same licensed match, strike + first flare only, under the opening's first word -> flare.wav
run("-i", a.match, "-af", f"atrim={m0}:{m0 + .9},asetpts=PTS-STARTPTS,afade=t=out:st=0.35:d=0.55,aresample=48000,"
    "pan=stereo|c0=c0|c1=c0,highpass=f=120,acompressor=threshold=-26dB:ratio=4:attack=2:release=90,alimiter=limit=0.7",
    str(out / "flare_raw.wav"))
e = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(out / "flare_raw.wav"), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
mean = float(re.search(r"mean_volume: (-?[\d.]+)", e).group(1))
run("-i", str(out / "flare_raw.wav"), "-af", f"volume={-21 - mean:.2f}dB,alimiter=limit=0.89", str(out / "flare.wav"))   # house cue level
(out / "flare_raw.wav").unlink()
print(out / "flare.wav")
