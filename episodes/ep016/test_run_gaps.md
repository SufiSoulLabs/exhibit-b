# ep016 test run (13.12.26, Antigravity VM, branch `test-run-antigravity-1`): runbook gaps

Each gap: what happened · what it cost · the runbook line that would have prevented it.
Status: paused at pre-render gate for independent Critic Pass 1 (owner pasting `docs/critic_prompt.md` into a fresh chat).
Hybrid route used: GitHub Actions `render-reel.yml` for voice + props (`EXHIBIT_KEY` not set locally); all stills, `build_timeline`, `plan_check`, and `--until 8` opening strip rendered locally.

1. **`ep015` is missing from the `docs/log.md` case-number table.**
   `SKILL.md` §0 says "Case number: last row of `docs/log.md` + 1". The table at the top of `docs/log.md` ends at case `014`, while `ep015` is only recorded in a prose note at the bottom (line 53), in `docs/device_ledger.json`, and as `episodes/ep015/`. Following §0 literally against the table would collide with `ep015`.
   Cost: ~1 min cross-checking `episodes/` and `docs/device_ledger.json` (no wasted work; caught up front).
   Line (§0): "Case number: max case across `docs/log.md`, `docs/device_ledger.json`, and `episodes/ep*/` + 1 (always add a table row to `docs/log.md` at delivery)."

2. **`AGENTS.md` / `GEMINI.md` conflicts with `docs/portability.md` on `MISS studio key accepted`.**
   `AGENTS.md` step 1 says a `NOT READY` on the studio key in `doctor.py` means "stop and tell the owner before writing an episode." However, `docs/portability.md` and prior Antigravity runs (`ep012`, `ep013` in `docs/log.md`) explicitly use the GitHub hybrid route (`render-reel.yml` for voice + props) whenever `EXHIBIT_KEY` is missing locally but `ok can push a branch` passes.
   Cost: ~2 min checking `docs/portability.md`, `.github/workflows/render-reel.yml`, and `docs/log.md` to confirm the hybrid route should proceed.
   Line (`AGENTS.md` / `GEMINI.md` step 1): "If `doctor.py` reports `MISS studio key accepted` while `ok can push a branch` passes, use the GitHub hybrid route (`docs/portability.md`); stop only when both the studio key and GitHub push/actions are unavailable."

3. **Hybrid voice re-rolls pay a ~1 min Chromium install penalty per run, and 3/8 lines needed re-rolling on seed 7.**
   Initial `voice=all` (seed 7, 5m44s) produced L5 at 9.64 s (1.24 wps), L4 at 6.43 s (1.87 wps), and L2 at 6.17 s (1.95 wps). Re-roll 1 (`2,4,5` seed 11, 1m24s) fixed L2 and L5, but L4 slowed to 6.90 s (1.74 wps), requiring re-roll 2 (`4` seed 12, 1m30s) to land at 5.41 s (2.22 wps). Because `render-reel.yml` installs Playwright Chromium unconditionally even when `stills`, `until`, and `full` are off (already pending owner OK in `docs/log.md`), each re-roll paid ~1 min of unnecessary setup.
   Cost: 2 re-roll runs (~3 min wall time; ~2 min of that was Chromium install on voice-only runs).
   Line (`render-reel.yml`, pending owner OK): "Gate `playwright install` behind `inputs.stills != '' || inputs.until != '' || inputs.full`."

4. **Custom cue-word parameter names in new devices bypass `plan_check.py` unless named `word`.**
   `plan_check.py` only validates cue words whose key is in `WORD_KEYS` (`word`, `tagWord`, `punch`, `strikeWord`, `afterWord`, etc.). Writing flat custom keys (e.g., `snapWord`, `threshWord`) in a new rotating device silently skips cue-word checking and risks a runtime crash if a word changes.
   Cost: ~2 min checking `plan_check.py` and refactoring `shutter_frame` params into nested `{ "word": "..." }` objects before the first `plan_check` run.
   Line (R7, new devices): "Name every cue-word parameter `word` (e.g., `snap: {word}`), not custom `*Word` keys, so `plan_check.py` validates every spoken cue."

5. **2+ digit numbers in refilled document rows or device timeline labels require explicit `math` or source-quote grounding.**
   `plan_check.py` scans every string inside `plan[].p` for numbers with 2+ digits. An example refilled balance (`$400` in `refile_document`'s `doc.rows[3][1]`) failed `plan_check` until `fix_balance` (`10000 * 0.04 = 400`) was added to `math`, and any day-offset label (like `DAY 22`) would fail unless written from the sourced `21` (`+21D DUE DATE`).
   Cost: ~1 min adding `fix_balance` to `math` and phrasing timeline labels around sourced figures.
   Line (R7 / §3): "Every 2+ digit number anywhere in `plan[].p` (including refilled document rows and timeline labels) must appear in a caption, a source quote, or `math`."

6. **Licensed Epidemic Sound burn/flare Foley (`burn.wav`, `flare.wav`) cannot be downloaded on this VM.**
   Pre-render gate item 5 requires `build/sfx/burn.wav` and `flare.wav` before the full render, but outside Claude (no Higgsfield connector) there is no automated Epidemic Sound download. Without owner-supplied takes in `episodes/ep016/build/sfx_dl/{match,paper}.mp3` (or `match_url`/`paper_url` passed to `render-reel.yml`), the full render falls back to the house burn with no match flare (below the bar).
   Cost: Blocked on licensed Foley parity until the owner supplies Epidemic Sound takes before the final render.
   Line (§8 item 5): "Outside Claude (no Higgsfield connector): flag missing licensed `burn.wav`/`flare.wav` at the pre-render gate so the owner can supply takes before the full render."

7. **No remote-VM handoff path specified when stopping for an external fresh-chat critic.**
   `SKILL.md` §8 and `docs/critic_prompt.md` require handing `contact_beats.png`, `contact_2s.png`, `ep005` champion beats, `plan_check` output, and `audit.json` to the owner, while `CLAUDE.md` forbids committing `episodes/*/build/` (except `timeline.json`). On a remote VM, files inside `build/` are not in git and not automatically visible to the owner unless surfaced as artifacts or explicit paths.
   Cost: ~2 min staging contact sheets in the artifact directory and printing inline `plan_check`, `audit.json`, and the filled-in critic prompt.
   Line (`docs/critic_prompt.md`): "When stopping at the pre-render gate on a remote VM, copy the contact sheets to the session's viewable artifact folder and include inline `plan_check`, `audit.json`, and the filled-in prompt."

8. **`capture: begin-frame` (`givemotion`) stalled at ~20 s/frame on Chromium v1259 / 2-vCPU VM (14× slower than `CAPTURE=screenshot`), and timed-out runs left orphaned Chromium GPU processes.**
   `reference.md` R8 states `CAPTURE=screenshot ~2x slower` than `begin-frame`. On this Ubuntu 24.04 2-vCPU VM with Playwright Chromium v1259 (`chrome-headless-shell`), `begin-frame` pinned SwiftShader GPU workers at 100% CPU and produced only 24–26 frames in 8–9 minutes (~20 s/frame), hitting the 10-min shell timeout twice and leaving orphaned `chrome-headless-shell` processes alive. Switching to `CAPTURE=screenshot` rendered all 240 frames of `--until 8` in ~6 min (~1.5 s/frame, ~14× faster).
   Cost: ~18 min across two timed-out `begin-frame` attempts before switching to `CAPTURE=screenshot`.
   Line (R8): "On 2-vCPU VMs with Chromium v1259+, if `begin-frame` stalls (> 5 s/frame on SwiftShader), kill orphaned `chrome-headless-shell` processes and run with `CAPTURE=screenshot`; run `--until 8` standalone (not chained behind 30+ stills)."
