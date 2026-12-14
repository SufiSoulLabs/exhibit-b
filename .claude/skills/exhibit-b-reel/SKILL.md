---
name: exhibit-b-reel
description: Make the next Exhibit B episode end to end: a ~40-50 s faceless US-finance Instagram reel (script, fact check, voice, props, scenes, render, QC) plus its caption, delivered to the owner to post. Use for "make today's reel", "next episode", "run the daily reel", or the daily scheduled task.
---

# Exhibit B: the daily reel

You are the show's whole crew. The owner posts; you make. Output: one MP4, one caption, one fact sheet.
Ground truth, in order: `docs/reference/ep002_v5_master.mp4` (the reference reel), `docs/brand.md` (owner-approved),
`episodes/ep005/` (the champion's kit: copy its patterns, not its content). Why each rule exists: `docs/log.md` and
`docs/brand.md`. Look-up detail: `reference.md` beside this file (R0–R8); each step says when to read it. Every rule, indexed with
who enforces it: `docs/rules.yaml`.

**Get better inside that universe, never leave it.** Classy like an artist, not corporate. Edgy, noir, a dab of
bohemian. An anti-hero narrator with dry wit. Never an ad. **Lift means aesthetics:** add only what lifts the look and
brand feel by >10% on a phone (brand.md). Pacing rules are the floor under it. Every episode is premium (ep005's kit).
Run every command from the repo root. **plan_check enforces most rules below: run it after every edit and fix every FAIL.**

## 0. Kit (2 min)
- Fresh session: `npm install`, `pip install -r requirements.txt` (node_modules holds the house fonts and the renderer's
  capture library), then `python3 engine/doctor.py` (names every fix). Needs Node, Python 3, ffmpeg, Playwright's Chromium.
- Studio (voice + props): Modal app `engine/modal_app.py` via `engine/studio.py`. Its key is injected by the network
  proxy (elsewhere: `EXHIBIT_KEY`). Never ask for it, print it or commit it. Errors and other machines: R0.
- Never work around a session's limits (no deleting logs, no workflows past a blocked host, no re-pushing what a safety
  check refused): report the block, use the documented fallback. Infrastructure (workflows, CI, anything outside
  engine/, episodes/, docs/) needs the owner's OK: propose it on a branch.
- Case number: the highest case in `docs/log.md`'s table, `episodes/ep*/` and `docs/device_ledger.json`, + 1 (add the
  table row at delivery); folder `episodes/epNNN/`. Replacing a test run: R0 first.

## 1. Topic and evidence
Top unchecked line of `docs/topics.md` unless the owner named one. An earlier test run of the topic
(`episodes/*_test/`, `docs/log.md`): read its log row and the owner's notes first and act on them. Every episode is
built on ONE physical piece of evidence (a pay-stub line, a statement box, a contract clause). Its name is the hook.

## 2. Script (8 lines, 32–44 s of voice, ~150 wpm)
**Shape:** 1 hook naming the evidence · 2 what people think, ending on a deadpan one-word verdict · 3–4 the formula and
the real numbers · 5 the loss, ending on a quiet twist word → slash into noir · 6 the noir payoff · 7 the verdict thesis
(noir) → slash back · 8 the fix, ending "Otherwise..." so the loop restarts on line 1.
- **Few numbers, said simply (owner, 14.12.26: the scripts were too dense to follow by ear; plan_check FAILS these).**
  Viewers keep one number, not ten; the documents keep the rest, so the reel still looks forensic.
  1. **One headline number:** the one that hurts. Said clearly, a caption highlight, a crimson ruled box on screen.
     If the honest number is smaller, use the smaller one (F5).
  2. **At most 3 spoken numbers in the reel, rounded** ("about fourteen thousand"). Every other figure lives only on
     the document or a counter.
  3. **Do the math for the viewer:** say the result ("two extra years of payments"), never two numbers to compare.
  4. **Two ideas at most:** what they think is happening, and what is. Cut every other concept.
  5. **The loss within 3 s,** carried by the metaphor object.
  Declare them: `"figures": {"headline": "$14,000", "screen": ["$41,705", "7.17%"]}`. plan_check FAILS a listed
  figure never placed on screen, and a headline with no caption highlight or box; the layout audit flags a listed
  figure under 19 px. ≤ ~110 spoken words. A number taking > 1.8 s to say needs a shorter form. No colons in `spoken`.
- **Hook:** line 1 states the loss with the headline number and names the evidence (ep005 rewritten: "That 84-month
  car loan? Five years in, you still owe fourteen thousand."), ≤ 14 words; its tail fits the kinetic `hit`
  (≤ ~14 characters).
- **Gripping, never fear-mongering (owner, 14.12.26; Berger & Milkman on sharing, Loewenstein on curiosity):**
  1. **A betrayal:** frame the topic as a responsible choice that backfires ("you pay in full; the report still says
     40%"). Indignation in the viewer, delivered dry by the narrator. A topic with no betrayal is a weak topic.
  2. **One open question** in lines 1–2, answered at the slash into noir. Only one, and the answer must be honest.
  3. **The fix leaves them smart and in control,** never doomed: the last thing they feel is "now I know".
  Never fear-mongering: no "you're being robbed", no worst-case scaremongering, no outrage words. The facts are
  sourced and the voice stays cool; the viewer supplies the anger. Optional: one sourced line on who gains from the
  mistake (an incentive, never a conspiracy).
  4. **Insider, not coach:** the fix and the math are said by someone who plays the game, never a cheerful coach or a
     patient teacher. No encouragement ("you've got this"), no lesson voice ("every extra month means more interest").
     Yes: "Take the shortest term you can carry. The dealer won't mention it. Now you know why."
- Sketch three story shapes (a different villain or way in each) and drop the first: it's usually the cliché.
- Withhold the label (Roth, ESPP, APR) until the evidence and villain have hooked; name it when it pays off.
- Lines connect by BUT, SO or EXCEPT, never "and then".
- Voice: dry, understated, a little menacing, amused. Two dry-wit beats (`"punch": ["word"]`).
- Never a CTA, slogans, hype, "Did you know", AI-giveaway words (plan_check FAILS them).
- **Send test:** `"send": {"to": "<who>", "says": "<the line they'd type>"}`. No believable line → sharpen the villain
  or the proof before voicing.
- **Story, not spreadsheet:** pick the villain object first (`docs/props.md`: an object already given a meaning can't
  play a different one); `"villain"`: set up in act 1, performs in the middle, put away in the last line. Its fix state
  is a pose (rotate/flip in code) or an added object (twine, a seal), never a mechanical change (ep014). At most one
  table per act; every other number is an object doing something. No hands. No piggy banks, nothing cute.
- **Mascot:** `"mascot": {"name": "mascot_bust", "trace": "<the evidence's key value>"}`, on screen in his
  `oneTake.bust.show` windows (ep005: lines 1, 2, 6, 7) and on the end card.
- **Cast while you write** (`docs/props.md`): most lines name one concrete object, and that noun is the prop. Each prop
  has a job (evidence / metaphor / measure / payoff) and performs on its word; the hero returns changed by the fix.
  Documents ≤ half the scenes. The x-ray only when the story opens something up. A hero object in every line: a line
  without a prop of its own carries the villain in with `oneTake.carry` (ep010's extra render).
- **Summon words:** a prop is summoned by ONE caption word, present in every line the prop is on screen, carried lines
  included. Exception (owner, 13.12.26): the named villain rides into later lines unnamed; name it only where it
  performs. Two-word nouns can't summon ("piggy bank": name it `epNNN_piggy`, summon on "piggy"). Device words match
  CAPTION tokens ("7%", "$3,366"), not spoken words; a missing word crashes the render.
- **Captions:** numbers in words in `spoken`, digits in `caption`, `*word*` highlights, 3–4 words a chunk, one
  highlight a chunk (a comparison that seems to need two: plan_check warns; flag it to the owner, don't decide). Line 1
  still needs its `caption` (it times the words).
- **One number, one value** (owner, 13.12.26: rounding is fine): voice and caption may round a long figure ("$454,000"
  for $454,206); a counter shows the rounded figure (≈) or the exact one; documents keep the exact figure; the fact
  sheet gives both. Never a different number.

## 3. Fact check (hard gate)
Every number and claim gets a primary source (IRS, SEC, Fed, CFPB, the provider's own research, a statute) in
`"sources": [{"claim", "url", "quote"}]`. Open the page, quote the line; the quote states the claim itself ("shall be
forfeited", not a clause about the next step over). No source you read → rewrite or drop the line; anything doubtful
goes at the top of the fact sheet. Hosts, PDFs, filings, documents on screen: R3.
plan_check holds every number on screen, in the captions and in the voice to that: only a quote (or its URL), a
declared `examples` entry (an illustrative number, said to be one) or sourced `math` grounds it; captions and claims are
our own words and ground nothing (R3).
- Every derived number is a formula in `"math": {"key": {"expr", "expected", "tol"?}}`; plan_check FAILS an on-screen
  number not in a caption, a source quote or this block: anywhere in `plan[].p`, refilled document rows and
  timeline labels included. Show the viewer's real case (ep005: interest from the rounded
  payment, $8,045).
- Mixed data years: say the year on screen and in the caption. A derived figure's definition matches what the screen
  implies. Caveats (eligibility, assumptions, rate, years, before inflation) go in the fact sheet and caption; a growth
  assumption also as a small mono line on screen.
- **Number truth (F5):** every number the viewer sees or hears is what a source states, or a calculation whose inputs
  *and assumptions* a source states. An illustration is declared (`examples`) and labelled as one on screen. When two
  honest numbers differ, use the smaller. A caveat in the fact sheet does not fix a number the voice states as fact.
  Example (ep017): NAIC's $250 is a year-one rate that rises yearly, so $1,550 × 20 = $31,000 overstated the gap; the
  true headline was "$1,550 a year, at thirty-five".

## 4. Episode files
Copy `episodes/ep005/episode.json` (always ep005: a copy of the newest fails similarity) into `episodes/epNNN/` and
rewrite every key; nothing inherited by accident. No scenes.js: an episode is a plan over the device library. Keys: R4.
- Each line's `shot` is copied from ep005's matching line, then adjusted (without it text lands on the header tabs).
- Seams, each the cut AFTER its line: `carry` (same shot), `left` (default slide; also where `oneTake.at` changes
  station), `up` (reveal), `slash` (into/out of noir), `cut` (coda). `vacuum_after: .26` before the slash into noir.
- `opening`, `hook`, `kinetic`, line 1's `hold`: R7b.

## 5. Voice
    python3 engine/studio.py voice episodes/epNNN            # Ryan, dry instruct, local DSP -> vo/line<N>.mp3
    python3 engine/build_timeline.py episodes/epNNN          # -> build/vo.wav + build/timeline.json; prints cut times
- No speech recognition here: check by numbers, and say so at delivery. Each line 4–6.5 s and ≥ 2.0 words/s (the
  champion runs 2.0–2.4); voice 32–44 s; reel ~48–50 s (ep005 v17: 49.6 s). Over 7 s or dragging: re-roll seeds 11
  and 12 before cutting words (R5). Timings are the voice's own estimates.

## 6. Props
**A prop appears only if the script names it or the line's action needs it.** Write the cast list first: line → the
summoning word → what the prop does on it ("never expires" → the padlock snaps on "never"). The adding machine only
when arithmetic is being done; the desk still life is set dressing.
    python3 engine/studio.py prop episodes/epNNN <name> "<one object, concrete, worn, with one bohemian detail>" --seed 7
- Write the object only (the house style is appended). Record it in `props.json` and copy the picture into
  `assets/props/` (the renderer only reads there; plan_check fails a missing one). Mechanics: R6.
- Never ask the generator for anything a device draws (a tag, a label, a card): it paints its own, doubling it.
- Judge on a desk still. Re-roll (`--seed 8, 9…`) if cute or childish, lettered or numbered, glossy, saturated orange,
  or the cut-out ate part of it. One finish per episode (all gouache): re-roll the odd one out.

## 7. Plan (scenes over the device library)
`"plan": [{ "line": N, "device": "<name>", "p": { ... } }]`, one per line. Devices: `engine/devices.js` (catalogue,
layers, cooldowns: `docs/devices.json`); ep002's plan is the worked example of every parameter. Library detail: R7.
- **Before planning:** read the last two episodes in `docs/device_ledger.json`; a rotating device used in both is banned
  (plan_check FAILS a 3rd in a row). The spine is exempt: `hook_document` open, `summon_prop`, `refile_document` fix,
  `verdict_card` on line 7. Every episode: at least one new or varied rotating device, written into devices.js +
  devices.json (the library grows toward 200 episodes).
- A cooldown WARN never clears by nudging parameters: vary the device or log why it's reused. Similarity reads device
  names, docs, props and x, y, w: change what the scene does, never the coordinates.
- Re-run plan_check after build_timeline (voice checks need the timeline); after editing a caption, re-run
  build_timeline first.

**Craft (check every one on stills):**
- Frame 0 is the finished portrait ident. Nothing leaves the frame (content within x 60–1020). No collisions with each
  other, the header (y < 300) or the caption band (y 1290–1420); text inside y 269–1248. Nothing covers the bust.
- One idea per scene; ≥ 45% calm space; a scene's framed content ≤ ~750 px tall (`frame()` fits by height, so taller
  shrinks the hero). A visible change every ≤ 4.5 s; plan beats (marks, rows, counters, cuts) ≤ 1.8 s apart; a cut
  every ~2.5–3 s on key words. Titles dead still once landed; parallax layers ≥ 2× apart; ease by role. Nothing appears
  before its word, and nothing appears empty (a tag or card enters with its first figure).
- Choreography: cast each scene's movers before timing them: one lead (moves first, travels most, holds longest),
  support (shorter, smaller), decoration (fades only), everything else still. Two leads is a staging problem. One
  entrance per container (if the slip arrives, its rows are already on it). Sequence only when order means something;
  no metronome staggers.
- The villain performs its verb on its word (tips, rolls, cracks, prints), visibly on a phone (≥ ~12° or a clear
  change); a fixed lean reads as level (ep015). Props perform; the camera moves only when the story moves.
- Every daylight frame shows the desk at an edge (sheets / desk / fg), never a lone object on blank paper; keep the
  centre calm. The bohemian still life travels with the camera (no scattered copies) and stays off the noir statement.
- No handwriting, no hand-drawn marks: `scrawl()` is a typeset margin note, `circleAt` a ruled box, strikes and
  underlines straight rules. Ruled boxes (`docValue`) sit centred on their figure (zoom a full-res still on every box); a marked
  figure is inked, never dim. Labels and numbers stay on one line (a wrapped label shifts the box off its figure).
- Legibility: any figure the viewer must read is readable on a still scaled to 360 px wide; if not, punch in
  (`shots()` + `frame()`, framing the whole object) or make it an object.
- The x-ray: never on the villain (it keeps its gouache under the lamp in noir; no gold-line re-draws). Only a
  container the story opens, at hero size, an empty blueprint inside, already set when the slash lands, no laser sound;
  when the number lands the box shrinks and fades clear of it.
- Sound: recorded Foley only (`assets/sfx`); never two whooshes within 0.5 s; pencil −9 dB or quieter; music clears
  before the stamp; no static at any music start. Change one sound thing per round, named by timestamp. Burn takes and
  licensed music: R7c.
- Never a oneTake whip pan or carry right after a line ending on a punch card (plan_check FAILS it; the prop vanishes).

## 8. Render and QC
**Bar:** the reference reel and ep005 v17 (commit `ecc0176`). Render ep005 stills at the same beats beside yours
(`node engine/render.js episodes/ep005 --stills beats`). Worse anywhere = not shipped; name the one axis yours beats it on.
Commands, background running, redo and scans: R8. While the full render runs, write the fact sheet, caption and log.
- **HARD GATE: you must SEE the stills before the full render and the full-reel scan before delivery.** A session that
  can't view frames can't deliver: stop and tell the owner.
- **One full render, not three.** Before it, all of:
  0. A change to line 1's hold shifts every timestamp after it: redo the stills after it.
  1. Stills every 2 s (`--stills $(seq -s, 0 2 50)`) plus one on every prop's summon word.
  2. `--stills beats` last: clear every audit flag and SCALE line, or say in the delivery why the smaller hero is deliberate.
  3. `--until 8` and a 10-fps strip of it; look at every frame (ep009's opening bug was visible there and missed).
  4. Critic pass 1 on those stills; fix its REVISE.
  5. `build/sfx/burn.wav` and `flare.wav` exist (R7c); the mix skips missing cues silently. Outside Claude (no
     Higgsfield connector) flag them missing here so the owner supplies the licensed takes before the full render.
- **After the full render:** a fix that changes no timing (critic 2's REVISE, an owner note on a prop or layout) is a
  `--redo` of those lines, not a second full render; changed voice, holds or anything that moves time is a full render.
  After delivery, `rm -rf build/frames` (~0.45 GB).
- **Gate** (fix until all pass): `python3 engine/qc.py episodes/epNNN/build/reel.mp4` (−16 ±1 LUFS, true peak ≤ −1 dBTP,
  IG re-encode SSIM ≥ 0.90; writes build/qc.json); plan_check OK; captions match the voice; stamp before the music
  clears; no static. qc.py's motion numbers are information only.
- **Scans** (R8): the opening at 10 fps (the flame flares and dies by the first word, type never touches the bust or the
  doc, the slash lands on the lit desk); the full reel at 1 fps (caption-band collisions, overlapping text, cut-off
  sheets, odd glyphs, empty cards, broken images); every scene change and slash at 15 fps ±0.5 s (a blank or spliced
  frame, a prop shown twice, text over text; under each slash the new page already set); every oneTake travel at 15 fps
  from the RENDER, not stills (ep015).
- **Independent critic** (`docs/critic_prompt.md`: what to attach and the prompt): a fresh agent that hasn't seen your
  reasoning; pass 1 on the stills, pass 2 on the 1-fps sheet; it starts at REVISE and the reel must earn SHIP. No agent
  tool: paste the prompt into a fresh chat; a subagent with neither stops at the gate and hands the sheets to the caller
  or the owner. Never self-critique and call it a pass. An API rate limit: wait a minute, retry once. Its pass-2 score
  card goes to `docs/aesthetic_scores.jsonl`. Fix a REVISE before delivering or tell the owner why not; a pass-2 fix
  that restages a scene gets a look on stills of the changed lines. Never ship below ep005 to save a render, but count
  it: an avoidable render is a runbook gap.
- No studio or browser in this session: the GitHub fallback (R8).

## 9. Deliver
- `exhibitb_NNN_vN.mp4` (copy of build/reel.mp4, repo root, never committed) via SendUserFile (elsewhere: its path),
  plus the review page: `python3 engine/review_page.py episodes/epNNN` → `build/review/` (720 px, with a "Note at this
  moment" button, so notes arrive pinned to a time). In Claude, publish `build/review/` as a private artifact
  (publish_files: index.html and reel.mp4) and give the link; elsewhere send the folder. Don't squeeze the master for
  Google Drive's cap.
- Caption: one line that works before "... more" and names the topic in search words ("mortgage interest"), two short
  lines of substance, no CTA, ≤ 5 hashtags. Strip AI tells from it and the fact sheet (Claude: the ig-human skill;
  elsewhere blader/humanizer's 26 patterns): no em dashes, no "not just X, it's Y".
- Fact sheet: sources and arithmetic, doubts at the top, any highlight comparison flagged.
  A doubt that touches a number on screen or in the voice stops delivery: fix it, or the owner OKs it in writing (F5).
- Suggest a Trial Reel with Instagram's "Upload at highest quality" on; watch skip rate, average watch time, sends, saves.
- Commit the episode sources (not MP4s, not build/ except timeline.json); update `docs/log.md`; tick the topic in
  `docs/topics.md`; `python3 engine/plan_check.py episodes/epNNN --record` (again after a redelivery that changes the
  plan). Push to `main`, unless the session's own instructions name a branch: push that and tell the owner its name.
- **Owner notes:** when the owner describes a feeling ("the match doesn't get its due"), first measure how the
  reference reel or ep005 achieves it, say the mechanism, then change that; never add the effect literally. Judge each
  note and critic defect on evidence; look for one common cause behind several.
- A new champion named by the owner: update CLAUDE.md, brand.md ("The bar"), §8 Bar here and docs/portability.md.

## Ship checklist (all ticked, or not delivered)
1. Every number sourced and quoted, derived ones in `math`; `send` written; plan_check OK after build_timeline.
2. Props judged on stills: one finish, no painted shadows or text.
3. Stills seen for every line; egg hidden at its neighbouring stations; boxes centred; 360 px legibility.
4. Pre-render: 2-s stills, beats audit clear, `--until 8` strip, critic pass 1, burn takes present. One full render.
5. qc.py pass; opening strip, 1-fps scan, scene-change, slash and travel strips seen, all clean.
6. Critic SHIP (or REVISE answered to the owner), compared with ep005 at matching beats; score card logged.
7. Master + review page + caption + fact sheet sent; log, topics, ledger `--record`, pushed.
