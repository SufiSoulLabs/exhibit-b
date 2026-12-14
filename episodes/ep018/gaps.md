# Episode 018 Runbook Gaps

Observed during the build of `episodes/ep018` on `run-antigravity-ep018` under `.claude/skills/exhibit-b-reel/SKILL.md`, `reference.md`, and `docs/portability.md`. Each item is named by the general rule or class of problem it falls under.

## 1. Hybrid-route CI gate vs locally derived prop variants (`build` ordering / asset dependencies)
- **What happened:** On a machine without `EXHIBIT_KEY`, `render-reel.yml` runs `Voice` and `Props`, commits them, and then immediately runs `engine/plan_check.py`. Any locally derived prop variant referenced via `prop.img` in `episode.json` (here `ep018_funnel_inverted`, derived in PIL from the workflow-generated `ep018_funnel.png`) does not exist yet during the first `Props` run.
- **Why it matters:** Putting a derived `prop.img` into `episode.json` before the base prop PNG exists causes `render-reel`'s `Timeline and plan check` step to fail.
- **General fix for the runbook:** Explicitly note in `docs/portability.md` / Step 6 that under the GitHub hybrid route, initial `episode.json` pushes must reference only generated base prop names (or `render-reel` must accept derived variants after the first pull); derive secondary PIL poses and wire `prop.img` only after pulling the base PNG.

## 2. TTS multi-syllable drag and `"one <unit>"` spoken-number detection (`W5` / `F` number-cap interaction)
- **What happened:** Even at `tts_tempo: 1.08`, Qwen3-TTS `Ryan` stretched long financial words (`unsubsidized`, `capitalization`, `deferment`) and paused ~0.4 s after introductory adverbs and mid-sentence commas (`"Except..."`, `"With an unsubsidized loan, it runs daily..."`), failing `< 2.0 words/s`, exceeding `7.0 s` per line, and pushing raw speech to `48.7 s`. Replacing `"A year"` with `"One year"` triggered `plan_check.py`'s `4 spoken numbers` failure because `"one" + UNITS` counts `"one year"` as a numerical figure alongside `$598`, `$0`, and `$1,800`.
- **General fix for the runbook:** Under `R7` / `W5`, warn writers to check syllable density and comma pauses before first TTS generation (`<= 22` syllables per line when using 3+ syllable financial terms) and avoid `"one <unit>"` phrasings when already at the 3-number ceiling.

## 3. Rotating prop geometry vs built-in contact shadow & fixed `foot` assumption (`P6` prop physics)
- **What happened:** `interest_funnel` rotates `ep018_funnel` (`-16°`, `+14°`, `-12°`) while `lib.js`'s `prop()` draws a horizontal AO ellipse at `top: w * foot` inside the same transformed wrapper. Tilting the funnel dragged a floating diagonal shadow bar across empty air above the card, and default `foot: .88/.90` missed the `0.99 * w` spout tip of `ep018_funnel.png`. Separately, rotating the inverted funnel `"~100°"` (`ep014/ep017` rule of thumb for flat tools) tilted the pointed cone spout into mid-air, whereas `+73.0°` CCW placed both rim edge and spout tip flat at `y = 449 px` (`diff = 0 px`).
- **General fix for the runbook:** Document in `reference.md` / `devices.js` helper conventions that animated rotating props (`transform: rotate(...)`) must suppress or decouple `prop()`'s static ground AO ellipse and measure `getbbox()` + `atan(R/H)` resting angles rather than assuming `~100°` or `foot ~ 0.90`.

## 4. Beat-snapshot `audit()` blind spots for late-entering props and tight camera zoom (`L5` / `L8` layout telemetry)
- **What happened:** `render.js --stills beats` runs `audit()` at one midpoint frame per line. For Line 8 (`42.39 -> 48.76 s`), the beat timestamp (`45.58 s`) fell 0.32 s before `"funnel"` (`45.904 s`) summoned `ep018_funnel_inverted.png`. Because `ep018_funnel_inverted` was absent at `45.58 s`, `audit.json` reported `0 flags` even though `refile_document`'s tight `pullFrame: [92, 420, 860, 1135]` zoomed the funnel's pointed spout tip out to `x ≈ 1055 px` (into Instagram's `x 975+` right rail at `45.9-48.0 s`, caught only by Critic Pass 2). Similarly, Line 6's `shot.key` (`{x: 45, y: 34, r: 70}`) dimmed the late `$598` reveal (`35.22 -> 37.48 s`), missed at `34.34 s` beat time and caught by Critic Pass 1.
- **General fix for the runbook:** Add late-beat audit sampling (e.g. `t = line.start + 0.75 * dur` in addition to midpoint) in `--stills beats` or require visual inspection at `last_cue + 0.3 s` when props or counters enter in the final third of a line.

## 5. Set-clutter (`desk_*`) exclusion from `audit()` text overlap checks (`L2` / `L5` overlap detection)
- **What happened:** `audit()` filters `SET` regex (`/^...desk_[a-z]+.../`) out of prop overlap checks, so Line 3's `SOURCE · FEDERAL STUDENT AID` line printed directly across the fountain-pen barrel in `oneTake.desk[0]` (`y: 1010`) with zero `audit.json` warnings until caught visually in full-res beat inspection and moved to `y: 1070`.
- **General fix for the runbook:** Include rendered `desk_*` bounding boxes (or a conservative `y <= 1050` warning when `fig` is set below `doc`) in `audit()` for lines carrying sub-document `fig` attributions.

## 6. Remote 2-vCPU full-render wall time exceeding 10-minute shell tool timeout (`R8` execution environment)
- **What happened:** On this 2-vCPU VM, Chromium's experimental `begin-frame` capture stalled at `~40 s/frame` before falling back to `screenshot`, and full `1,544`-frame capture (~20 min) plus `ffmpeg` (`day.cube` / `noir.cube` 3D LUTs + `gblur` + `noise` + `libx264 -preset slow`, ~13 min) took `1,979 s` (~33 min) total, well past the 10-minute command timeout. Waiting passively with a naive watcher command still hit `-1` timeout on `ffmpeg`'s 13-minute mux stage.
- **General fix for the runbook:** Document in `docs/portability.md` that remote VM full renders (`> 5 min`) must run detached (`nohup ... && touch render.done`) AND any foreground status waiter must cap loop sleep under 9 minutes (`< 550 s`) per invocation so the harness never kills a watcher cleanly waiting on `ffmpeg`.

## 7. Licensed Foley MP3 delivery below R7c 320 kbps ask (`R7c` source media quality)
- **What happened:** Both per-episode Epidemic Sound links (`match.mp3` at `129 kbps`, `paper.mp3` at `128 kbps`, `lqmp3` path) arrived below R7c's target `320 kbps`, though `make_burn.py` produced clean 16-bit PCM WAVs (`flare.wav` 1.30 s, `burn.wav` 2.50 s) that passed `-15.9 LUFS` / `-2.4 dBTP` mix QC.
- **General fix for the runbook:** Note in `R7c` whether `lqmp3` Epidemic Sound links (`~128 kbps`) are acceptable as studio burn/flare inputs when higher-bitrate stems are unavailable from the CDN URL.

## 8. Diagnostic still filename collision with `still_*.png` cleanup (`H4` build hygiene)
- **What happened:** Diagnostic intermediate stills named `still_midpan*.png` were inadvertently deleted by running `rm -f episodes/ep018/build/still_*.png` before `--stills beats`.
- **General fix for the runbook:** State explicitly in `SKILL.md` never to prefix retained diagnostic stills (like the mid-pan carry check) with `still_`, so pre-beats `rm -f still_*.png` cleanup cannot delete retained inspection frames.
