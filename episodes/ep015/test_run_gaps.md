# ep015 test run (13.12.26, Claude cloud, supervised, run as a subagent): runbook gaps

Each gap: what happened · what it cost · the runbook line that would have prevented it.
One full render (0 avoidable), 3 `--redo` passes (gap 13), 1 `--audio-only` + remux (gap 2). Wall time ~1 h 05 min
(15:24–16:29 UTC, 4-vCPU container). Critic passes 1 and 2 were self-reviews (gap 1), not independent.

1. **No independent critic was possible.** This session ran as a subagent: no Agent tool, no way to open a fresh
   chat. I tried the one route I could see (push the critic's sheets to a temporary branch so a fresh cloud session
   could read them); the permission system refused the extra branch, correctly. Both critic passes were therefore
   done by me against `docs/critic_prompt.md`, which is exactly the "builder grading their own work" the critic
   exists to avoid. Ship checklist item 8 is not truly ticked.
   Cost: the critic's independence (no render or time lost; a real defect may have shipped).
   Line (§8, critic): "No agent tool and no fresh chat (e.g. a subagent run): stop at the pre-render gate and hand
   the sheets to the caller or the owner for `docs/critic_prompt.md`; never self-critique and call it a pass."
2. **The burn takes came after the full render started.** §7 (Sound) says to download the match and paper takes
   and run make_burn.py, but §8's pre-render gate (items 0–3) and the ship checklist don't list it, so I started
   the one full render without `build/sfx/flare.wav` and `burn.wav`; the mix logged "no sound file for cue(s)
   flare: skipped".
   Cost: an `--audio-only` pass and a remux (~1–2 min), and a risk of shipping the house burn.
   Line (§8, "Before it, all of:"): "4. `build/sfx/burn.wav` and `flare.wav` exist (§7 burn: download + make_burn.py)."
3. **Two primary-source hosts for a core topic were not allowlisted.** Freddie Mac (PMMS, the mortgage rate) and the
   Census Bureau (new-home prices) were refused by the proxy; one approval prompt added both.
   Cost: one environment change approved by the owner, ~2 min.
   Line (§3): "Mortgage and housing topics: www.freddiemac.com (PMMS) and www.census.gov (New Residential Sales); ask
   for both in one prompt before writing." (Both are now on the environment.)
4. **The 110-word budget still read long.** The first take ran 55.6 s (line 3 stalled at 9.25 s); after cutting to
   ~104 words the voice was 46.9 s, still over 44. Lines with three spelled-out numbers ("eighteen eighty-six",
   "two forty-five", "three hundred eighty-six thousand") run ~2.2 words/s, not 2.5. A 5-s line re-rolled to 8.0 s
   on seed 11 and 5.15 s on seed 12.
   Cost: 4 re-voice rounds (~6 min) and three script cuts.
   Line (§2 budget): "With 6+ spoken numbers in the script, budget ≤ ~100 words; Ryan reads numbers at ~2.2 words/s.
   A line over 7 s: try seeds 11 and 12 before cutting words (seed-to-seed spread is ±1.5 s)."
5. **"One number, one value" vs the champion.** The rule says a figure on screen is the same figure in voice and
   caption, never rounded; ep005 speaks "$14,000" over a $14,112 counter. With $385,564 and $454,206 too long to
   speak, I had to choose. I used `≈` counters equal to the caption ($386,000, $454,000; box_reveal's `approx`, plus
   a new `count.approx` in scale_tags) and kept exact figures on the documents.
   Cost: ~5 min, and the owner should confirm the choice.
   Line (§2): "A figure too long to speak: say it rounded; any counter showing it shows the same rounded figure with
   ≈ (`number.approx`); documents keep the exact figure. ep005's $14,000/$14,112 predates this rule."
6. **ep005's build folder holds ~170 old stills.** The critic prompt says `contact.py episodes/ep005/build/still_*.png`;
   that sheeted every leftover still, not the 10 beats.
   Cost: one wrong sheet (~1 min).
   Line (critic_prompt "Attach"): "First `rm -f episodes/ep005/build/still_*.png`, then `--stills beats`."
7. **A tall device frame shrinks the hero.** My scale + two tags + counter spanned ~960 px; `frame()` caps zoom by
   height (857/h), so the hero rendered small with the lower 40% empty. ep005's meter_run frame is ~620 px tall.
   Cost: two stills rounds (~3 min).
   Line (§7 craft): "Keep a scene's framed content ≤ ~750 px tall (frame() fits by height first); taller and the
   hero shrinks."
8. **`seam` belongs to the cut AFTER the line.** I copied ep005's per-line seams; line 2's `sheet` then sat on my
   new whip pan (L2→L3, where ep005's is L3→L4).
   Cost: one timeline rebuild (~1 min).
   Line (§4 seams): "A line's `seam` is the cut after it; where `oneTake.at` changes station between N and N+1,
   line N's seam is `left`." (Also: ep005's first `oneTake.desk` entry is tied to line 3 at station 0; move or drop
   it when the pan moves.)
9. **box_reveal's hot row after the number reverses the camera.** The camera keys are [start, hot word, number
   word]; a hot row on a later word than `number.word` makes them run backwards (a slow push, then a snap). I
   caught it reading the code, not on a still.
   Cost: ~5 min re-staging line 6.
   Line (§7 device notes): "box_reveal: the hot row's word comes at or before `number.word`." (plan_check could fail it.)
10. **A counter's sub line landed in the caption band.** `sub` sits at counterAt.y + size + 60; at y 930 + 150 the
    zoomed camera put "YEAR 21 OF 30" over the caption ("text over text" flag at 24 s).
    Cost: one stills round. Line (§7 craft): "Counter subs: keep counterAt.y + size + 100 ≤ 1100, or drop the sub
    when the caption says it."
11. **`--stills beats` overwrites build/audit.json.** Running the 2-s stills and then the beats keeps only the last
    run's audit. Cost: none (copied by hand). Line (§8 1b): "Run beats last, or copy build/audit.json between runs."
12. **One-number-per-beat gap inside long spoken numbers.** "four hundred fifty-four thousand" takes 2.4 s to say;
    with the counter rolling 0.7 s, line 6 holds ~2 s with no change. Cost: none (accepted, noted). Line (§2):
    "A number that takes > 1.8 s to say needs a second beat inside it (a row, a lamp) or a shorter spoken form."
13. **A whip pan right after a punch card, and a carry that silently failed in the render.** §7 already says never
    to put a carry after a line ending on a punch card; I wrote line 2 ending on "Fair." (punch) and moved the pan
    to L2→L3, and the scale vanished mid-pan (1-fps scan at 13 s: blank paper). Removing the punch fixed the stills,
    but the first `--redo` still showed no carry: an engine bug. `propPose()` (page.html) skipped any prop whose
    fresh `<img>` reported zero height while decoding, so in the frame workers the carry was never measured and
    never drawn (the stills path happened to measure it). Fixed in `engine/page.html` (size from width when the
    height is 0); carry now verified on a 15-fps strip of the real render.
    Cost: 3 `--redo` passes (~7, ~6, ~5 min) and ~15 min of debugging. Not a full render.
    Lines: (§7, plan_check) "FAIL: a `punch` on the last word of line N when `oneTake.at` changes station between N
    and N+1 (the carry reads a bust-only frame)." (§8 scans) "Strip every oneTake travel at 15 fps from the RENDER,
    not from stills: stills and frames can differ."
14. **Blank kraft tags.** My new device first dropped both tags in empty at the line's start (~1.5 s of blank cards
    at 14 s), visible only on the 1-fps scan. Fixed in the same redo (tags now drop in with their figure).
    Cost: part of redo 1. Line (§7 new devices): "A tag, card or label never appears empty: it enters with its
    first figure."
15. **`--audio-only` has no remux line.** §8 says "then remux" without the command. I used
    `ffmpeg -i build/reel.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest`. Cost: ~1
    min. Line (§8): give that command. (A later `--redo` also re-mixes the audio.)
16. **`--redo` is minutes, but more than expected.** 383 frames took 7 min; 67 frames took 5.6 min (re-grade and
    re-encode of the whole reel plus page warm-up dominate). Cost: information only. Line (§8): "--redo costs ~5 min
    minimum (whole-reel re-encode), plus ~1 s a frame."

Left for the owner (self-review notes, not changed):
- Mid-pan at ~13.2–13.7 s a faint floor-shadow streak slides with the desk (the hidden prop's AO pool stays when the
  carry hides its image); engine behaviour, ep005 likely shares it.
- Lines 3–5 hold one composition (the scale and its two tags) for ~16 s; beats land every ≤ 1.8 s, but the frame
  doesn't move. The tag labels ("TO INTEREST") are small on a phone; the figures read.
- The fix's mirrored scale (tipped your way) is small (296 px) and its meaning depends on noticing the flip.
