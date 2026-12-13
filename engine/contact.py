#!/usr/bin/env python3
"""Numbered contact sheets of a reel, for the full-reel scan (runbook step 8).

Usage: python3 engine/contact.py episodes/epNNN/build/reel.mp4 [--fps 1] [--from 0] [--to END] [--cols 10]
       python3 engine/contact.py episodes/epNNN/build/still_*.png      (a sheet of stills -> contact_stills.png; --out to name it)
Writes <reel dir>/contact_<from>-<to>@<fps>fps.png: one tile per frame, each stamped with its time in seconds.
Dense strips (e.g. around a slash): --fps 10 --from 3 --to 5.
"""
import argparse, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("reel", nargs="+"); ap.add_argument("--fps", type=float, default=1); ap.add_argument("--cols", type=int, default=10)
ap.add_argument("--out"); ap.add_argument("--from", dest="t0", type=float, default=0); ap.add_argument("--to", dest="t1", type=float)
a = ap.parse_args()
if a.reel[0].endswith(".png"):   # stills mode: a sheet of still_<t>.png files, in time order
    import re
    fs = sorted((Path(f) for f in a.reel), key=lambda f: float((re.findall(r"[\d.]+(?=\.png$)", f.name) or ["0"])[0]))
    W, H, cols = 216, 384, a.cols
    sheet = Image.new("RGB", (W * cols, (H + 22) * ((len(fs) + cols - 1) // cols)), "white")
    for i, f in enumerate(fs):
        x, y = (i % cols) * W, (i // cols) * (H + 22)
        sheet.paste(Image.open(f).convert("RGB").resize((W, H)), (x, y + 22))
        ImageDraw.Draw(sheet).text((x + 6, y + 5), f.stem.replace("still_", "") + "s", fill="black")
    out = Path(a.out) if a.out else fs[0].parent / "contact_stills.png"
    sheet.save(out); print(out); raise SystemExit
reel = Path(a.reel[0])
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(reel)],
                           capture_output=True, text=True, check=True).stdout)
t1 = min(a.t1 if a.t1 is not None else dur, dur)
with tempfile.TemporaryDirectory() as d:
    subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a.t0), "-t", str(t1 - a.t0), "-i", str(reel),
                    "-vf", f"fps={a.fps},scale=216:384", f"{d}/f%04d.png"], check=True)
    frames = sorted(Path(d).glob("f*.png"))
    W, H, cols = 216, 384, a.cols
    sheet = Image.new("RGB", (W * cols, (H + 22) * ((len(frames) + cols - 1) // cols)), "white")
    for i, f in enumerate(frames):
        x, y = (i % cols) * W, (i // cols) * (H + 22)
        sheet.paste(Image.open(f), (x, y + 22))
        ImageDraw.Draw(sheet).text((x + 6, y + 5), f"{a.t0 + i / a.fps:.2f}s", fill="black")
    out = Path(a.out) if a.out else reel.parent / f"contact_{a.t0:g}-{t1:.0f}@{a.fps:g}fps.png"
    sheet.save(out)
print(out)
