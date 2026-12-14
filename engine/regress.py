#!/usr/bin/env python3
"""Engine regression check: render the champions' stills with this tree's engine and with a base commit's engine,
and compare pixels. Run before merging any branch that touches engine/ (rules R7).

    python3 engine/regress.py [base_ref]        # default base: origin/main

Exit 1 if any still differs by more than a speck (a few pixels at an edge is anti-aliasing, not a change).
"""
import subprocess, sys, shutil, tempfile
from pathlib import Path
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
EPISODES = {"ep005": "0.5,3.2,9.5,16.8,24,33,45", "ep016": "0.5,4,12,20,28,36,46"}
SPECK = 40   # pixels brighter than 24 levels of difference tolerated per still


def stills(tree: Path, ep: str, times: str) -> dict:
    b = tree / "episodes" / ep / "build"
    for f in b.glob("still_*.png"):
        f.unlink()
    subprocess.run(["node", "engine/render.js", f"episodes/{ep}", "--stills", times], cwd=tree,
                   check=True, capture_output=True, timeout=600)
    return {f.name: f for f in b.glob("still_*.png")}


def main():
    base = sys.argv[1] if len(sys.argv) > 1 else "origin/main"
    tmp = Path(tempfile.mkdtemp(prefix="regress_"))
    wt = tmp / "base"
    subprocess.run(["git", "worktree", "add", "-q", "--detach", str(wt), base], cwd=ROOT, check=True)
    try:
        (wt / "node_modules").symlink_to(ROOT / "node_modules")
        bad = 0
        for ep, times in EPISODES.items():
            new, old = stills(ROOT, ep, times), stills(wt, ep, times)
            for name in sorted(new):
                if name not in old:
                    print(f"{ep} {name}: no base still"); bad += 1; continue
                d = ImageChops.difference(Image.open(new[name]).convert("RGB"), Image.open(old[name]).convert("RGB"))
                px = sum(1 for p in d.convert("L").point(lambda v: 255 if v > 24 else 0).getdata() if p)
                flag = "CHANGED" if px > SPECK else "same"
                bad += px > SPECK
                print(f"{ep} {name}: {flag} ({px} px, box {d.getbbox()})")
        print("REGRESS: OK" if not bad else f"REGRESS: {bad} still(s) changed: look at them before merging")
        sys.exit(1 if bad else 0)
    finally:
        subprocess.run(["git", "worktree", "remove", "--force", str(wt)], cwd=ROOT)
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
