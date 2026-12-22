"""One quiet check of the whole repo before a merge (best-practices-for-agents: one fast verify command).

    python3 engine/verify.py        # plan_check on every planned episode + JS syntax; prints only problems

Exit 0 when clean. Engine changes also need `python3 engine/regress.py` (minutes; renders the champions).
"""
import subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
bad = []
for js in ("engine/devices.js", "engine/lib.js", "engine/render.js"):
    r = subprocess.run(["node", "--check", str(ROOT / js)], capture_output=True, text=True)
    if r.returncode:
        bad.append(f"{js}: {r.stderr.strip().splitlines()[-1]}")
eps = sorted(p for p in (ROOT / "episodes").glob("ep[0-9]*") if (p / "episode.json").exists())
for ep in eps:
    r = subprocess.run([sys.executable, str(ROOT / "engine/plan_check.py"), str(ep)], capture_output=True, text=True)
    last = (r.stdout.strip().splitlines() or ["(no output)"])[-1]
    if "not checked" in last or last.endswith(" OK"):
        continue
    bad.append(last + "".join("\n   " + l for l in r.stdout.splitlines() if l.startswith("FAIL")))
print("\n".join(bad) if bad else f"verify: OK ({len(eps)} episodes, 3 scripts)")
sys.exit(1 if bad else 0)
