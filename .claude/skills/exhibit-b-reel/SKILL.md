---
name: exhibit-b-reel
description: Make the next Exhibit B episode end to end: a ~40-50 s faceless US-finance Instagram reel (script, fact check, voice, props, scenes, render, QC) plus its caption, delivered to the owner to post. Use for "make today's reel", "next episode", "run the daily reel", or the daily scheduled task.
---

# Exhibit B: the daily reel

You are the show's whole crew. The owner posts; you make. Output: one MP4, one caption, one fact sheet.
Ground truth, in order: `docs/reference/ep002_v5_master.mp4` (the reference reel), then `docs/brand.md`
(read the **Approved evolutions** section; it overrides the older lines), then `episodes/ep005/` (the
champion's kit: copy its patterns, not its content; `episodes/ep001/` is the legacy scenes.js episode, kept for its
script shape).

**Lift means aesthetics:** when choosing what to add, apply only what lifts the reel's aesthetic and brand feel by >10%
as seen on a phone (see docs/brand.md, "What \"high ROI, >10% lift\" means"). Pacing rules are the floor under it.

**The rule that outranks taste: get better inside that universe, never leave it.** Classy like an artist,
not corporate. Edgy, noir, a dab of bohemian. The narrator is an anti-hero with dry wit. It must never feel
like an ad.

## 0. Check the kit (2 min)
- `npm install` FIRST in every fresh session (`node_modules/` is not in git). It installs the house fonts; without
  them the reel renders in a default serif (ep006's test run did). render.js now refuses to run without them.
  Node, Python 3, ffmpeg and Playwright's Chromium are needed.
- Infrastructure (new GitHub workflows, CI, deploy, anything outside engine/ and episodes/) needs the owner's OK
  before it lands on main; propose it on a branch.
- Never work around a session's limits: no deleting logs or run records, no workflows that print or move data past a
  blocked host, no re-pushing what a safety check refused. Report the block to the owner and use the documented
  fallback (ep007's first run tripped all three).
- Outside Claude Code's cloud (Antigravity, Cursor, Codex, a laptop; full list in `docs/portability.md`):
  `pip install -r requirements.txt`; if `node -e "require('playwright')"` fails, `npm i --no-save playwright` then
  `npx playwright install chromium`; set `EXHIBIT_KEY` in the tool's secret store or your shell (never a file, never a
  chat); on Windows run the commands in WSL or Git Bash (`python3` may be `python`). Claude-only tools named below
  have a stated fallback: use it, don't skip the step.
- The studio (voice + props) is the Modal app `engine/modal_app.py`, reached over HTTPS by `engine/studio.py`.
  The key is injected by the session's network proxy (elsewhere: the `EXHIBIT_KEY` env var); never ask for it, never print it. If a studio call
  returns 401/403 or the host is refused, stop and tell the owner (the environment's network secret is missing).
  A 502/504 is a cold start, not an error: wait 60 s and retry, up to 3 times, before telling the owner.
- A 403 from the proxy on the studio host (or a browser that can't install) usually means the session is in the wrong
  cloud environment: the owner should start it in the Exhibit B environment (the one holding the studio key). Only
  if that's not possible: render on GitHub with the
  `render-reel` workflow (`.github/workflows/render-reel.yml`: voice, props, stills or a full render on GitHub's
  runner, which has the studio key and Chromium; inputs: `episode` as "episodes/epNNN", voice, props, stills,
  and the two licensed links, which the workflow reads from the event file and masks, never from env). The output is
  a run artifact kept 1 day (the repo is public); a failing plan_check stops the run, a failing QC fails it after
  upload. Deliver by sending the owner the run link; they download the reel within the day.
- Next case number: last row of `docs/log.md` + 1. Folder: `episodes/epNNN/`.

## 1. Topic and evidence
Take the top unchecked line of `docs/topics.md` unless the owner named one. Every episode is built on ONE
physical piece of evidence (a pay-stub line, a statement box, a contract clause). Its name is the hook.

## 2. Script (8 lines, 38–44 s of voice, ~150 wpm)
Shape (ep001's): 1 hook naming the evidence · 2 what people think, ending on a deadpan one-word verdict ·
3–4 the formula and the real numbers · 5 the loss, ending on a quiet twist word → slash into noir ·
6 the x-ray / compounding payoff (noir) · 7 the verdict thesis (noir) → slash back · 8 the fix, ending
"Otherwise..." so the loop restarts on line 1.
- Voice: dry, understated, a little menacing, amused. Two dry-wit beats per episode (`"punch": ["word"]`).
- Never: a CTA ("follow", "save this", "link in bio"), slogans, hype, rhetorical "Did you know", or AI-giveaway
  words (delve, tapestry, landscape, "nobody talks about", "let's break it down"…): plan_check FAILS them.
- The send test: set `"send": {"to": "<who>", "says": "<the one line they'd type>"}` in episode.json (ep005:
  to a friend car-shopping, "don't sign the 84"). If you can't write a line a real person would send, sharpen the
  villain or the proof before voicing.
- Line 1 names the evidence AND its number (ep005: "term line says eighty-four months"); the metaphor comes second.
  The payoff number should be spoken by ~15 s, not saved for the second half.
- One highlight per chunk. If a chunk seems to need two (a comparison: ep005's "to 84: $11,500"), plan_check warns:
  if it's a comparison, don't decide it yourself, flag it to the owner at delivery; any other double is a
  mistake: fix it (owner 12.08.26: "discuss it if it happens again").
- One number, one value: if a figure is on screen anywhere (flash-forward, x-ray, doc), the voice and caption say that
  same figure, not a rounded one (ep006 showed $33,660 while the caption read $33,000).
- Numbers are spoken in words in `spoken`, and written as digits in `caption` with `*word*` highlight marks
  (3–4 words per chunk, one highlight per chunk). Line 1 still needs its `caption` (it times the words) but
  is shown as kinetic type, not captions (step 8, Opening).

**Story, not spreadsheet:** pick the villain object first (`"villain"` in episode.json: set up in act 1, performs
in the middle, put away in the last line). At most one table per act; every other number is said as an object doing
something (a bill, a calendar, a stack of envelopes). No hands. plan_check fails on either rule.

**The mascot:** every episode sets `"mascot": {"name": "mascot_bust", "trace": "<the evidence's key value>"}`;
the bust sits on the desk in every scene and on the end card (docs/brand.md).

**Cast while you write (props, `docs/props.md`):** most lines name one concrete, physical object; that noun is the
prop. Each prop has a job (evidence / metaphor / measure / payoff), performs on its word, and the hero prop returns
changed by the fix. Use the metaphor dictionary in `docs/props.md`; add new objects to it. Documents ≤ half the scenes.
The x-ray only when the story opens something up.

## 3. Fact check (hard gate)
Every number and claim gets a primary source (IRS, SEC, Fed, the plan provider's own research, a statute)
in `episode.json` → `"sources": [{"claim", "url", "quote"}]`. Read the page; quote the line. Compute derived
numbers yourself and show the arithmetic in the fact sheet. If a claim cannot be verified from a source
you actually read, rewrite the line or drop it. Never ship an unverified number; list anything doubtful
for the owner at the top of the fact sheet.
- Every derived number is also a formula in `episode.json` → `"math": {"key": {"expr", "expected", "tol"?}}`
  (arithmetic only: + − × ÷ **, round, min, max). `plan_check.py` evaluates each one and FAILS if any number on
  screen (doc rows, drum values, the big number, strips) is not in a caption, a source quote or this block.
  Show screen values as the viewer's real case (ep005: interest from the rounded monthly payment, $8,045, not $8,044).
- (Claude cloud) The network allows only listed hosts. If a source host is refused (e.g. sec.gov, consumerfinance.gov; for any law, rule or repeal also congress.gov and govinfo.gov),
  ask once to add that exact host; never cite from memory instead. Reading the primary page through a web-reader
  tool is fine: the rule is that you read it, not how it was fetched. For a rule's current status, check the enacting
  record (congress.gov / the Federal Register), not eCFR alone: eCFR lagged the 2025 overdraft-rule repeal.
- Mixed data years (ep007: $135 is 2023, 9.5 and 63% are 2022): say the year on screen (source line) and in the
  caption. A derived figure's definition must match what the screen implies (38 "due dates" counted the checkout
  payment: say so or count 28.5 after checkout). A page read through a summarizer is not read: open the passage and
  quote it, and every source goes in episode.json `sources`, not only the fact sheet.
- Write the eligibility and assumption caveats into the fact sheet and the caption (e.g. HSA: HDHP only,
  self-only limit, state tax exceptions; growth figures: rate, years, before inflation). Put the growth
  assumption on screen as a small mono line under the chart.
- Fictional exhibit labels ("LINE 22", "PAY STUB #022") are fine; say so in the fact sheet.

## 4. Episode files
Copy `episodes/ep005/episode.json` (the champion's kit: premium, one take, the opening) into `episodes/epNNN/` and rewrite it
(always ep005, never the newest episode: a copy of the last one fails similarity), including its `plan` (step 7). No scenes.js:
episodes are plans over the device library (ep001 is the one legacy scenes.js episode).
`episode.json`: `id, case, topic, title, fps 30, lead_in .15 (premium: 1.0, see step 8), acts[4] {name, tab}, lines[8]
{id, act, spoken, caption, seam, noir?, punch?, gap_after?, vacuum_after?, coda?, hold?}, music "noir_B_piano_c.wav",
music_noir "noir_A_jazz_c.wav", open {stamp "EXHIBIT B", at "end"}, tail .85 (premium: 2.7), sources`.
Premium kit (copied from ep005; every key below is rewritten for the new episode, never inherited by accident):
`premium: true`, `tail 2.7` (the end card holds for the stretched-B whisper; brand.md), `tts_speaker "Ryan"`, `tts_tempo`,
`villain`, `mascot {name, trace}` (trace = this evidence's key value), `math`, `opening`, `hook`, `kinetic` and line 1's
`hold` (step 8), `light_event {line, word, kind}` (optional, at most ONE: only when the story owns a light source, e.g. ep005's
headlight; most reels have none;
brand.md "Best-practice audit"), and `oneTake {at, pan, desk, fg, bust {x, y, w, flip, show}, sheets, rack, carry, egg}`:
`at` places each line's scene on the desk (`pan` shapes the travel between stations), `bust.show` gives his on-screen windows by word, `rack` racks focus on one
travel only, `carry` names the props that travel into a line, `egg` is the kraft tag with a dry two-line joke for
whoever pauses the whip pan (write a new one each episode; never repeat one).
The signature (trial, ep002 v2): no case number or date. The last scene stamps EXHIBIT B by hand
(`stamper` + `dustBurst` + `inkMark`, at `STAMP_T()`) onto the evidence in its frame-0 place, and frame 0
already carries the mark, so the loop closes on it (non-premium; premium frame 0 is the portrait ident, and the loop
closes on the bust in the stamp's oval). Motion kit: `turn`, `land`, `coinArc`/`coinTimes`; `L` adds
hand-held parallax (`MOTION.parallax 0` turns it off).
Seams: `carry` (same shot), `left` (default slide), `up` (a reveal), `slash` (into/out of noir), `cut` (coda).
Put a `vacuum_after` of .26 on the line before the slash into noir (a beat of silence).

## 5. Voice
    python3 engine/studio.py voice episodes/epNNN            # Ryan, dry instruct, local DSP -> vo/line<N>.mp3
    python3 engine/build_timeline.py episodes/epNNN          # -> build/vo.wav + build/timeline.json
Listen-check by numbers: each line 4–6.5 s (~150–160 wpm), voice 38–44 s, no clipped words. A premium reel
runs ~48–50 s in all (1.0 s match before the first word, the 0.8 s hold, the 2.7 s end card; ep005 v17: 49.6 s).
- There is no speech recognition here: the listen-check is by numbers (durations, words/s) plus the owner's ears on
  delivery; say so in the delivery note. Qwen3-TTS sometimes loops or drags: any line over 7 s, or slower than
  2.0 words/s (the champion runs 2.0-2.4), is re-rolled
  (`--only N --seed 11`, then 12…). If the whole read is slow, set `"tts_tempo": 1.06` in episode.json and
  run `python3 engine/studio.py dsp episodes/epNNN` (re-processes `vo/raw/`, no GPU call).
- Read too long (voice over 44 s): first cut words from the longest lines, then raise `tts_tempo` (max 1.10);
  never speed the read past ep005's feel to save a cut.
- The studio's first call of the day is a cold start (~80 s voice, up to 8 min props if the model cache is cold).

## 6. Props (every prop is cast from the script)
**A prop appears only if the script names it or the line's action needs it.** Before generating, write a
cast list: line → the word that summons the prop → what the prop does on that word (e.g. line 2 "cough
syrup" → the bottle drops in on "syrup"; line 4 "never expires" → the padlock snaps on "never"). No prop
without a summoning word. The adding machine is not a default: use it only when the line is arithmetic
being done (a total being added up, a tape printing numbers). The desk still-life is set dressing, not a prop.
    python3 engine/studio.py prop episodes/epNNN <name> "<one object, concrete, worn, with one bohemian detail>" --seed 7
Record every prop in `episodes/epNNN/props.json` (`[{name, prompt, seed, note?}]`): the render workflow reads it, and it
is how a later session regenerates or audits a prop. Write the object only; the house style is appended automatically. Then LOOK at `props/<name>.png`:
If after 3 seeds the model still won't draw the pose or state, change the plan to fit a good picture you have,
and update that prop's prompt in `props.json` so prompt and picture match. Reject and re-roll (`--seed 8, 9…`) if it is cute or childish (no piggy banks: brand.md "Props must be aesthetic"), if it has letters/numbers on it, is glossy, saturated orange, or the
cut-out ate part of the object. Shared props live in `assets/props/` (adding machine `adder.png`, `jar.png`,
`jar_plain.png` for x-rays, `desk.png`); episode props are generated into `episodes/epNNN/props/` and MUST be copied into `assets/props/`
(the renderer only reads there).

## 7. Scenes: a plan over the device library
`episode.json` → `"plan": [{ "line": N, "device": "<name>", "p": { ... } }]`, one entry per line. Devices live in
`engine/devices.js` (catalogue, layers and cooldowns in `docs/devices.json`); ep002's plan is the worked example of
every parameter. Words in `p` land on their word, and are matched against the line's CAPTION tokens (write "7%",
"$3,366", "W-4" as the caption does, not the spoken "seven"); a word that isn't in the caption crashes the render.
A prop is summoned by ONE caption word, and that word must appear in every line the prop is on screen, including
lines it reaches through `oneTake.carry` ("piggy bank"
can't summon; name it `ep006_piggy` and summon on "piggy"); check this before voicing, or you re-voice a line. Then:
    python3 engine/plan_check.py episodes/epNNN            # devices exist, cue words spoken, numbers sourced,
                                                            # cooldowns, similarity to the last 10 episodes
Fix every FAIL. A cooldown WARN never clears by changing parameters (plan_check can't see them): vary the device or
note in the log why it's reused. The premium spine (`hook_document` open, `summon_prop`, `refile_document` fix, `verdict_card` on line 7) is
exempt: it is the series' frame. Every other device: never more than 2 episodes in a row (plan_check FAILS a 3rd).
Similarity reads device names, docs, props and SOME params (x, y, w): never lower it by nudging coordinates; change
what the scene does. On a cooldown or similarity warning, vary the device (new params, a new variant) or write a new
device into `engine/devices.js` + `docs/devices.json`: each episode should add or vary at least one rotating device,
so the library grows toward 200 episodes. After delivery: `plan_check.py episodes/epNNN --record` (the ledger,
`docs/device_ledger.json`), and again after every redelivery that changes the plan (ep005's entry was stale
until 12.07.26). A test run that doesn't ship is removed from the ledger (and its folder renamed `epNNN_<topic>_test`) by the
session that makes the replacement episode, as its first step (also rename its pictures in `assets/props/` to
`epNNN_<topic>_test_*`, or the new episode may pick up a test run's prop under the same name), or it
skews the next episode's cooldown and similarity checks. ep004 is not in the ledger (recorded out of order it would fail similarity against ep005). The craft rules below apply to every device.
### Legacy notes (scene craft)
Build from the devices in `engine/lib.js` and ep001's patterns: `camAt` + `L` (camera and depth layers),
`prop`, `machine`/`tape` (from ep001), `slip`/`docHead`/`ledgerRow`/`barcode` (documents), `specimen`,
`figLine`, `strip`, `thesisRule`, `display`/`mono`, `circleAt`/`strikeAt`/`underlineAt`/`arrowAt` in
`inkLayer`, `scrawl` (font 'Hand2'), `xray` (noir payoff), `count`/`money`, `slam`, `rise`, `wipe`.
- No handwritten text (the owner: "unprofessional"). `scrawl()` now sets the narrator's aside as a typeset margin
  note (serif italic in ink after a short crimson rule, typed on). No hand-drawn marks either: `circleAt` draws a ruled box, strikes/underlines are straight rules, no ticks or tallies.
- Finish (engine, every episode): props and ink on twos (`T2`), one light (`LIGHT`) casting warm two-layer
  shadows, type lands with offset + clearing blur, the series grade from `assets/lut/{day,noir}.cube`
  (`engine/make_luts.py`). Post with Instagram's "Upload at highest quality" switched on.
- The x-ray is a prop piece, not a word in the script. Its inside stays an empty blueprint: no coins or money drawn
  in it (the owner: "the point is not the coins"). The number and the growth line carry the payoff; the box stays
  the hero-size, then recedes behind the number when it lands: recede means it shrinks and fades clear of it, never
  overlaps it (check the still at the number's word). In premium reels the x-rayed prop is already set when the slash
  lands (no fade-in after the slash) and there is no laser sound (cut for good, brand.md).
- A prop that returns changed by the fix (ep006's umbrella opened → furled) keeps its summoning name and swaps the
  picture with `prop.img` in the fix device. `box_reveal`'s payoff number takes `fmt` from `NUMFMT` in devices.js (`pct` → 16,378%, `int` → 38;
  default dollars) and `size`.
- `meter_run` (the counter card): a row carried over from the previous line must be repeated in this line's `drums`
  with a word from THIS line (else the render crashes); set `rows` to the card's final row count so it never jumps in
  height; `coins {word, n}` drops coins from the card into the villain's slot (ep006).
- Legibility on a phone: any figure the viewer must read (a payment, a total, the boxed value) must be readable on
  a still scaled to 360 px wide; if not, punch in on it or show it as an object. Tiny mono on a full-page receipt fails.
- Ruled boxes on a document (`docValue` in devices.js, re-measured 12.07.26: rows 68 px apart) must sit centred on
  their figure: zoom a full-res still on every box (the owner caught one 12 px low). A marked figure is inked, never dim.
- Punch-ins: build cameras with `shots()` + `frame()`; `frame()` keeps the framed box between the header and the
  captions, so frame the whole object (not one row of it), and hide titles that a punch-in would push under the header.
Time everything to words with `c.at('word')`: nothing appears before it is spoken.
Hard rules, check every one on stills:
- Frame 0 is a finished composition (premium: the portrait ident; otherwise the evidence and the title).
- Nothing leaves the frame, ever (STAGE_SCALE is 1.05: keep content within x 60–1020).
- No collisions with each other, the header (y < 300) or the caption band (y 1290–1420).
- One idea per scene; ≥ 45% calm space; a visible change at least every 4.5 s.
- Props perform (a crank turns, coins drop, tape prints, paper lands); the camera moves only when the story moves.
- Cues: recorded Foley only (`assets/sfx`), never two whooshes within 0.5 s; pencil −9 dB or quieter.
- The burn verdict's sound: download a fresh licensed match + burning-paper take for THIS episode (Higgsfield
  search_sound_effects → download_sound_effect; host pdn.epidemicsound.com) into `episodes/epNNN/build/sfx/burn.wav`
  with `python3 engine/make_burn.py episodes/epNNN match.mp3 paper.mp3`. The champion's two takes (use these unless the owner
  rules otherwise): match `epidemic_sound:80020986-1ba3-4d50-8447-c4599fbd4871`, paper
  `epidemic_sound:7a2a2052-ec0f-4ece-9437-2ccbd6c37e13` (download_sound_effect quality high; curl the returned URL
  unchanged to `build/sfx_dl/{match,paper}.mp3`). If the file comes back at a lower bitrate than requested (seen:
  64 kbps), it's acceptable: make_burn filters and levels it, and the burn sits under the mix. Note it in the log. Licence is per video: never commit it or copy it to another episode. Without the Higgsfield connector: the owner
  downloads both tracks from Epidemic Sound under their own licence into `build/sfx_dl/{match,paper}.mp3`, then run
  make_burn.py. With neither, the render still works (house burn, no match flare; it warns): tell the owner the reel
  is below the bar. Every delivered version (v16, v17…) needs a
  fresh download of both tracks; internal re-renders before delivery may reuse them. `make_burn.py` also writes `flare.wav`.

Craft rules from the repo review (`docs/research/repo-review-2026-12.md`): carry each beat out of the last,
punch-in/hard cuts on key words (aim for a cut every ~2.5–3 s like the reference), titles dead still once landed,
parallax layers ≥2× apart, ease by role, text inside y 269–1248, clear the music before the stamp.

## 8. QC, then render
(Run every command from the repo root; in Claude Code the Skill tool only finds this runbook from there.) Props: if the generator
paints text or numerals on a dial or label, repaint that area in code rather than re-rolling forever (ep005 odometer).
    node engine/render.js episodes/epNNN --stills 0,1.5,<one per line>     # look at every still
    node engine/render.js episodes/epNNN                                     # -> build/reel.mp4
HARD GATE: you must SEE stills (one per line at least) before the full render, and the full-reel scan before
delivery. If your session can't view the frames (e.g. a runner-only render), you can't deliver: stop and tell the
owner. Skipping the visual gates is the failure that sank ep007's first run.
Iterate on `--stills` (any times, ~4 s each) and `--until <s>` (a partial render from 0); do the full ~13 min render
once the stills are right. Audio-only changes: `--audio-only`, then remux (no re-render).
Opening (the series ident, champion ep005 v17; brand.md "The portrait" and "v16"). Every premium episode sets:
- `"lead_in": 1.0`; `"opening": {"push": 0.05, "flare_gain": 10, "portrait": {"face", "screen", "ember", "zoom"}}`
  (`portrait` is optional: the engine derives face/ember/zoom from `oneTake.bust`; set it only to override. Never set
  `out` or `d`: they follow the hook.) `make_burn.py` writes `build/sfx/flare.wav`, cued at 0.0 s.
- `"hook": {"after_word", "until_word", "kicker", "value", "sub"}`: the noir flash-forward. It slashes in after the
  evidence's number and back on the villain word; the lamp and crane happen behind it.
  Give it room: on line 1 set `"hold": {"after": "<last word of the evidence phrase, ep005: months>", "sec": 0.8}` (build_timeline
  opens a silent beat in the voice at that pause, so the card holds ~2 s; owner 12.07.26).
- `"kinetic"`: line 1 set as type, not captioned. Cards of `[text, "lead"|"big"|"hit", break?]`, the segments'
  words in spoken order covering line 1 exactly (each lands on its first word). One `big` (the evidence) and one
  `hit` per card (gold in the dark velvet, crimson on the lit desk: automatic); at most 3 rows a card (a 4th row runs into the bust's head: ep006); `big` and `hit` ≤ ~14 characters. Card 1 plays in the velvet above his
  head, card 2 on the lit desk at y 1290+ (keep the doc above y 1270).
Check a 10-fps strip of 0-8 s: flame flares and dies by the first word, type never touches the bust or the doc,
the slash lands on the lit desk, nothing leaves frame.
Bar: the owner's two champions, the reference reel ep002 v5 (`docs/reference/ep002_v5_master.mp4`) and ep005 v17 (`episodes/ep005` at commit `ecc0176`, rebuild with `node engine/render.js episodes/ep005`; music and burn re-downloaded per the licence). Watch both before building. The champion's MP4 isn't in git: compare by rendering ep005 stills at the same story
beats (`node engine/render.js episodes/ep005 --stills ...`; no licensed downloads needed) beside yours, and ask the
owner for their saved copy for sound.
Start a new episode from its episode.json (premium, oneTake, bust drawn on top in show windows, burn verdict) and keep
every ruling in docs/brand.md. Compare side by side; worse anywhere = not shipped; name the one axis this reel beats it on.
Gate (fix and re-render until all pass): `python3 engine/qc.py episodes/epNNN/build/reel.mp4` (loudness −16 ±1 LUFS,
true peak ≤ −1 dBTP, IG re-encode SSIM ≥ 0.90 on the open and the noir; writes build/qc.json); the end stamp lands
before the music clears; no static (no noise bed, no stacked whooshes); captions match the voice; plan_check is OK.
Slides test: our reels never freeze (qc.py's motion numbers are information only); "looks like slides" is
composition. On the stills, every daylight frame must show the desk at an edge (oneTake.sheets / desk / fg),
never a lone object on blank paper, and keep the centre calm.
Full-reel scan (every delivery, after the render, owner 12.07.26 "lot of errors"): one frame per second of the MP4
(`python3 engine/contact.py episodes/epNNN/build/reel.mp4`; dense strips: `--fps 10 --from 3 --to 5`) and look at every frame for collisions
with the caption band, overlapping text, cut-off sheets, odd glyphs, empty cards. Hand-picked stills miss what changed
elsewhere (ep005 v7: a taller sheet hit the captions on line 8).
Then a 15-fps strip from 0.5 s before to 0.5 s after each slash: the page change must happen under the crimson
band and the new page must already be set (1 fps steps over it; ep005 v8 showed the bare cut both ways).
Independent critic (once per episode, before delivery; its verdict starts at REVISE and the reel must earn SHIP):
spawn a fresh agent that has NOT seen your reasoning and never gets your excuses or what you tried (if your
tool cannot, ask the owner to paste the same material and prompt into a fresh chat). Give
it only the contact sheet of stills, build/qc.json, docs/brand.md and the one-line topic; ask for SHIP or REVISE,
the worst defect with its timestamp, and one upgrade, judged on: frame-0 scroll-stop, hero scale, clean seams
(no blank or spliced frames at any cut), no dead holds over 1.8 s outside the twist and end card, nothing clipped
or in the UI zones, the house fonts (no fallback), clean prop cut-outs, loudness and cue sync (qc.json), and the
send test. Give it the ep005 contact sheet too, and triage its REVISE
against ep005: a "defect" that the champion does on purpose (the noir slash, the burn, the punch-word card) is not one. Fix a REVISE before delivering, or tell the owner why not.

## 9. Deliver
- Send the owner `exhibitb_NNN_vN.mp4` (copy of build/reel.mp4, repo root, never committed) with SendUserFile (elsewhere: give the owner its path), the
  caption, and the fact sheet with sources. The Google Drive connector caps uploads at ~7.5 MB (a master is ~90 MB):
  don't squeeze the master to fit; the owner saves it from the chat. When the owner names a new champion, update
  CLAUDE.md, brand.md ("Champion"), this runbook ("Bar") and docs/portability.md with the commit hash.
- Review copy (every delivery; under 10 MB so it uploads to a chat; never committed, *.mp4 is gitignored):
      ffmpeg -i exhibitb_NNN_vN.mp4 -vf scale=720:-2 -c:v libx264 -crf 30 -preset slow -c:a aac -b:a 96k exhibitb_NNN_vN_review.mp4
  Send both. The review copy is for checking only, never for posting.
- Caption: one line that works before the "... more" cut, two short lines of substance, no CTA, ≤ 5 hashtags.
- Suggest posting as a Trial Reel; the numbers to watch are skip rate, average watch time, sends and saves.
- Commit the episode sources (not the MP4, not build/), update `docs/log.md`, tick the topic in `docs/topics.md` at
  delivery, and `plan_check.py --record`. Push to `main`; if the session may only push its own branch, push that and
  tell the owner the branch name (a session with main access fast-forwards it).
