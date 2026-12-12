#!/usr/bin/env python3
"""Is this machine ready to make an episode? One command, any tool, any OS (Windows: WSL or Git Bash).

    python3 engine/doctor.py

Checks the toolchain, the house fonts, the browser, and that the studio host answers. Prints what is missing and
how to fix it. Never prints the studio key: it only says whether one is set.
"""
import os, re, shutil, subprocess, sys, urllib.request, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
bad = []


def ok(name, good, fix=""):
    print(("  ok   " if good else "  MISS ") + name + ("" if good else f"\n         fix: {fix}"))
    if not good:
        bad.append(name)


def run(cmd):
    try:
        return subprocess.run(cmd, capture_output=True, text=True, timeout=60, cwd=ROOT)
    except Exception:
        return None


print("toolchain")
r = run(["node", "--version"])
v = int(re.findall(r"\d+", r.stdout)[0]) if r and r.returncode == 0 else 0
ok(f"node {r.stdout.strip() if v else ''} (18+)", v >= 18, "install Node 18 or newer (nodejs.org)")
ok("ffmpeg + ffprobe", bool(shutil.which("ffmpeg") and shutil.which("ffprobe")), "install ffmpeg and put it on PATH")
ok("python 3.10+", sys.version_info >= (3, 10), "install Python 3.10 or newer")
missing = [m for m in ("numpy", "scipy", "soundfile", "PIL") if run([sys.executable, "-c", f"import {m}"]).returncode]
ok("python packages", not missing, "pip install -r requirements.txt")

print("repo")
page = (ROOT / "engine/page.html").read_text()
fonts = [f for f in re.findall(r"url\('\.\./(node_modules/[^']+\.woff2)'\)", page) if not (ROOT / f).exists()]
ok("house fonts (node_modules)", not fonts, "npm install   (in the repo root)")
ok("assets (props, sfx, music)", all((ROOT / d).is_dir() for d in ("assets/props", "assets/sfx", "assets/music")),
   "clone the whole repo (git clone https://github.com/SufiSoulLabs/exhibit-b)")

print("browser")
probe = "const {chromium}=require('playwright');chromium.launch().then(b=>b.close()).then(()=>console.log('ok'))"
r = run(["node", "-e", probe])
ok("Playwright Chromium launches", bool(r and "ok" in r.stdout),
   "npm i --no-save playwright && npx playwright install chromium   (a cloud session that blocks the download "
   "can't render: use the GitHub route, docs/portability.md)")

print("studio (voice + props)")
api = os.environ.get("EXHIBIT_API", "https://joestilllives--exhibit-b-api.us-east.modal.run").rstrip("/")
try:
    urllib.request.urlopen(urllib.request.Request(api + "/", method="GET"), timeout=30)
    reach = True
except urllib.error.HTTPError:
    reach = True            # the host answered (404/405 on a bare GET is fine)
except Exception as e:
    reach = False
    why = str(e)[:120]
ok("studio host reachable", reach, f"network refused or offline ({why if not reach else ''}); allow the host or use the GitHub route")
has_key = bool(os.environ.get("EXHIBIT_KEY"))
print("  info " + ("EXHIBIT_KEY is set (not shown)" if has_key else
                   "EXHIBIT_KEY not set: fine only in a Claude environment whose proxy injects it; elsewhere set it "
                   "in the tool's secret store or your shell, never in a file or a chat"))

print("connectors this machine may not have")
print("  info licensed match/paper/extra sounds: without the Higgsfield connector, download them from Epidemic Sound\n"
      "       under your licence into episodes/epNNN/build/sfx_dl/ (runbook step 7)")
print("  info the independent critic: without subagents, paste docs/critic_prompt.md + its files into a fresh chat")

print()
print("READY" if not bad else f"NOT READY: {len(bad)} missing ({', '.join(bad)})")
sys.exit(1 if bad else 0)
