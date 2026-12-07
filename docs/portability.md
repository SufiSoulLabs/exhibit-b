# Running Exhibit B outside Claude Code (contingency, not a plan)

The repo is the show: any coding agent with a shell can follow `.claude/skills/exhibit-b-reel/SKILL.md` (tell it
to read that file, `CLAUDE.md` and `docs/brand.md` first; only Claude Code loads the skill automatically).
Below: everything the pipeline reaches outside the repo, and how to connect it elsewhere. Never paste a key into a chat.

| Dependency | Here (Claude Code cloud) | Elsewhere |
|---|---|---|
| Studio (voice, props): Modal app `engine/modal_app.py` | `engine/studio.py` sends `Authorization: Bearer <EXHIBIT_KEY>`; the key is injected by the environment's network proxy | Set `EXHIBIT_KEY` (same value as the GitHub secret of that name) in the tool's own secret store or your shell, never in a file. `EXHIBIT_API` overrides the URL if the app moves. |
| Studio deploys | GitHub Actions `deploy-modal.yml` (secrets `MODAL_TOKEN_ID`, `MODAL_TOKEN_SECRET`, `EXHIBIT_KEY`) | Unchanged: push to main deploys. |
| Licensed match + paper Foley (Epidemic Sound) | Higgsfield connector `download_sound_effect` (IDs in the runbook), one download per track per delivered version | Needs your own Epidemic Sound licence and its download, same per-version rule; or replace with house Foley in `assets/sfx` (lower bar). |
| Music beds | `assets/music/*` in the repo | Unchanged. |
| Render toolchain | Node + Playwright Chromium, Python 3, ffmpeg, preinstalled | Install them; `npm install`. Render ~15 min for 45 s. |
| Repo | GitHub `SufiSoulLabs/exhibit-b`, push to main | Any git client with push access. |
| Champions to compare against | `docs/reference/ep002_v5_master.mp4`; ep005 v17 rebuilt from commit `ecc0176` | Same (rebuild needs the studio and fresh licensed Foley). |

Taste does not travel by file alone: whoever builds must look at every still and the 0-8 s strip, and compare with
both champions before shipping.
