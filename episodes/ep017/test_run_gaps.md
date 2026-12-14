# ep017 test run (14.12.26, Antigravity VM, branch `test-run-antigravity-3`): runbook gaps

Each gap: what happened · what it cost · the runbook/engine line that would have prevented it.
Scope: **Clean test run 2 of 2**, and the **first run on the script strategy, the figures check (`F4`), and the gripping & voice rules (`W9–W18` in `docs/rules.yaml`)**.
Topic: Whole life vs term insurance (evidence: the policy illustration) — clear betrayal of a responsible choice.
Hybrid route used: GitHub Actions `render-reel.yml` for voice + base villain prop (`EXHIBIT_KEY` not set locally; Chromium skip on voice/prop-only runs worked cleanly — re-roll run `49194346034` finished in 1m 29s); all stills, PIL two-state prop derivations, `build_timeline`, `plan_check`, `--until 8`, full render, `qc.py`, contact sheets, and `review_page.py` rendered locally.
Licensed Foley: owner supplied freshly signed per-episode Epidemic Sound URLs for `match.mp3` and `paper.mp3` at the pre-render gate, converted via `engine/make_burn.py` into `episodes/ep017/build/sfx/flare.wav` and `burn.wav` before the single full render.

## Gaps logged

1. **`plan_check.py` F2 number grounding checks `sources[].quote` and `math.*.expected`, not `math.*.expr`.**
   `20-YR` on screen failed F2 grounding because `20` only appeared inside `math.twenty_yr_extra.expr` (`1550 * 20`), while `expected` was `31000`. Resolved by adding NY DFS's verbatim `"5, 10, 20 years"` quote to `sources[]`.
   Cost: ~1 min adding the verbatim quote.
   Line (`SKILL.md` §3 / R7): "Every 2+ digit number anywhere in `plan[].p` (including horizon/multiplier integers like `20` in `20-YR`) must appear verbatim in `sources[].quote`, a caption, or `math.*.expected` — `math.*.expr` alone does not satisfy F2."

2. **`render.js` F4 19-px figure audit (`EP.figures`) flags listed figures if repeated in small `doc.sub` or 13–15 px mono footnotes.**
   `audit()` checks every DOM text node containing any figure from `EP.figures.headline` or `EP.figures.screen` against the 19 px floor. Repeating a listed figure inside `doc.sub` or a small mono caption line triggers an F4 audit flag even when the same figure is rendered at 24–140 px on the main ledger/card.
   Cost: ~2 min auditing `render.js` and keeping `EP.figures` strings out of small subtitles/footnotes.
   Line (`SKILL.md` §2 / `docs/rules.yaml` F4): "Place `EP.figures` numbers only in 22+ px ledger rows and 24+ px device cards; never repeat them in 13–15 px `doc.sub` or mono footnotes."

3. **`render-reel.yml` runs `plan_check.py` immediately after `Props`, which breaks if `episode.json` already references PIL-derived pose overrides (`prop.img`) before the base prop exists.**
   When an episode uses PIL-derived pose variants (e.g., `ep017_padlock_open`, `ep017_padlock_open_flat`) built locally from the generated base prop, declaring those `img` filenames in `episode.json` before the first hybrid `Props` dispatch causes the workflow's post-props `plan_check` step to fail.
   Cost: ~2 min deferring `prop.img` overrides until after pulling the base prop from GitHub Actions.
   Line (`docs/portability.md` / R5): "On the hybrid route, add PIL-derived `prop.img` pose overrides to `episode.json` only after pulling the generated base prop from `render-reel.yml`."

4. **`engine/devices.js` `docValue()` vertical center (`y + 165`) placed every document crimson ruled box ~9 px too high, resting digits flush on the bottom red border.**
   Visible on zoomed full-res box crops (`$31,000` on Line 2, `TERM · $250/YR` on Line 8, and `ep005`'s `$632.91`) and flagged by Independent Critic Pass 1. Fixed in `engine/devices.js` (`y + 165` → `y + 174`, `ry: 28` → `30`), centering every boxed figure cleanly.
   Cost: 1 Critic Pass 1 defect + ~3 min measuring and re-rendering stills.
   Line (`engine/devices.js`): Keep `docValue()` centered at `y + 174 + 68 * i, ry: 30`.

5. **`engine/devices.js` `summon_prop` hardcoded `v.cy + 74` for the dashed connector start point, miswiring the arrow onto the row BELOW the boxed figure.**
   Because document rows sit `68 px` apart, `v.cy + 74` started the crimson dashed connector from row 3 (`TERM (YR 1) $250/YR`) instead of row 2 (`20-YR EXTRA $31,000`). Caught as Critic Pass 1's worst defect. Fixed in `engine/devices.js` with optional `p.arrowDy` (default `74` preserving legacy episodes; `0` in `ep017`).
   Cost: 1 Critic Pass 1 worst-defect item + ~2 min patching `summon_prop`.
   Line (`engine/devices.js` / R7): Anchor `summon_prop`'s dashed connector at `v.cy` (or pass `arrowDy: 0` on any non-bottom row) so it always originates from the boxed row.

6. **`engine/page.html` couples the `0–3.6 s` crimson match-flare portrait opening (`PORT()`) directly to the presence of `oneTake.bust`.**
   Deleting `oneTake.bust` to remove the cluttered miniature bust from Line 2's daylight desk silently disabled the entire crimson bust opening (`0.00 s–3.60 s`), exposing `THE ILLUSTRATION` clipped at the frame edge. Restoring `oneTake.bust` restricted to `"lines": [1]` and `"show": [[1, null, "padlock"]]` preserved the crimson opening while keeping Line 2 bust-free.
   Cost: ~5 min diagnosing in `engine/page.html` and re-rendering 1 still round.
   Line (`SKILL.md` §7 / R4): "Never delete `oneTake.bust` on a premium episode — `page.html` reads it to anchor the `0–3.6 s` portrait opening. Limit `oneTake.bust.lines` and `show` to `[1]` when Line 2 should stay bust-free."

7. **Line 2 `summon_prop` timing before the line midpoint causes both a >1.8 s dead hold and a `SCALE` failure.**
   Summoning the prop on `"padlock"` (`8.34 s`, before Line 2's `9.79 s` midpoint) pulled the camera back early, shrinking the midpoint hero document to `17.2%` (vs `ep005` `38.4%`) and leaving a `3.15 s` static hold (`8.55–11.70 s`). Moving `box.word` to `"padlock"` (`8.34 s`) and `prop.word` to `"keeps"` (`10.25 s`, after midpoint) resolved both with zero voice changes (`39.4%` hero scale, max hold `1.43 s`).
   Cost: Caught by Critic Pass 1; ~3 min timing edit on stills.
   Line (`SKILL.md` §7): "On Line 2 (`summon_prop`), place `prop.word` after the line midpoint and `box.word` ~1.5–2 s earlier so the tight full-scale document carries through the midpoint with no >1.8 s static hold."

8. **Inconsistent `img` pose-override support across built-in devices (`ledger_strips`) and fixed wide pullback in `refile_document`.**
   Implementing a two-state open/locked padlock (`ep017_padlock_open` → snaps shut to `ep017_padlock` on `"locks"` → returns `ep017_padlock_open_flat` on Line 8) required adding `p.meter.img || p.meter.name` to `ledger_strips` and an optional tighter `p.pullFrame` to `refile_document` so Line 8's refilled policy stayed commanding (`21.4%`, zero `SCALE` warnings) instead of dropping to `15.9%`.
   Cost: ~4 min extending `ledger_strips` and `refile_document` cleanly in `engine/devices.js`.
   Line (`engine/devices.js` / R7): Support `img || name` on every prop-bearing built-in device and allow `refile_document` to override its pullback frame via `pullFrame`.

9. **Silent `contact.py` output filename difference (`contact_stills.png` vs `contact.png`) when `--out` is omitted.**
   Passing `still_*.png` globs without `--out` writes `contact_stills.png` rather than `contact.png`, causing a follow-up `mv` command to fail until corrected.
   Cost: ~10 s re-running `mv`.
   Line (`SKILL.md` §8 / R8): "Always pass `--out <path>` when calling `engine/contact.py`."

10. **First run on `W9–W18` script strategy + `F4` figures check + Chromium-skipped hybrid workflow.** *(Positive verification — no blockers.)*
    `plan_check.py` enforced `≤ 3` spoken numbers (`thirty-one thousand`, `seven`, `zero`), `< 3.0 s` line-1 headline landing (`2.42 s`), and `figures` placement with zero false positives once `20` was quoted. Hybrid voice re-roll (`49194346034`, lines `1,5,8` seed 11) completed in `1m 29s` with the new Chromium skip (down from `~3–5 min` in `ep016`).

11. **`render.js` `audit()` checks text-vs-text and header/caption bands, but does not detect an `<img>` prop overlapping `ledger_strips` rows/footnotes or extending past Instagram's `x <= 888` right-rail safe box.**
    When Line 3's open-shackle padlock was scaled up after Critic Pass 1, `audit.json` reported `0` flags even though the top arch of the open shackle overlapped Row 3 (`ANNUAL GAP · $1,550/YR`) and obscured `SOURCE · NAIC CONSUMER GUIDE`, while the right-column labels (`7.2×`, `BASE`, `EXTRA`) and Line 8's sideways open padlock crept past `x = 888`. Caught by Independent Critic Pass 2 on the 1-fps rendered sheet and fixed via a timing-preserving `--redo 3,4,5,6,8`.
    Cost: 1 timing-preserving `--redo 3,4,5,6,8` pass (`979 frames`, `1,519 s` = `25m 19s`; 0 avoidable full renders).
    Line (`engine/render.js` `audit()` / `SKILL.md` §7): "Check `img` bounding boxes against `[data-strip]` / `figLine` text boxes and flag non-edge content crossing Instagram's `x <= 888` right-rail safe line."

12. **Foreground `run_command` 10-minute timeout still terminates non-detached render wrappers on 2-vCPU VMs.**
    The full render launched without `nohup` had its outer shell task terminated at `9m 52s` (exit `-1`), though the inner `node engine/render.js` process survived and completed cleanly (`1,475 frames in 1,900 s`). Launching the subsequent `--redo 3,4,5,6,8` detached via `nohup bash -c '... && touch build/redo.done' < /dev/null &` avoided any interruption.
    Cost: ~2 min checking PIDs and monitoring checkpoints (0 lost frames).
    Line (`docs/portability.md` / R8): "Always launch both full renders and `--redo` passes via `nohup` with a `.done` sentinel on remote VMs."

## Final delivery tally
- **Final status:** **DELIVERED / Independent Critic Pass 2 SHIP** (`composition: 4, light: 4, type: 3, texture: 4, motion: 3, props: 3, sound: 4`) on branch `test-run-antigravity-3` (not merged into `main`).
- **Renders:** **1 full render** (`1,475 frames` in `1,900 s`, `0` avoidable full renders) + **1 timing-preserving `--redo 3,4,5,6,8`** (`979 frames` in `1,519 s`).
- **Final QC (`episodes/ep017/build/qc.json`):** `−15.7 LUFS`, `−2.2 dBTP`, IG SSIM `0.9243` (open) / `0.9310` (noir), `still_pct: 39.6%`, `max_hold_s: 0.50 s` at `29.87 s`, `85 MB`, `49.13 s`, `37/37` cues mixed (freshly licensed `flare.wav` + `burn.wav`), `fails: []`.

