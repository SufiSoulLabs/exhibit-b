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
   "npm i --no-save playwright && npx playwright install --with-deps chromium   (a cloud session that blocks the download "
   "can't render: use the GitHub route, docs/portability.md)")

print("studio (voice + props)")
api = os.environ.get("EXHIBIT_API", "https://joestilllives--exhibit-b-api.us-east.modal.run").rstrip("/")
key = os.environ.get("EXHIBIT_KEY", "proxy-injected")
# an empty POST: a wrong key is refused (401) before anything runs; a right key fails on the empty body (no GPU used)
req = urllib.request.Request(api + "/tts", data=b"{}", method="POST",
                             headers={"Content-Type": "application/json", "Authorization": f"Bearer {key}"})
try:
    urllib.request.urlopen(req, timeout=60); code = 200
except urllib.error.HTTPError as e:
    code = e.code
except Exception as e:
    code = None; why = str(e)[:120]
ok("studio host reachable", code is not None, f"network refused or offline ({'' if code else why}); allow the host")
if code is not None:
    ok("studio key accepted", code not in (401, 403),
       "EXHIBIT_KEY is missing or wrong: set it in this machine's environment or secret store (never a file or a chat); "
       "in Claude, the environment's network secret. Lost it? docs/portability.md, 'rotate'")
print("  info " + ("EXHIBIT_KEY is set (not shown)" if os.environ.get("EXHIBIT_KEY") else "EXHIBIT_KEY not in the environment (a Claude proxy may inject it)"))

print("GitHub (pushing your branch; the render-reel fallback)")
r = run(["git", "push", "--dry-run", "origin", "HEAD:refs/heads/doctor-push-check"])
ok("can push a branch", bool(r and r.returncode == 0),
   "this agent's GitHub token can't write to the repo: give it contents:write (and actions:write for render-reel), "
   "or attach the repo with write access in the tool's settings (Antigravity: a Project with the repo attached). "
   "`gh api ... .permissions.push` shows your account's role, not the token's scope; don't run `gh auth setup-git` on a "
   "VM whose gh is a wrapper (it can point git at a logged-out gh)")
ok("PDF text extraction (pdftotext or pypdf)", bool(shutil.which("pdftotext")) or run([sys.executable, "-c", "import pypdf"]).returncode == 0,
   "apt-get install poppler-utils, or pip install pypdf (runbook step 3: government PDFs)")

print("connectors this machine may not have")
print("  info licensed match/paper/extra sounds: without the Higgsfield connector, download them from Epidemic Sound\n"
      "       under your licence into episodes/epNNN/build/sfx_dl/ (runbook step 7)")
print("  info the independent critic: without subagents, paste docs/critic_prompt.md + its files into a fresh chat")

print()
print("READY" if not bad else f"NOT READY: {len(bad)} missing ({', '.join(bad)})")
sys.exit(1 if bad else 0)
