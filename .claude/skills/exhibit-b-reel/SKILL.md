---
name: exhibit-b-reel
description: Make the next Exhibit B episode end to end: a ~40-50 s faceless US-finance Instagram reel (script, fact check, voice, props, scenes, render, QC) plus its caption, delivered to the owner to post. Use for "make today's reel", "next episode", "run the daily reel", or the daily scheduled task.
---

# Exhibit B: the daily reel

You are the show's whole crew. The owner posts; you make. Output: one MP4, one caption, one fact sheet.
Ground truth, in order: `docs/reference/ep002_v5_master.mp4` (the reference reel), then `docs/brand.md`
(one current version; owner-approved), then `episodes/ep005/` (the champion's kit: copy its patterns,
not its content). Why each rule exists is in `docs/log.md` and `docs/brand.md`; this file is only the steps.

**The rule that outranks taste: get better inside that universe, never leave it.** Classy like an artist, not
corporate. Edgy, noir, a dab of bohemian. The narrator is an anti-hero with dry wit. Never an ad.
**Lift means aesthetics:** add only what lifts the reel's look and brand feel by >10% on a phone (brand.md, "What
\"high ROI, >10% lift\" means"). Pacing rules are the floor under it.

Every episode is premium (ep005's kit). Run every command from the repo root.

## 0. Kit (2 min)
- `python3 engine/doctor.py` checks the whole kit and names every fix (any machine).
- `npm install` and `pip install -r requirements.txt` first in every fresh session (`node_modules/` isn't in git; it holds the house fonts, and render.js
  refuses to run without them). Needs Node, Python 3, ffmpeg, Playwright's Chromium.
- Studio (voice + props): the Modal app `engine/modal_app.py`, called by `engine/studio.py`. Its key is injected by
  the network proxy (elsewhere: the `EXHIBIT_KEY` env var). Never ask for it, print it or commit it.
  - 502/504 = cold start: wait 60 s, retry up to 3 times. First call of the day: ~80 s voice, up to 8 min props.
  - 401/403, or the host refused: stop and tell the owner. A proxy 403 usually means the wrong cloud environment:
    the owner restarts the session in the Exhibit B environment. Only if that's impossible: the GitHub fallback (§8).
- Outside Claude Code's cloud: follow `docs/portability.md` (installs, `EXHIBIT_KEY` in the tool's secret store, never
  a file or chat; a GitHub token with write access: a 403 on push is the token, not git; Antigravity: a Project with
  the repo attached), then doctor.py. Windows: WSL or Git Bash.
- Never work around a session's limits: no deleting logs or run records, no workflows that move data past a blocked
  host, no re-pushing what a safety check refused. Report the block and use the documented fallback.
- Infrastructure (workflows, CI, anything outside engine/, episodes/, docs/) needs the owner's OK: propose it on a branch.
- Case number: last row of `docs/log.md` + 1. Folder: `episodes/epNNN/`.
- **If the last episode is a test run being replaced** (first step, before anything else): rename its folder
  `episodes/epNNN_<topic>_test/`, rename its pictures in `assets/props/` to `epNNNt_*` (else your new `epNNN_*` props
  collide with them), remove it from `docs/device_ledger.json`, and mark it in `docs/log.md`.

## 1. Topic and evidence
Top unchecked line of `docs/topics.md` unless the owner named one. If the topic had an earlier test run
(`episodes/*_test/`, `docs/log.md`), read its log row and the owner's notes first and act on them. Every episode is built on ONE physical piece of
evidence (a pay-stub line, a statement box, a contract clause). Its name is the hook.

## 2. Script (8 lines, 38–44 s of voice, ~150 wpm)
Budget ≤ ~110 spoken words, counting every word a number is spoken as ("ninety-two point six one percent" = 6);
round decimals in `spoken` where the source allows (the caption keeps the exact figure). Over budget = lines past 7 s.
Six or more spoken numbers: ≤ ~100 words (Ryan reads numbers at ~2.2 words/s). A line over 7 s: try seeds 11 and 12
before cutting words (spread ±1.5 s). A number that takes > 1.8 s to say needs a second beat inside it or a shorter spoken form.
Shape: 1 hook naming the evidence · 2 what people think, ending on a deadpan one-word verdict · 3–4 the formula and
the real numbers · 5 the loss, ending on a quiet twist word → slash into noir · 6 the noir payoff (compounding, the hidden cost)
(noir) · 7 the verdict thesis (noir) → slash back · 8 the fix, ending "Otherwise..." so the loop restarts on line 1.
- Line 1 names the evidence AND its number (ep005: "term line says eighty-four months"); the metaphor comes second.
  The payoff number is spoken by ~15 s.
- Before writing, sketch three different story shapes for the topic (a different villain or way in each) and drop
  the first: the first idea is usually the genre cliché.
- Withhold the label: don't name the concept (Roth, ESPP, APR) until the evidence and the villain have hooked;
  name it when it pays off.
- Lines connect by BUT, SO or EXCEPT, never "and then": each line turns the last one, or it's a list. Open a
  second question before the slash into noir (line 4 or 5) so the payoff answers two things at once.
- Voice: dry, understated, a little menacing, amused. Two dry-wit beats (`"punch": ["word"]`).
- Never: a CTA, slogans, hype, rhetorical "Did you know", AI-giveaway words (delve, tapestry, "nobody talks
  about"…). plan_check FAILS them.
- The send test: `"send": {"to": "<who>", "says": "<the line they'd type>"}` (ep005: a friend car-shopping, "don't
  sign the 84"). No believable line → sharpen the villain or the proof before voicing.
- **Story, not spreadsheet:** pick the villain object first (check `docs/props.md`: an object already given a meaning,
  e.g. strongbox = tax shelter, can't be the villain of a different idea) (`"villain"`: set up in act 1, performs in the middle,
  put away in the last line). Cast one whose fix state is a pose (rotate/flip in code) or an added object (twine, a
  seal), never a mechanical change (open → sprung): the generator can't hold the shape across states (ep014). At most one table per act; every other number is an object doing something. No hands.
- **Mascot:** `"mascot": {"name": "mascot_bust", "trace": "<the evidence's key value>"}`; on screen in his
  `oneTake.bust.show` windows (ep005: lines 1, 2, 6, 7) and on the end card.
- Write line 1's tail to fit the kinetic `hit` (≤ ~14 characters: "uncollected", not "never collected").
- **Cast while you write** (`docs/props.md`): most lines name one concrete object; that noun is the prop. Each prop
  has a job (evidence / metaphor / measure / payoff), performs on its word; the hero prop returns changed by the fix.
  Documents ≤ half the scenes. The x-ray only when the story opens something up.
- **A hero object in every line:** a line with no prop of its own (a formula, a law strip) carries the villain in with
  `oneTake.carry`, or the critic finds an empty stretch after the render (ep010's extra render).
- **Summon words** (check now, not after voicing): a prop is summoned by ONE caption word, and that word must be in
  every line the prop is on screen, including lines it reaches through `oneTake.carry`. Exception (owner, 13.12.26):
  the villain, once named, rides into later lines unnamed; name it only where it performs (ep014 said "trap" 9 times) ("piggy bank" can't summon:
  name it `epNNN_piggy`, summon on "piggy"). Device words match CAPTION tokens ("7%", "$3,366", "W-4"), not the spoken
  words; a missing word crashes the render.
- Captions: numbers in words in `spoken`, digits in `caption`, `*word*` highlights, 3–4 words a chunk, one highlight
  a chunk. A comparison that seems to need two (ep005 "to 84: $11,500") makes plan_check warn: flag it to the owner at
  delivery, don't decide; any other double is a mistake: fix it. Line 1 still needs its `caption` (it times the words)
  though it shows as kinetic type.
- One number, one value (owner, 13.12.26: rounding is fine): the voice and caption may round a long figure ("$454,000"
  for $454,206); a counter shows the rounded figure (≈) or the exact one (ep005: "$14,000" over $14,112); documents
  keep the exact figure; the fact sheet gives both. Never a different number, only a rounded one.

## 3. Fact check (hard gate)
Every number and claim gets a primary source (IRS, SEC, Fed, CFPB, the provider's own research, a statute) in
`episode.json` → `"sources": [{"claim", "url", "quote"}]`. Open the page, quote the line. A summarizer's reading is
not a read; a web-reader tool showing the passage is fine. No source you read → rewrite or drop the line. List
anything doubtful at the top of the fact sheet.
- Every derived number is a formula in `"math": {"key": {"expr", "expected", "tol"?}}` (+ − × ÷ **, round, min, max).
  plan_check FAILS any on-screen number not in a caption, a source quote or this block. Show the viewer's real case
  (ep005: interest from the rounded payment, $8,045).
- Mixed data years: say the year on screen and in the caption. A derived figure's definition must match what the
  screen implies (say what was counted).
- Caveats (eligibility, assumptions, rate, years, before inflation) go in the fact sheet and caption; a growth
  assumption also as a small mono line on screen.
- Mortgage and housing topics need www.freddiemac.com (PMMS rate) and www.census.gov (new-home prices); both are on
  the environment since 13.12.26. A missing host: ask once for all you need, before writing.
- Rule status: check the enacting record (congress.gov, govinfo.gov, the Federal Register), not eCFR alone (it lagged
  the 2025 overdraft repeal). A host the site itself refuses (allowlisted, still blocked): don't try other fetch tools; use another primary source
  you can read, or show the figure on screen as a labelled example and list it as a doubt. A refused source host: ask once to add that exact host (Claude cloud: propose it with the environment tools;
  the approval prompt is the ask; elsewhere ask the owner); never cite from memory.
- Fictional exhibit labels ("RECEIPT #007") are fine; say so in the fact sheet.
- The quote must state the claim itself ("shall be forfeited", not "may exercise only vested shares"): a clause about
  the next step over is not a source.
- A real clause on a code-drawn document is quoted verbatim (cut with "…", never paraphrased); a document drawn in code
  quotes only words that were really written, and the fact sheet says it is a recreation.
- A real company's document on screen: show the form ("FORM OF RSU AWARD AGREEMENT §2.4"), not the company, unless the
  story is about that company; name the company in sources and the fact sheet.
- Hosts that refuse automated reads even when allowed: www.bls.gov. Don't build a line on them.
- SEC filings: curl www.sec.gov with a User-Agent header; a filing's exhibits are listed in its folder
  `/Archives/edgar/data/<CIK>/<accession>/` (full-text search, efts.sec.gov, isn't reachable).
- A rate already announced to change within ~6 weeks of posting: use the new one, label its start on screen ("FROM
  JAN. 1, 2027"), and put the current one in the fact sheet.
- A PDF the web reader can't read: download it and extract the text (`pdftotext` or pypdf); quote from that.
- Latest data you can't find (an index 404s): use the newest dated release you did read, show its date, and list it
  as a doubt.

## 4. Episode files
Copy `episodes/ep005/episode.json` (always ep005, never the newest episode: a copy of the last fails similarity) into
`episodes/epNNN/` and rewrite every key; nothing inherited by accident. No scenes.js: an episode is a plan over the
device library.
- Core: `id, case, topic, title, fps 30, lead_in 1.0, tail 2.7, premium true, tts_speaker "Ryan", tts_tempo,
  acts[4] {name, tab}, lines[8] {id, act, spoken, caption, seam, noir?, punch?, gap_after?, vacuum_after?, coda?,
  hold?, shot?, chunk? (caption words per chunk, default 3; chunks break at sentence ends first, so 2 only helps when the sentence
  before "Otherwise…" has ≤ 2 words; otherwise accept the pairing; never change punctuation for it)}, music "noir_B_piano_c.wav", music_noir "noir_A_jazz_c.wav", open {stamp "EXHIBIT B", at "end"},
  villain, mascot, send, math, sources`.
- A line's `seam` is the cut AFTER it: where `oneTake.at` changes station between N and N+1, line N's seam is `left`
  (ep005's first `oneTake.desk` entry is tied to its line 3: move or drop it when your pan moves).
- Each line's `shot` (key light, bust placement and size, framing) is copied from ep005's matching line, then adjusted:
  without it text lands on the header tabs and the bust stays small.
- Seams: `carry` (same shot), `left` (default slide), `up` (reveal), `slash` (into/out of noir), `cut` (coda).
  `vacuum_after: .26` on the line before the slash into noir.
- `bank: {name, form}`: the document's issuer, printed above every document's title. Unset, it prints the default
  bank "VANE & HALLOWAY TRUST CO.", wrong on a receipt or a bill (ep007: `{"name": "MERCER & VANE DRY GOODS",
  "form": "TILL 2"}`; per document: `p.doc.bank`).
- `opening`, `hook`, `kinetic`, line 1's `hold`: §8 Opening.
- `light_event {line, word, kind}`: optional, at most ONE, only when the story owns a light (ep005's headlight).
- `oneTake {at, pan, desk, fg, bust {x, y, w, flip, show}, sheets, rack, carry, egg}`: `at` places each line's
  scene on the desk (`pan` shapes travel), `bust.show` his on-screen windows by word, `rack` racks focus on one
  travel only, `carry` the props that travel into a line, `egg` the kraft tag with a new dry two-line joke for whoever
  pauses the whip pan (never repeat one). Place the egg where it is off screen at the stations on both sides of its
  pan; check stills at both. Copied from ep005: check `sheets[0].x` (left-edge clipping) and the desk still life
  against the caption band on the lines 4–5 stills.

## 5. Voice
    python3 engine/studio.py voice episodes/epNNN            # Ryan, dry instruct, local DSP -> vo/line<N>.mp3
    python3 engine/build_timeline.py episodes/epNNN          # -> build/vo.wav + build/timeline.json; prints slash times
- No speech recognition here: check by numbers (and say so at delivery). Each line 4–6.5 s, voice 38–44 s, whole reel
  ~48–50 s (ep005 v17: 49.6 s).
- Any line over 7 s or under 2.0 words/s (spoken words over the line's duration in timeline.json; the champion runs
  2.0–2.4) loops or drags: re-roll `--only N --seed 11`, then 12… A short line ending on a punch word can sit at
  1.7–2.0 if it's a deliberate pause; if it still drags after 3 seeds, add words. Timings are the voice's own
  estimates, not speech recognition. Whole read slow: `"tts_tempo": 1.06`, then `python3 engine/studio.py dsp episodes/epNNN` (no GPU call).
- Read too long: cut words from the longest lines first, then raise `tts_tempo` (max 1.10); never faster than ep005.
- Ryan stalls on colons, extra commas and long spelled-out numbers: no colons in `spoken`, and say 4-digit dollars
  as pairs ("thirty-six forty-one" for $3,641, like ep005's "six thirty-three").

## 6. Props
**A prop appears only if the script names it or the line's action needs it.** Write the cast list first: line → the
summoning word → what the prop does on it ("never expires" → the padlock snaps on "never"). The adding machine only
when arithmetic is being done. The desk still-life is set dressing.
    python3 engine/studio.py prop episodes/epNNN <name> "<one object, concrete, worn, with one bohemian detail>" --seed 7
- Write the object only; the house style is appended. Record each in `episodes/epNNN/props.json`
  (`[{name, prompt, seed, note?}]`: the GitHub workflow reads it, and it is how a later session regenerates or audits a prop). Copy every picture into `assets/props/` (the renderer only reads there; a missing
  picture now fails the render with its name). Re-rolling a prop on GitHub: set `"force": true` on its entry (the
  workflow skips names already in `assets/props/`), and remove it once the picture is accepted.
- Never ask the generator for anything a device draws (a tag, a label, a card): it paints its own, doubling the code one.
- Judge a prop on a desk still, not the raw PNG (the cut-out sits on black). Re-roll (`--seed 8, 9…`) if it is cute
  or childish (no piggy banks), has letters or numbers on it, is glossy or saturated orange, or the cut-out ate part
  of it. Warm wood or brass pushed orange by the grade: desaturate it in code (note it in props.json). Painted text on a dial
  or label, or a painted cast shadow under the object (the generator adds them despite the
  house style): erase or repaint that area in code (ep005 odometer, ep009 glass) rather than re-rolling forever.
- Each seed is kept in `props/raw/`: to go back to an earlier one, `python3 engine/studio.py prop episodes/epNNN <name>
  --use-seed 7` (no studio call). The PNG is cropped tight to the object, so edges look clipped: judge on a still.
- Wide objects come back in a square PNG with empty space above: read the object's box (PIL `getbbox()` on alpha) and
  size and place by it, not by the PNG (keep the PNG square: the floor shadow assumes it).
- Props in one episode share one finish (all gouache, none photographic): re-roll the odd one out.
- A fix prop that is the hero in a new pose (tipped, laid flat): derive it from the accepted hero PNG in code
  (rotate/flip with PIL) and note it in props.json; a second generation drifts in shape.
- After 3 seeds without the pose or state: change the plan to fit a good picture, and update its prompt in props.json.
- Code-drawn objects (cards, stubs, paper, a stamp) are allowed and obey the same rules: summoned on a spoken word,
  perform, house style. plan_check can't see them: check them on stills. Data-URI images in device code use single
  quotes inside `url('…')`; double quotes break the style attribute and the element renders blank.
- Shared: `assets/props/` (adder, jar, jar_plain for x-rays, desk, mascot_bust).
- A new device: draw minor labels ≥ 24 px in canvas units (the camera zooms out to ~0.75, and they must stay ≥ 19 px
  on screen). `bank.form` ≤ 6 characters ("ACCT"), or it wraps the exhibit code.

## 7. Plan (scenes over the device library)
`episode.json` → `"plan": [{ "line": N, "device": "<name>", "p": { ... } }]`, one per line. Devices: `engine/devices.js`
(catalogue, layers, cooldowns: `docs/devices.json`); ep002's plan is the worked example of every parameter.
- **Before planning:** read the last two episodes in `docs/device_ledger.json`. Any rotating device used in both is
  banned this episode (plan_check FAILS a 3rd in a row; read the names from the ledger, never from an example). The spine is exempt: `hook_document` open, `summon_prop`, `refile_document` fix,
  `verdict_card` on line 7. Budget for at least one new or varied rotating device every episode: write it into
  devices.js + devices.json (the library grows toward 200 episodes); a new device's cooldown is 2.
  Write it in the catalogue's exact shape (`  name: {` on its own line, then `    family:` on the very next line, two
  spaces deeper; comments go above `  name: {`):
  plan_check finds devices by that layout and reports any other as "unknown device". Building blocks in `engine/lib.js`: `camAt` + `L`
  (camera, depth layers, hand-held parallax), `prop`, `slip`/`docHead`/`ledgerRow`/`barcode`, `specimen`, `figLine`,
  `strip`, `thesisRule`, `display`/`mono`, ink (`circleAt`/`strikeAt`/`underlineAt`/`arrowAt` in `inkLayer`), `xray`,
  `count`/`money`, `slam`, `rise`, `wipe`, motion (`turn`, `land`, `coinArc`/`coinTimes`); copy an existing device's shape.
  ep004 is deliberately not in the ledger (recorded out of order it fails similarity against ep005): don't add it.
- `python3 engine/plan_check.py episodes/epNNN`: fix every FAIL. Run it after every edit and again after
  build_timeline (the voice checks need the timeline); after editing a caption, re-run build_timeline first or
  plan_check reads the old highlight chunks. It enforces, so you needn't re-check by hand: the premium kit
  keys, `shot` on every line, complete sources, the kinetic cards (rows, `big`/`hit` length, card 1 ending on the hold
  word), summoned prop size and right edge, story-light words, props recorded in props.json and present in assets/props, data-URI quotes, line length and words/s, cue and
  summon words, highlights, slop words, cooldowns and similarity. A cooldown WARN never clears by nudging parameters:
  vary the device or log why it's reused. Similarity reads device names, docs, props and x, y, w: change what the scene
  does, never the coordinates.
- Labels and numbers stay on one line, on counters AND document rows: a wrapped label shifts the ruled box off its
  figure (ep009 "CLOUD STORAGE · MONTHLY"). Shorten it. Caught on the 2-s stills.
- Keep a scene's framed content ≤ ~750 px tall: `frame()` fits by height first, so taller shrinks the hero (ep015).
  A counter's `sub` sits at counterAt.y + size + 60: keep that + 40 ≤ 1100 (caption band), or drop the sub.
  `box_reveal`: the hot row's word comes at or before `number.word` (plan_check fails it).
- A tag, card or label never appears empty: it enters with its first figure.
- When the script gives the villain a verb (tips, rolls, cracks, prints), the prop does it on that word, visibly
  (≥ ~12° or a clear change on a phone); a fixed lean reads as level (ep015's scale: the critic's one failure).
- `doc_marks` keeps the previous line's prop on screen: that line's script must still name it (plan_check fails
  otherwise; plurals like "glasses" count).
- Device labels move with their prop: `specimen_number`'s label drops into the caption band when the prop sits low
  (drop the label or raise the prop). Check every label on the still.
- Device notes: a fix prop that returns changed keeps its name and swaps the picture with `prop.img`; in
  `refile_document` the prop's word comes after `newRow.word` (the camera stays tight on the document until then;
  plan_check fails it) and not right before `clear` (ep005 gives it 0.4 s); `box_reveal`
  takes `fmt` from `NUMFMT` (`pct` → 16,378%, `int` → 38; default dollars) and `size`; `meter_run`: a row carried from
  the previous line is repeated in this line's `drums` with a word from THIS line, `rows` = the final row count,
  `coins {word, n}` drops coins into the villain's slot.

Craft (check every one on stills):
- Frame 0 is the finished portrait ident. Nothing leaves the frame (content within x 60–1020). No collisions with
  each other, the header (y < 300) or the caption band (y 1290–1420); text inside y 269–1248.
- One idea per scene; ≥ 45% calm space; a visible change at least every 4.5 s, and inside a line plan beats
  (marks, rows, counters, cuts) ≤ 1.8 s apart: the critic fails longer holds; a cut every ~2.5–3 s on key words;
  titles dead still once landed; parallax layers ≥ 2× apart; ease by role. Nothing appears before its word.
- Choreography (Emil Kowalski's rules): cast each scene's movers before timing them: one lead (moves first, travels
  most, holds longest), support (shorter, smaller), decoration (fades only, never travels), everything else still.
  Two leads is a staging problem, not a timing one. One entrance per container: if the slip arrives, its rows are
  already on it. Sequence only when order means something (reading order, cause and effect); otherwise together. No
  metronome staggers: vary the gaps (a row on its spoken word already does this).
- Every daylight frame shows the desk at an edge (oneTake.sheets / desk / fg): never a lone object on blank paper;
  keep the centre calm. Props perform; the camera moves only when the story moves.
- No handwriting and no hand-drawn marks: `scrawl()` is a typeset margin note, `circleAt` a ruled box, strikes and
  underlines straight rules.
- Ruled boxes (`docValue`) sit centred on their figure: zoom a full-res still on every box. A marked figure is inked,
  never dim.
- Legibility: any figure the viewer must read is readable on a still scaled to 360 px wide; if not, punch in or make
  it an object. Punch-ins via `shots()` + `frame()`: frame the whole object, hide titles a punch-in pushes under the
  header.
- Never x-ray the villain object: it keeps its own gouache look in noir, under the lamp (brand.md, owner 12.07.26:
  no gold-line re-draws). The x-ray is only for a container the story opens (jar_plain-style).
- The x-ray: a prop piece at hero size, an empty blueprint inside (no coins drawn). A prop with extra parts (a sprig,
  a cradle) reads as a blob: keep the object's own drawing faint inside the blueprint. Already set when the slash lands; no laser
  sound. When the number lands the box shrinks and fades clear of it, never overlaps it.
- Finish (engine): props and ink on twos, one warm light, type lands with offset + clearing blur, the series LUTs.
- Sound: recorded Foley only (`assets/sfx`), never two whooshes within 0.5 s, pencil −9 dB or quieter, music clears
  before the stamp. A new device that needs a sound the library lacks (ep009's drip): a licensed Epidemic take
  downloaded for this episode into `episodes/epNNN/build/sfx/`, under the burn's licence rules below.
- Licensed music in place of a house bed: choose a track with a real ending (a button or final hit; measure the last
  seconds, don't trust the title) and set `"music_backtime": true`: the track plays once, unlooped, with its own last
  note on the music's end before the stamp. The house beds are loops with no ending: leave it off for them.
- Sound fixes: change one sound thing per round and name it by timestamp; never re-level everything at once.
- **The burn verdict's sound** (licensed, per delivered version): download fresh for THIS episode via Higgsfield
  `download_sound_effect` (quality high; host pdn.epidemicsound.com) the champion's takes: match
  `epidemic_sound:80020986-1ba3-4d50-8447-c4599fbd4871`, paper `epidemic_sound:7a2a2052-ec0f-4ece-9437-2ccbd6c37e13`.
  Curl each returned URL unchanged to `episodes/epNNN/build/sfx_dl/{match,paper}.mp3`, then
  `python3 engine/make_burn.py episodes/epNNN episodes/epNNN/build/sfx_dl/match.mp3 episodes/epNNN/build/sfx_dl/paper.mp3` (writes burn.wav and
  flare.wav). A lower bitrate than asked is fine; log it. Never commit them or reuse them across episodes or delivered
  versions (internal re-renders before delivery may reuse). No Higgsfield: the owner downloads both under their own
  licence into `episodes/epNNN/build/sfx_dl/`. Neither: it renders with the house burn and warns: tell the owner it's below the bar.
- Never put a oneTake whip pan or carry right after a line that ends on a punch card: the carry reads a bust-only frame
  and fails silently (the prop doubles or vanishes).

## 8. Render and QC
**Opening** (the series ident, ep005 v17):
- `"opening": {"push": 0.05, "flare_gain": 10}` (`portrait {face, screen, ember, zoom}` only to override what the
  engine derives from `oneTake.bust`; never set `out` or `d`). flare.wav is cued at 0.0 s.
- `"hook": {"after_word", "until_word", "kicker", "value", "sub"}`: the noir flash-forward, in after the evidence's
  number, back on the villain word; the lamp and crane happen behind it. Line 1 `"hold": {"after": "<last word of the
  evidence phrase>", "sec": 0.8}` so the card holds ~2 s (start at 0.8 for a long word like "months", 1.2 for a short number like "$10,000.", 1.35 for one syllable like "cliff."; ep008
  1.3: set it by the `--until 8` strip, not by the number). Confirm the silence sits right after the hold word:
  `ffmpeg -i episodes/epNNN/build/vo.wav -af silencedetect=n=-40dB:d=0.5 -f null -` (first silence ≈ the word's end in
  timeline.json). Kinetic card 1 ends ON the hold word: a segment after it never shows.
- `"kinetic"`: line 1 as type. Cards of `[text, "lead"|"big"|"hit", break?]` covering line 1's words in order. One
  `big` (the evidence) and one `hit` per card (gold in velvet, crimson on the desk: automatic), ≤ 3 rows a card (a tall 3-row card touches the bust's hair: 2 rows is safe; check on the strip), `big`
  and `hit` ≤ ~14 characters, and check every ROW's width on the strip (the fit is per segment: "RECURRING LINE says"
  ran off both edges). Card 1 in the velvet above his head, card 2 on the lit desk at y 1290+ (doc above y 1270).

**Bar:** the reference reel and ep005 v17 (commit `ecc0176`). Watch the reference; render ep005 stills at the same
story beats beside yours (`node engine/render.js episodes/ep005 --stills ...`, no licensed downloads needed); ask the
owner for their saved copy for sound. Worse anywhere = not shipped; name the one axis yours beats it on.

    node engine/render.js episodes/epNNN --stills 0,1.5,<one per line>     # ~4 s each; iterate here
    node engine/render.js episodes/epNNN --until <s>                        # partial render from 0
    node engine/render.js episodes/epNNN                                    # full reel, ~7–8 min (begin-frame capture; CAPTURE=screenshot = old path, ~2x slower) -> build/reel.mp4
    node engine/render.js episodes/epNNN --audio-only                       # audio changes, no re-render; then remux:
    ffmpeg -y -i build/reel.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest build/reel_remux.mp4 && mv build/reel_remux.mp4 build/reel.mp4
- While the full render runs, write the fact sheet, caption and log entry.
- The full render blocks a foreground shell past its timeout: run it in the background (Claude Code:
  `run_in_background`; elsewhere `node engine/render.js episodes/epNNN >> episodes/epNNN/build/render.log 2>&1 < /dev/null &`)
  and wait on the log, not by polling every few seconds; with a ~10-min command timeout, check it every ~8 min.
  WORKERS defaults to the CPU count, max 3; a 2-vCPU VM takes ~7–9 min for `--until 8`, ~30–33 min for the full reel.
- **One full render, not three** (each costs ~7–8 min; ~15 with CAPTURE=screenshot). Before it, all of:
  0. Any change to line 1's hold shifts every timestamp after it: redo the stills after it, before critic pass 1.
  1. Stills every 2 s, not one per line: `--stills $(seq -s, 0 2 50)` (a caption hitting the still life at 23 s
     fell between per-line stills), plus one on every prop's summon word (sub-second beats fall between them).
  1b. `node engine/render.js episodes/epNNN --stills beats`: stills at frame 0, the cold open and every line's
     midpoint, each with a layout report (broken images, text over text, text cut by the edge, a prop shown twice)
     text under Instagram's buttons (right edge past x 975, y 1000–1750), and a SCALE line wherever your hero is under 70% of ep005's at the same beat (`docs/champion_beats.json`).
     Clear every flag and SCALE line, or say in the delivery why the smaller hero is deliberate. A "text over text"
     flag on the rotated pause-egg tag mid-pan can be false: look. Sheet of these: `contact.py ... --out build/contact_beats.png`.
  2. `--until 8` (1–4 min here) and a 10-fps contact strip of it: stills can't show how long the hook holds (~2 s). Look at
     every frame of it: ep009's opening bug was visible there and missed, costing a render.
  3. The critic's first pass on those stills (below); fix its REVISE before rendering.
  4. `build/sfx/burn.wav` and `flare.wav` exist (§7 burn: download + make_burn.py); the mix skips missing cues silently.
  `--stills beats` overwrites `build/audit.json`: run it last, or copy the audit between runs.
- Every `oneTake` travel: strip it at 15 fps from the RENDER (or a `--redo` of it), not from stills; they can differ (ep015).
- `--redo` costs ~5 min minimum (the whole reel is re-graded and re-encoded) plus ~1 s a frame; it also re-mixes the audio.
- **A fix after the full render that changes no timing** (critic 2's REVISE, an owner note on a prop or a layout):
  `node engine/render.js episodes/epNNN --redo 3,4` (line numbers, or `--redo 12.5-18` in seconds) re-renders only
  those frames (±0.5 s) over the frames the full render kept, then re-grades and re-encodes. Minutes, not a second
  full render; log it as a redo. Changed voice, holds or anything that moves time: full render (--redo refuses when
  the frame count no longer matches). After delivery, `rm -rf build/frames` (~0.45 GB).
- **HARD GATE: you must SEE the stills before the full render and the full-reel scan before delivery.** A session that
  can't view frames can't deliver: stop and tell the owner.
- Gate (fix and re-render until all pass): `python3 engine/qc.py episodes/epNNN/build/reel.mp4` (−16 ±1 LUFS, true peak
  ≤ −1 dBTP, IG re-encode SSIM ≥ 0.90; writes build/qc.json); plan_check OK; captions match the voice; stamp lands before
  the music clears; no static (no noise bed, no stacked whooshes). qc.py's motion numbers are information only ("looks like slides" is composition).
- Scans:
  - Opening: a 10-fps strip of 0–8 s (`python3 engine/contact.py episodes/epNNN/build/reel.mp4 --fps 10 --from 0
    --to 8`): the flame flares and dies by the first word, type never touches the bust or the doc, the slash lands on
    the lit desk.
  - Full reel: one frame per second (`contact.py reel.mp4`); look at every frame for caption-band collisions,
    overlapping text, cut-off sheets, odd glyphs, empty cards, broken images.
  - Every scene change, not only the slashes (build_timeline prints them all): a 15-fps strip ±0.5 s, looking for
    a blank or spliced frame, a prop shown twice (ep010's parcel left on one side while a copy entered the other),
    text over text.
  - Slashes: a 15-fps strip ±0.5 s around each slash (build_timeline prints the times; the hook's in and out too): the
    page changes under the crimson band, the new page already set.
- **Independent critic** (its pass-2 score card goes to `docs/aesthetic_scores.jsonl`: the lowest dimension over recent episodes is the next craft work; two passes: first on the 2-s stills before the full render, then the final check on the
  1-fps sheet; starts at REVISE, the reel must earn SHIP; an API rate limit: wait a minute and retry once; a fix after
  pass 2 that restages a scene gets a third look on stills of the changed lines only, no new render): a fresh agent that hasn't seen
  your reasoning or excuses (no agent tool: `docs/critic_prompt.md`, pasted into a fresh chat; running as a subagent with
  neither: stop at the gate and hand the sheets to the caller or the owner. Never self-critique and call it a pass). Give it only: the new reel's
  1-fps contact sheet, an ep005 sheet of stills at the same story beats (each line's midpoint, plus 0 s and 5.5 s for the hook; label it "champion,
  stills at matching beats", since ep005 has no MP4 to sheet), build/qc.json (pass 2 only: it doesn't exist before the
  full render; pass 1 gets plan_check's output), docs/brand.md, the one-line topic, and these known facts: the voice is
  38–44 s, the reel ~48–50 s; counters show mid-roll numbers while they run; the noir slash, burn and punch card are
  the series' frame.
  Ask for SHIP or REVISE, the worst defect with its timestamp, and one upgrade, judged on: frame-0 scroll-stop, hero
  scale, clean seams, no dead holds over 1.8 s outside the twist and end card, nothing clipped or in UI zones, house
  fonts, clean cut-outs, loudness and cue sync, the send test. A "defect" ep005 does on purpose (the slash, the burn,
  the punch card) isn't one. Fix a REVISE before delivering, or tell the owner why not. A pass-2 fix that restages a scene ships in a second
  render: never ship below ep005 to save one (but count it: an avoidable render is a runbook gap).
- **GitHub fallback** (only when the session can't reach the studio or a browser). Before a voice/props-only run, keep
  `"plan"` out of episode.json or make it plan_check-clean: the workflow runs plan_check whenever a plan exists, and a
  FAIL turns the run red (voice and props are already committed). The token needs contents:write AND actions:write;
  doctor.py tests the push only, and `gh workflow run` has no dry run: confirm the token's settings grant actions:write
  before you start. `.github/workflows/render-reel.yml`
  runs voice, props, stills or a full render on GitHub's runner. Inputs: `episode` ("episodes/epNNN"), voice, props,
  stills, `until` (the pre-render gate's partial render: e.g. 8 → a 10-fps strip), `sfx_urls` (extra licensed takes as
  JSON, e.g. {"drip": "<url>"}), and the two burn links (all links read from the event file and masked). A full render
  also uploads the 1-fps sheet, the opening strip and a 15-fps strip per slash. From any tool:
  `gh workflow run render-reel --ref <your-branch> -f episode=episodes/epNNN -f until=8` (the full render only with
  `-f full=true`; see docs/portability.md for the hybrid route), then `gh run download <id>` (needs GitHub's artifact storage, `*.blob.core.windows.net`;
  refused → stop at the pre-render gate and tell the owner, never deliver unseen). The artifact is kept 1 day (licensed audio);
  plan_check FAIL stops the run, QC FAIL fails it after upload. Download and view its stills; the hard gate still holds.

## 9. Deliver
- `exhibitb_NNN_vN.mp4` (copy of build/reel.mp4, repo root, never committed) via SendUserFile (elsewhere: its path),
  plus the review page: `python3 engine/review_page.py episodes/epNNN` -> `build/review/` (the reel at 720 px, ~5 MB,
  with a timer and a "Note at this moment" button, so every owner note arrives pinned to a time; checking only, never
  posting). In Claude, publish `build/review/` as a private artifact (publish_files: index.html and reel.mp4) and give
  the link with the delivery; elsewhere, send the folder or its path.
  Don't squeeze the master to fit Google Drive's ~7.5 MB cap; the owner saves it from the chat.
- The caption: one line that works before "... more" and names the topic in the words people search ("mortgage interest"), two short lines of substance, no CTA, ≤ 5 hashtags. Strip AI tells
  from it and the fact sheet (Claude: the ig-human skill; elsewhere, blader/humanizer's 26 patterns): no em dashes, no "not just X, it's Y". The fact
  sheet with sources and arithmetic, doubts at the top, any highlight comparison flagged.
- Suggest a Trial Reel, posted with Instagram's "Upload at highest quality" on; watch skip rate, average watch time, sends, saves.
- Commit the episode sources (not MP4s, not build/ except timeline.json), update `docs/log.md`, tick the topic in
  `docs/topics.md`, `python3 engine/plan_check.py episodes/epNNN --record` (again after any redelivery that changes the
  plan). Push to `main`. If the session's own instructions say to push to its branch, they win: push that and tell the
  owner the branch name (the owner's main session merges it).
- **Owner notes on a delivered reel:** when the owner describes a feeling ("the match doesn't get its due"), first
  measure how the reference reel or ep005 achieves it and say the mechanism, then change that; never add the effect
  literally. Judge each note (and each critic defect) on evidence, and look for one common cause behind several.
- A new champion named by the owner: update CLAUDE.md, brand.md ("The bar"), §8 Bar here and docs/portability.md.

## Ship checklist (all ticked, or not delivered)
1. Every number sourced and quoted in `sources`, derived ones in `math`; plan_check OK (no FAIL).
2. `send` written; no slop words; one highlight a chunk (comparisons flagged).
3. plan_check OK after build_timeline (voice and props checks included).
4. Props judged on stills: one finish, no painted shadows or text.
5. Stills seen for every line; egg hidden at its neighbouring stations; boxes centred; 360 px legibility.
6. qc.py pass (loudness, peak, SSIM); burn tracks freshly downloaded for this version.
7. Opening strip, full 1-fps scan and slash strips seen, all clean.
8. Pre-render: 2-s stills, `--until 8` strip, critic pass 1. One full render. Critic SHIP (or REVISE answered to the owner); compared with ep005 at matching beats.
9. Master + review copy + caption + fact sheet sent; log, topics, ledger `--record`, pushed.
