# ep016 test run (13–14.12.26, Antigravity VM, branches `test-run-antigravity-1` → `test-run-antigravity-2`): runbook gaps

Each gap: what happened · what it cost · the runbook line that would have prevented it.
Final status: **DELIVERED / Critic Pass 2 SHIP (`4,4,4,4,4,4,4`)** on branch `test-run-antigravity-2` with the 13.12.26 banker's-lamp green room + amber lamp pool colour change and freshly downloaded licensed Epidemic Sound Foley (`match.mp3` + `paper.mp3` → `flare.wav` + `burn.wav`).
Hybrid route used: GitHub Actions `render-reel.yml` for voice + props (`EXHIBIT_KEY` not set locally); all stills, `build_timeline`, `plan_check`, full renders, `--redo` passes, `qc.py`, contact sheets, and `review_page.py` rendered locally.
Render tally: 1 pre-colour full render (`1,707 s`) + 1 `--redo 2,3,4,5,8` (`~23 min`) before merging `main`'s 13.12.26 colour change and receiving licensed Foley; then 1 post-colour + licensed-Foley full render (`1,851 s`, 0 avoidable) + 1 `--redo 1,4,8` (`1,303 s`, 655 frames) after Critic Pass 2 caught the `desk.png` whip-pan collision and Card 2 centering/pool.

## Phase 1 gaps (`test-run-antigravity-1`, pre-render gate — most already folded in commit `b94e909`)

1. **`ep015` was missing from the `docs/log.md` case-number table.** *(Folded in `b94e909`.)*
   `SKILL.md` §0 said "Case number: last row of `docs/log.md` + 1". The table ended at `014` while `ep015` existed in prose, `docs/device_ledger.json`, and `episodes/ep015/`.
   Cost: ~1 min cross-checking `episodes/` and `docs/device_ledger.json`.
   Line (§0): "Case number: max case across `docs/log.md`, `docs/device_ledger.json`, and `episodes/ep*/` + 1."

2. **`AGENTS.md` / `GEMINI.md` conflicted with `docs/portability.md` on `MISS studio key accepted`.** *(Folded in `b94e909`.)*
   `AGENTS.md` step 1 previously implied stopping on `MISS studio key accepted`, whereas `docs/portability.md` uses the GitHub hybrid route when `can push a branch` passes.
   Cost: ~2 min confirming hybrid route eligibility.
   Line (`AGENTS.md` / `GEMINI.md` step 1): "Studio key missing but `can push a branch` ok: use the GitHub hybrid route (`docs/portability.md`)."

3. **Hybrid voice re-rolls pay a ~1 min Chromium install penalty per run, and 3/8 lines needed re-rolling on seed 7.** *(Still open in `render-reel.yml`, pending owner OK.)*
   Initial `voice=all` (seed 7, 5m44s) produced slow L5 (`9.64 s`), L4 (`6.43 s`), and L2 (`6.17 s`). Two re-rolls (`2,4,5` seed 11; `4` seed 12) fixed them; each paid ~1 min for Playwright Chromium installation even though `stills`/`until`/`full` were off.
   Cost: ~3 min wall time (~2 min Chromium install overhead).
   Line (`render-reel.yml`): "Gate `playwright install` behind `inputs.stills != '' || inputs.until != '' || inputs.full`."

4. **Custom cue-word parameter names in new devices bypassed `plan_check.py`.** *(Folded in `b94e909`.)*
   `plan_check.py` only validated keys in `WORD_KEYS`; flat `*Word` keys in new devices were silently skipped.
   Cost: ~2 min refactoring `shutter_frame` cue parameters into nested `{ "word": "..." }` objects.
   Line (`plan_check.py` / R7): Check both `WORD_KEYS` and `*Word` keys.

5. **2+ digit numbers in refilled document rows or device labels require explicit `math` or source-quote grounding.** *(Folded in `b94e909`.)*
   An example `$400` in `refile_document` failed `plan_check` until `fix_balance` was added to `math`.
   Cost: ~1 min adding `fix_balance` and anchoring labels to sourced figures (`+21D DUE DATE`).
   Line (R7 / §3): "Every 2+ digit number anywhere in `plan[].p` must appear in a caption, source quote, or `math`."

6. **Licensed Epidemic Sound burn/flare Foley (`burn.wav`, `flare.wav`) cannot be downloaded automatically outside Claude.** *(Folded in `b94e909`.)*
   Without owner-supplied Epidemic Sound takes, renders fall back to house `burn.wav` and skip `flare.wav` (leaving frame 0's match silent). Resolved in phase 2 once the owner provided signed URLs for `match.mp3` and `paper.mp3`.
   Cost: 1 extra pre-Foley render cycle before owner supplied signed URLs.
   Line (§8 item 5): "Outside Claude (no Higgsfield connector): flag missing licensed `burn.wav`/`flare.wav` at the pre-render gate so the owner can supply takes before the full render."

7. **No remote-VM handoff path specified when stopping for an external fresh-chat critic.** *(Folded in `b94e909`.)*
   `build/` is gitignored, so contact sheets on a remote VM must be staged in the viewable artifact folder alongside inline `plan_check`, `audit.json`, and the filled-in critic prompt.
   Cost: ~2 min staging artifact pack.
   Line (`docs/critic_prompt.md`): Document artifact-folder staging for remote-VM external critic handoffs.

8. **`capture: begin-frame` (`givemotion`) stalled at ~20–40 s/frame on Chromium v1259 / 2-vCPU VM (~14× slower than `CAPTURE=screenshot`), and timed-out runs left orphaned Chromium GPU processes.** *(Auto-fallback folded in `b94e909` and verified live in phase 2!)*
   In phase 1, two `begin-frame` attempts hit the 10-min shell timeout (~18 min lost). In phase 2, `b94e909`'s auto-fallback worked exactly as intended: both workers measured `38.9 s` and `40.5 s` on frame 2, logged `capture: begin-frame too slow -> screenshot`, and completed all 1,497 frames cleanly in `1,851 s` (30m 51s).
   Cost: ~18 min in phase 1; ~40 s warm-up detection in phase 2 (verified resolved).

## Phase 2 gaps (`test-run-antigravity-2`, full render + 13.12.26 colour + Critic Pass 2)

9. **`engine/lib.js` commit `4b11446` accidentally dropped `if (!noir)` in `keyLight()`, turning all noir lines into daylight amber/green.** *(Fixed on branch `test-run-antigravity-2`.)*
   In `4b11446` (13.12.26 colour change), the daylight amber+green return replaced the `if (!noir)` return without keeping `if (!noir) { ... }`, making the noir `return` unreachable dead code. Caught by inspecting `git show 4b11446` before rendering.
   Cost: ~2 min inspecting the diff and restoring `if (!noir) { ... }` (would have ruined Lines 6–7 and forced an avoidable 30-min full re-render if missed).
   Line (repo QA): "After any edit to `engine/lib.js` lighting/grade, run `--stills beats` on `ep005` and inspect a noir beat (line 6/7) before committing to `main`."

10. **`engine/page.html` `oneTake.carry` broke on unloaded 3D-rotated `<img>` elements (`r.height ≈ 9 px` bypassed `r.height < 1`) and left an orphan AO shadow oval on stage.** *(Fixed on branch `test-run-antigravity-2`.)*
    In `propPose()`, an unloaded `<img>` (`naturalWidth === 0`) carrying `prop()`'s 3D `perspective(900px) rotateY(...)` transform projects a non-zero bounding box sliver (`r.height ≈ 9.45 px`), bypassing `if (r.height < 1)`, shifting `cy` up by `h/2` (~245 px), and poisoning `CARRY[key]` for the whole render. Meanwhile `renderAt()` hid only `<img>`, leaving its sibling AO shadow `<div>` floating alone on the desk (`18.80 s–19.00 s`). Fixed by checking `if (!im.naturalWidth || r.height < p.h * .5)`, deferring `CARRY[key]` caching until both ends have `naturalWidth > 0`, and hiding `im.previousElementSibling` during carry.
    Cost: 1 Critic Pass 2 defect + ~10 min diagnosis in Playwright (resolved before the v2 full render; verified `503×503` 0-pixel handoff jump at `19.03 s → 19.10 s`).
    Line (engine / R8): "Inspect the exact `oneTake.carry` handoff frame (`tb + post ± 0.05 s`) in a 15-fps strip; `propPose()` must check `im.naturalWidth` rather than `r.height < 1`."

11. **Under the 13.12.26 banker's-lamp green room, `hook_document` without `p.mult` sat off-center left and `oneTakeHTML` ignored `shot.key`, dropping crimson Card 2 headlines onto dark green.** *(Fixed on branch `test-run-antigravity-2`.)*
    `hook_document` always framed `H0.x + 710` (reserving 150 px on the right for `p.mult` even when absent), and `oneTakeHTML` hardcoded `keyLight(t, false, { x: 36, y: 32, r: 72 })` so Line 1's bottom crimson kinetic hit (`"framing you."`) landed on dark `#2F5947` instead of cream. Fixed by framing `H0.x + (p.mult ? 710 : 570)` with `fill: .74` when `p.mult` is absent, and letting `oneTakeHTML` honor `EP.lines[j].shot.key`.
    Cost: ~22 min (`--redo 1,4,8` polish pass) after Critic Pass 2 flagged Card 2 centering and red-on-green contrast.
    Line (`docs/brand.md` / R4): "When `EP.oneTake` is used with the 13.12.26 shade room, check Card 2's crimson kinetic hit against the amber lamp pool (`shot.key`) so it stays on warm cream."

12. **`oneTake.carry` for `desk.png` swept directly across `"So the [camera]"` captions when Line 3's still life was raised above the caption band.**
    Raising Line 3's `desk.png` to `y: 1010` (to clear `"on your $10,000 limit."`) caused the linear `carry` path to Line 4's right-side `desk.png` (`y: 1190`) to bisect the `y 1290–1420` caption band at `18.50 s–18.63 s`. Removing `desk.png` from `oneTake.carry` (keeping only the hero villain `ep016_camera` in `carry`) let Line 3's still life scroll cleanly off left with the desk.
    Cost: Caught by Critic Pass 2 on v2; fixed inside the same `--redo 1,4,8` pass.
    Line (R4 / `oneTake`): "Check `oneTake.carry` paths at mid-pan (`tb + 0.35 s`) against the `y 1290–1420` caption zone; drop `desk.png` from `carry` if its diagonal crosses the caption band."

13. **Universal end card (`brandHTML` + `LIFE_END`) has not yet been updated for the 13.12.26 banker's-lamp green room.** *(Logged for owner ruling — not modified unilaterally.)*
    Critic Pass 2 noted that at `47.23 s → 47.30 s`, the cleared banker's-lamp green/amber desk cuts abruptly into the pre-13.12.26 mauve-cream universal cabinet card surround and snaps `LIFE_END` ~25–30 px down-right from soft-focus to sharp. Left untouched because `brandHTML` is the shared series end card.
    Cost: 0 min (non-blocking for `ep016`, logged for series-level decision).
    Line (`engine/page.html` / owner ruling): "Decide whether `brandHTML`'s daylight surround should inherit `EP.shade` (banker's-lamp green) so the Line 8 → end-card cut keeps colour continuity."

14. **Custom noir document slips need `data-doc="1"` for `render.js` SCALE audit, and `summon_prop` lacked `pr.img || pr.name` pose override.** *(Fixed in `engine/devices.js`.)*
    `render.js`'s layout audit measures hero documents via `[data-doc="1"]`; custom noir slips without that attribute trigger false `hero: none` SCALE warnings. Similarly, `refile_document` supported `pr.img || pr.name` for alternate hero poses (`ep016_camera_shut`), whereas `summon_prop` did not, preventing Line 2 (`"The camera sleeps."`) from using the closed case without a 1-line addition.
    Cost: ~3 min updating `shutter_frame` and `summon_prop`.
    Line (R7, new devices): "Tag any custom evidence sheet/slip container with `data-doc=\"1\"` so `render.js` measures hero scale accurately."

15. **Remote VM 10-minute shell tool timeout vs ~30-minute full renders (`2-vCPU` SwiftShader + `libx264 -preset slow`).**
    Full renders take `~28–31 min` (`~16 min` screenshot capture + `~12 min` `ffmpeg` LUT/halation/grain/x264-slow encode), exceeding standard 10-min agent shell timeouts; parent-shell `RPID` also differs from the inner `node` PID if wrapped in `bash -c`. Running detached via `nohup` with a `.done` sentinel file cleanly decouples execution from shell timeouts.
    Cost: ~5 min managing detached waiters across 3 render/redo cycles (no lost frames once detached).
    Line (`docs/portability.md`): "On remote VMs with 10-min command timeouts, launch full renders and large `--redo` passes via `nohup bash -c '... && touch build/render.done' &` and monitor the `.done` sentinel."
