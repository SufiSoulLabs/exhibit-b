# For any coding agent (Codex, Cursor, Antigravity, Aider…)

Read first: `CLAUDE.md`, then `docs/rules.yaml` (every rule, its reason, who enforces it), then the runbook.

Read `CLAUDE.md` first: it is this project's instructions for every agent, not only Claude. Then:
1. `python3 engine/doctor.py`: is this machine ready? Fix what it lists. It tests the studio key and GitHub write
   access too. Studio key missing but `can push a branch` ok: use the GitHub hybrid route (docs/portability.md).
   Stop and tell the owner only when both fail.
2. Read `docs/brand.md` (the look and the owner's rulings), then follow `.claude/skills/exhibit-b-reel/SKILL.md`
   (the runbook) step by step.
3. Outside Claude Code: `docs/portability.md` (setup, the GitHub route) and `docs/critic_prompt.md` (the critic).

Rules that bind every agent:
- The studio key (`EXHIBIT_KEY`) is set by the owner in this machine's environment or secret store. Never print, ask
  for or write it.
- Push to your own new branch, never `main`; the owner's main session merges it.
- Your GitHub token needs write access to the repo (contents:write; actions:write for the render-reel workflow).
- Never commit MP4s or licensed audio.
