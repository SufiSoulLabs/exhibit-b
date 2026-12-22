#!/usr/bin/env python3
"""Post-render gate on the MP4 itself (after plan_check, before delivery).

    python3 engine/qc.py episodes/epNNN/build/reel.mp4 [more.mp4 ...]     # exit 1 on a failure

Gates (calibrated so the floor, ep004 v15, passes):
- loudness: -16 +-1 LUFS integrated, true peak <= -1 dBTP
- IG test: re-encode the first 5 s and the noir at a social bitrate (3.2 Mbps H.264) and measure SSIM. Measured
  12.07.26: ep004 v15 and ep005 score ~0.92; text and noir blacks survive, the loss is the paper grain (IG flattens
  it). The gate (0.90) catches a reel that compresses worse than the floor (banding, fine type turning to mush).
- motion (report only): share of still frames and the longest frozen hold, on a blurred thumbnail so grain does not
  count. Measured: our reels never freeze (camera drift + breathing light), so "looks like slides" is composition,
  not stillness: it is judged on stills, not by this number.
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np

TAIL = 2.5
LIMITS = {"lufs": (-17.0, -15.0), "tp_max": -1.0, "ssim_min": 0.90}


def ff(*a):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *a], capture_output=True, text=True).stderr


def loudness(p):
    e = ff("-i", p, "-af", "ebur128=peak=true", "-f", "null", "-")
    i = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1])
    tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
    return i, tp


def motion(p, w=27, h=48):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", f"fps=30,gblur=sigma=6,scale={w}:{h}:flags=area,format=gray", "-f", "rawvideo", "-"],
                         capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
    d = np.abs(np.diff(f, axis=0)).mean((1, 2))[: -int(TAIL * 30)]
    still = d < 0.2
    run = best = at = 0
    for i, s in enumerate(still):
        run = run + 1 if s else 0
        if run > best:
            best, at = run, i - run + 1
    return round(float(still.mean() * 100), 1), round(best / 30, 2), round(at / 30, 2)


def ssim(p, start=0.0, dur=5.0):
    with tempfile.TemporaryDirectory() as td:
        r = str(Path(td) / "ig.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-t", str(dur), "-i", p, "-c:v", "libx264", "-preset", "veryfast",
                        "-b:v", "3200k", "-maxrate", "3500k", "-bufsize", "6400k", "-an", r], check=True)
        e = ff("-ss", str(start), "-t", str(dur), "-i", p, "-i", r, "-lavfi", "ssim", "-f", "null", "-")
        return float(re.findall(r"All:([\d.]+)", e)[-1])


def noir_start(p):
    tl = Path(p).parent / "timeline.json"
    ep = Path(p).parent.parent / "episode.json"
    if tl.exists() and ep.exists():
        noir = {l["id"] for l in json.loads(ep.read_text())["lines"] if l.get("noir")}
        for l in json.loads(tl.read_text())["lines"]:
            if l["id"] in noir:
                return l["start"]
    return None


def main():
    bad = False
    for p in sys.argv[1:]:
        lufs, tp = loudness(p)
        still, hold, hold_at = motion(p)
        ns = noir_start(p)
        s_open = ssim(p)
        s_noir = ssim(p, ns + .4, 4) if ns else None
        fails = []
        if not LIMITS["lufs"][0] <= lufs <= LIMITS["lufs"][1]: fails.append(f"loudness {lufs} LUFS")
        if tp > LIMITS["tp_max"]: fails.append(f"true peak {tp} dBTP")
        for name, v in (("open", s_open), ("noir", s_noir)):
            if v is not None and v < LIMITS["ssim_min"]: fails.append(f"IG re-encode SSIM {v:.3f} ({name})")
        sweep = Path(p).parent / "audit_full.json"   # render.js's layout sweep every 0.5 s (#12)
        if sweep.exists():
            fails += [f"layout {m['t']}s: {f}" for m in json.loads(sweep.read_text()) for f in m["flags"]]
        else:
            fails.append("no build/audit_full.json: run node engine/render.js <ep> --audit-all")
        rep = {"file": p, "lufs": lufs, "true_peak": tp, "still_pct": still, "max_hold_s": hold, "max_hold_at": hold_at,
               "ssim_open": round(s_open, 4), "ssim_noir": s_noir and round(s_noir, 4), "fails": fails}
        print(json.dumps(rep))
        if Path(p).parent.name == "build":
            (Path(p).parent / "qc.json").write_text(json.dumps(rep, indent=1))
        bad |= bool(fails)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
