# Exhibit B reel factory

Daily faceless US-finance Instagram reels rendered from code. To make an episode, use the `exhibit-b-reel` skill
(`.claude/skills/exhibit-b-reel/SKILL.md`, the runbook; look-up detail in `reference.md` beside it).

Checks (each prints only problems):
- `python3 engine/verify.py`: plan_check on every episode + JS syntax, ~1 s. Run after any edit.
- `python3 engine/regress.py`: the champions render the same, minutes. Before merging anything under `engine/`.
- `python3 engine/qc.py episodes/epNNN/build/reel.mp4`: the delivery gate (loudness, IG re-encode, layout sweep).

Where things live:
- Handbook: `docs/handbook.md` (what transfers to any project: working method, craft, tools, repos with licences,
  developing a look, mistakes) and `starter/` (a blank reel kit). Our own looks: `docs/experiments/README.md`. Read the
  handbook before a new look or a new project; keep both current in the same commit.
- Rules: `docs/rules.yaml` (every rule, why, who catches a breach). Change a rule there first, then the prose; retire,
  never delete. Rules checked only by `owner` are the next to turn into code.
- Open work: GitHub Issues, labelled `now`, `next`, `later` (`gh api repos/SufiSoulLabs/exhibit-b/issues`). Close an
  issue when its work is pushed. This file holds no to-do list.
- History and decisions: `docs/log.md` (episodes, test runs, and the decisions log at its end).
- External dependencies: `docs/portability.md` (also how to rotate EXHIBIT_KEY).

How a rule is written (owner, 14.12.26): it solves the whole class of problem, not the one incident. State the general
principle; the incident is its example. Before adding a rule, extend an existing one if it covers the class. This is the
ratchet: each mistake tightens the system once, for its whole class, and the rule count stays small.
- Simplify, don't bloat: before any change, ask whether it adds or removes. A new check should retire the rules it
  covers. Tighten only when a real failure shows the need, not in advance.
- Calibrate before adopting: a new check must pass work the owner liked and fail work they didn't (the screen-off
  test, W2, was calibrated blind on five episodes) before it becomes a rule.
- A rule that lives only in a prompt gets skipped: put it in code (plan_check, the audit, qc, regress.py) where it can
  be counted. Prompts to other agents stay short; the repo is the source of truth, and what a short prompt misses is a
  runbook gap to fix in the repo, not a line to add to the prompt.
- Simple voice, forensic screen: the voice says the plain thing; the documents carry the evidence (ep002).

The bar:
- Ground truth: `docs/reference/ep002_v5_master.mp4`, then `docs/brand.md`, then `episodes/ep005/` (the champion's kit).
- Champions: ep002 v5 and ep005 v17 (commit `ecc0176`); never ship below them, aim for 10. Floor: ep016 v1 (`69e30d5`).
- Stay inside the universe: artist-classy, noir, a dab of bohemian, an anti-hero's dry wit. Never an ad.
- The runbook is frozen (14.12.26, `3428ac2`; 2 clean test runs): change it only for a production episode's gap,
  logged in the ledger first.

Standing rules:
- Voice and props come from the Modal studio (`engine/modal_app.py`) via `engine/studio.py`. Its key is injected by
  the network proxy in the cloud, or the EXHIBIT_KEY environment variable on your own computer: never ask for it,
  print it, or commit it.
- Never commit MP4s or `episodes/*/build/` (except `timeline.json`).
- Facts: every number the viewer sees or hears has a primary source actually read (rules F5).
- The voice is parked (owner): keep Ryan; no paid voices, recording or cloning unless asked.
- Changes that clear the "high ROI, >10% lift" bar (brand.md) are applied without asking. Infrastructure changes
  (workflows, CI) need the owner's OK.
- Merging a branch that touches `engine/`: run `python3 engine/regress.py` (the champions must render the same) and
  `python3 engine/verify.py` (plan_check on every episode, ~1 s) first. A change it reports is looked at, never merged blind.
- Licences (rules A5): non-commercial weights (MMAudio, Depth-Anything-V2-Large) never touch a delivered reel.
