# Running Exhibit B outside Claude Code (contingency, not a plan)

The repo is the show: any coding agent with a shell can follow `.claude/skills/exhibit-b-reel/SKILL.md` (tell it
to read that file, `CLAUDE.md` and `docs/brand.md` first; only Claude Code loads the skill automatically; in Antigravity or any other agent say: "Read CLAUDE.md, docs/brand.md and .claude/skills/exhibit-b-reel/SKILL.md, then make episode NNN following the runbook").
Start with `python3 engine/doctor.py`: it checks this machine and names every fix. Agents other than Claude load
`AGENTS.md` / `GEMINI.md`, which point here. The critic without subagents: `docs/critic_prompt.md`.
Below: everything the pipeline reaches outside the repo, and how to connect it elsewhere. Never paste a key into a chat.

| Dependency | Here (Claude Code cloud, in the Exhibit B environment; another environment may have no browser and no studio key) | Elsewhere |
|---|---|---|
| Studio (voice, props): Modal app `engine/modal_app.py` | `engine/studio.py` sends `Authorization: Bearer <EXHIBIT_KEY>`; the key is injected by the environment's network proxy | Set `EXHIBIT_KEY` (same value as the GitHub secret of that name; GitHub never shows a secret again, so if you don't have it saved: make a new random key, set it as the GitHub secret `EXHIBIT_KEY`, re-run the deploy workflow, and update the Claude environment's network secret too) in the tool's own secret store or your shell, never in a file. `EXHIBIT_API` overrides the URL if the app moves. |
| Studio deploys | GitHub Actions `deploy-modal.yml` (secrets `MODAL_TOKEN_ID`, `MODAL_TOKEN_SECRET`, `EXHIBIT_KEY`) | Unchanged: push to main deploys. |
| Licensed match + paper Foley (Epidemic Sound) | Higgsfield connector `download_sound_effect` (IDs in the runbook), one download per track per delivered version | Your own Epidemic Sound licence: download both into `episodes/epNNN/build/sfx_dl/{match,paper}.mp3`, run make_burn.py. Without them the render warns and uses the house burn with no match flare (below the bar). |
| Music beds | `assets/music/*` in the repo | Unchanged. |
| Render toolchain | Node + Playwright Chromium, Python 3, ffmpeg, preinstalled in the Exhibit B environment (other environments can block the browser download: then use the GitHub route) | `npm install`; `pip install -r requirements.txt`; ffmpeg on PATH; Playwright is not in package.json (the cloud has it globally): `npm i --no-save playwright && npx playwright install --with-deps chromium` (Linux system libraries, needs sudo); `apt-get install poppler-utils` or `pip install pypdf` (doctor.py checks it). Render ~15 min for 50 s. |
| Repo | GitHub `SufiSoulLabs/exhibit-b`: push to main, unless the session or the brief says its own branch (test runs: own branch; the owner's main session merges) | Any git client with push access. |
| Rendering without a local browser or studio key | GitHub Actions `render-reel.yml` (secret `EXHIBIT_KEY`) | `gh workflow run render-reel --ref <your-branch> -f episode=episodes/epNNN [-f voice=all -f props=true] [-f stills=beats \| -f until=8]` (`--ref` defaults to main: name your branch; the full ~15-min render runs only with `-f full=true`; the token needs contents:write and actions:write). Hybrid, fastest when the browser works but the key isn't here: voice and props on GitHub (they commit back to your branch; `git pull --rebase --autostash`, so your local edits don't block it; each run takes ~1.5–2 min), everything else locally. Voice made on GitHub has no `vo/raw/` locally, so `studio.py dsp` can't re-process it: re-voice the line instead, then `gh run download <id>` (needs GitHub's artifact storage, `*.blob.core.windows.net`, reachable; if it is refused, stop and tell the owner: no frames, no delivery); the tool needs GitHub access (`gh auth login`). Artifacts last 1 day. |
| Champions to compare against | `docs/reference/ep002_v5_master.mp4`; ep005 v17 rebuilt from commit `ecc0176` | Same (rebuild needs the studio and fresh licensed Foley). |

Taste does not travel by file alone: whoever builds must look at every still and the 0-8 s strip, and compare with
both champions before shipping. A session that can't see frames (no browser, no artifact download) stops at the
pre-render gate and reports to the owner: it never delivers unseen.
