# Exhibit B: reel factory

A daily, faceless US-finance Instagram reel, rendered from code: noir, painted props on a paper desk, an anti-hero's
dry wit, every number sourced.

Start here:

- `docs/handbook.md`: **building something new? Begin here.** Method, craft, tools, repositories, developing your own look, mistakes. `starter/` is the working kit to copy.
- `CLAUDE.md`: the standing rules and the bar. Open work: GitHub Issues (`now`, `next`, `later`).
- `.claude/skills/exhibit-b-reel/SKILL.md`: the runbook (steps), with `reference.md` beside it (look-up detail).
- `docs/rules.yaml`: every rule, why it exists and what enforces it (plan_check, the layout audit, qc, the critic or the owner).
- `docs/brand.md`: the brand card. `docs/reference/ep002_v5_master.mp4` and `episodes/ep005` (commit `ecc0176`): the champions. `docs/reference/ep019_exp2_v2.mp4`: experiment 2, version 2 (a reference, not a champion).
- `docs/portability.md`: running it outside Claude Code (Antigravity, other agents), every external dependency.
- `docs/research/`: research reports and their notes, visual-upgrade notes.

Layout:

- `engine/`: the frame engine (`page.html`, `lib.js`, `devices.js`), the renderer and mix (`render.js`), the timeline
  (`build_timeline.py`), the checks (`plan_check.py`, `qc.py`, `doctor.py`, `regress.py` for engine changes), the studio client (`studio.py`, Modal app `modal_app.py`).
- `episodes/epNNN/`: `episode.json` (script, captions, figures, sources, math, the plan of devices), `props.json`,
  `factsheet.md`, `vo/`. ep002 and ep004 are legacy (before the premium kit); copy ep005. `episodes/_archive/`: prototypes and test builds.
- `assets/`: props (gouache PNGs), music beds, Foley (licences in `assets/sfx/LICENSES*.md`), LUTs.
- `docs/log.md`: every episode; `docs/topics.md`: the queue.

Make an episode (the runbook has the detail):

    npm install && python3 engine/doctor.py                  # checks the machine
    python3 engine/studio.py voice episodes/epNNN            # voice (the studio key comes from the environment)
    python3 engine/build_timeline.py episodes/epNNN          # -> build/vo.wav + build/timeline.json
    python3 engine/plan_check.py episodes/epNNN              # the gate: facts, figures, script, devices
    node engine/render.js episodes/epNNN --stills beats      # stills + layout audit (build/audit.json)
    node engine/render.js episodes/epNNN                     # -> build/reel.mp4
    python3 engine/qc.py episodes/epNNN/build/reel.mp4       # loudness, peaks, Instagram re-encode
    python3 engine/regress.py                                # before merging an engine change: champions unchanged

Needs Node, Python 3, ffmpeg and Playwright's Chromium. MP4s and `build/` (except `timeline.json`) are never committed.
