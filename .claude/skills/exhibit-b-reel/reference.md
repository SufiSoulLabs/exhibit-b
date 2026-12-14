# Exhibit B runbook: reference

Look-up detail for `SKILL.md`. Each section matches a runbook step; the step says when to read it.

## R0. Kit and environment
- Studio errors: 502/504 = cold start: wait 60 s, retry up to 3 times (first call of the day: ~80 s voice, up to 8 min
  props). 401/403, or the host refused: stop and tell the owner. A proxy 403 usually means the wrong cloud environment:
  the owner restarts the session in the Exhibit B environment. Only if that's impossible: the GitHub fallback (R8).
- Outside Claude Code's cloud: `docs/portability.md` (installs, `EXHIBIT_KEY` in the tool's secret store, never a file
  or chat; a GitHub token with write access: a 403 on push is the token, not git; Antigravity: a Project with the repo
  attached), then doctor.py. Windows: WSL or Git Bash.
- **Replacing a test run** (first step, before anything else): rename its folder `episodes/epNNN_<topic>_test/`,
  rename its pictures in `assets/props/` to `epNNNt_*` (else your new `epNNN_*` props collide with them), remove it from
  `docs/device_ledger.json`, and mark it in `docs/log.md`.

## R3. Sources
- A summarizer's reading is not a read; a web-reader tool showing the passage is fine.
- What grounds a number (plan_check, from ep017 on; ep016 and earlier only warn): a source `quote` or its `url` (a
  model law's number), a declared example, or a `math` result whose own inputs over 100 are grounded the same way (no
  formula vouches for itself or a twin). Captions and `claim` are our own words and ground nothing. It checks the
  screen, every caption, and every spoken number of 10 or more (read from words; "six thirty-three" = 633; a rounding
  within 5% passes). A multiplier also needs F5's source for the span.
- Illustrative numbers (ep016's example card, $10,000 limit and $4,000 balance) go in `"examples": {"10,000":
  "illustrative card limit"}`, and the screen or caption says it is an example (F5).
- `"legacy"` in episode.json works only for ep001, ep002, ep004; anywhere else it fails.
- Mortgage and housing: www.freddiemac.com (PMMS rate), www.census.gov (new-home prices); both on the environment
  since 13.12.26. A missing host: ask once for all you need, before writing (Claude cloud: propose it with the
  environment tools, the approval prompt is the ask; elsewhere ask the owner). Never cite from memory.
- A host the site itself refuses (allowlisted, still blocked; e.g. www.bls.gov): don't try other fetch tools and don't
  build a line on it; use another primary source you can read, or show the figure as a labelled example and list it
  as a doubt.
- Rule status: check the enacting record (congress.gov, govinfo.gov, the Federal Register), not eCFR alone (it lagged
  the 2025 overdraft repeal).
- SEC filings: curl www.sec.gov with a User-Agent header; a filing's exhibits are listed in its folder
  `/Archives/edgar/data/<CIK>/<accession>/` (full-text search, efts.sec.gov, isn't reachable).
- A PDF the web reader can't read: download it and extract the text (`pdftotext` or pypdf); quote from that.
- Latest data you can't find (an index 404s): use the newest dated release you did read, show its date, list it as a
  doubt. A rate already announced to change within ~6 weeks of posting: use the new one, label its start on screen
  ("FROM JAN. 1, 2027"), put the current one in the fact sheet.
- Documents on screen: a real clause on a code-drawn document is quoted verbatim (cut with "…", never paraphrased); a
  document drawn in code quotes only words really written, and the fact sheet says it is a recreation. A real
  company's document: show the form ("FORM OF RSU AWARD AGREEMENT §2.4"), not the company, unless the story is about
  that company; name the company in sources and the fact sheet. Fictional exhibit labels ("RECEIPT #007") are fine;
  say so in the fact sheet.

## R4. episode.json keys
- Core: `id, case, topic, title, fps 30, lead_in 1.0, tail 2.7, premium true, tts_speaker "Ryan", tts_tempo,
  acts[4] {name, tab}, lines[8] {id, act, spoken, caption, seam, noir?, punch?, gap_after?, vacuum_after?, coda?,
  hold?, shot?, chunk?}, music "noir_B_piano_c.wav", music_noir "noir_A_jazz_c.wav", open {stamp "EXHIBIT B", at "end"},
  villain, mascot, send, math, sources, bank, opening, hook, kinetic, oneTake, plan`.
- `chunk`: caption words per chunk (default 3). Chunks break at sentence ends first, so 2 only helps when the sentence
  before "Otherwise…" has ≤ 2 words; otherwise accept the pairing; never change punctuation for it.
- `bank: {name, form}`: the issuer printed above every document's title. Unset, it prints "VANE & HALLOWAY TRUST CO.",
  wrong on a receipt or a bill (ep007: `{"name": "MERCER & VANE DRY GOODS", "form": "TILL 2"}`; per document
  `p.doc.bank`). `form` ≤ 6 characters ("ACCT").
- `light_event {line, word, kind}`: optional, at most ONE, only when the story owns a light (ep005's headlight).
- `oneTake {at, pan, desk, fg, bust {x, y, w, flip, show}, sheets, rack, carry, egg}`: `at` places each line's scene on
  the desk (`pan` shapes travel), `bust.show` his on-screen windows by word, `rack` racks focus on one travel only,
  `carry` the props that travel into a line, `egg` the kraft tag with a new dry two-line joke for whoever pauses the
  whip pan (never repeat one). Place the egg where it is off screen at the stations on both sides of its pan; check
  stills at both. Copied from ep005: check `sheets[0].x` (left-edge clipping) and the desk still life against the
  caption band on the lines 4–5 stills. ep005's first `oneTake.desk` entry is tied to its line 3: move or drop it when
  your pan moves.
- `shade` (optional): the day room's edge colour, a deep muted hex from the hero prop; default #2F5947 (brand.md, Look).

## R5. Voice tuning
- Re-roll a line: `python3 engine/studio.py voice episodes/epNNN --only N --seed 11`, then 12… (spread ±1.5 s). A
  short line ending on a punch word can sit at 1.7–2.0 words/s if it's a deliberate pause; still dragging after 3
  seeds: add words.
- Whole read slow: `"tts_tempo": 1.06`, then `python3 engine/studio.py dsp episodes/epNNN` (no GPU call); never above
  1.06, the champions' speed (plan_check FAILS it from ep019). Read too long: cut words, never speed up.
- Ryan reads numbers at ~2.2 words/s; say 4-digit dollars as pairs ("thirty-six forty-one" for $3,641, like ep005's
  "six thirty-three").

## R6. Props
- Record each in `episodes/epNNN/props.json` (`[{name, prompt, seed, note?}]`: the GitHub workflow reads it, and a
  later session regenerates or audits from it). Re-rolling on GitHub: `"force": true` on its entry (the workflow skips
  names already in `assets/props/`); remove it once the picture is accepted.
- Each seed is kept in `props/raw/`: go back with `python3 engine/studio.py prop episodes/epNNN <name> --use-seed 7`
  (no studio call). The PNG is cropped tight, so edges look clipped: judge on a desk still (the raw cut-out sits on black).
- Wide objects come back in a square PNG with empty space above: size and place by the object's box (PIL `getbbox()`
  on alpha), not the PNG (keep the PNG square: the floor shadow assumes it).
- Warm wood or brass pushed orange by the grade: desaturate in code (note it in props.json). Painted text on a dial or
  label, or a painted cast shadow: erase or repaint that area in code (ep005 odometer, ep009 glass), don't re-roll forever.
- A fix prop that is the hero in a new pose (tipped, laid flat): derive it from the accepted hero PNG in code
  (rotate/flip with PIL), note it in props.json; a second generation drifts in shape. After 3 seeds without the pose or
  state: change the plan to fit a good picture and update its prompt in props.json.
- Code-drawn objects (cards, stubs, paper, a stamp) obey the same rules: summoned on a spoken word, perform, house
  style. plan_check can't see them: check them on stills. Data-URI images in device code use single quotes inside
  `url('…')`; double quotes break the style attribute (plan_check fails it).
- Shared props: `assets/props/` (adder, jar, jar_plain for x-rays, desk, mascot_bust).

## R7. Device library
- Catalogue shape (plan_check finds devices by this layout and reports any other as "unknown device"):
  `  name: {` on its own line, then `    family:` on the very next line, two spaces deeper; comments above `  name: {`.
  A new device's cooldown is 2; add it to `docs/devices.json`. Copy an existing device's shape.
- Building blocks in `engine/lib.js`: `camAt` + `L` (camera, depth layers, parallax), `prop`, `slip`/`docHead`/
  `ledgerRow`/`barcode`, `specimen`, `figLine`, `strip`, `thesisRule`, `display`/`mono`, ink (`circleAt`/`strikeAt`/
  `underlineAt`/`arrowAt` in `inkLayer`), `xray`, `count`/`money`, `slam`, `rise`, `wipe`, motion (`turn`, `land`,
  `coinArc`/`coinTimes`). Minor labels ≥ 24 px in canvas units (the camera zooms out to ~0.75; they must stay ≥ 19 px).
- ep004 is deliberately not in the ledger (recorded out of order it fails similarity against ep005): don't add it.
  ep002 and ep004 carry `"legacy"` in episode.json (pre-premium kit): plan_check warns instead of failing. Never copy them.
- Listed `figures` go in ≥ 22 px document rows and ≥ 24 px cards only: repeated in a 13–15 px `doc.sub` or mono
  footnote, the audit's 19 px check flags them (ep017).
- Device notes:
  - A fix prop that returns changed keeps its name and swaps the picture with `prop.img`. Every prop-bearing device
    takes `img || name` (`summon_prop`, `refile_document`, `ledger_strips.meter`; ep017's open → shut → open padlock).
  - `summon_prop`: `prop.word` after the line's midpoint, `box.word` ~1.5–2 s earlier, so the full-scale document
    carries the midpoint with no hold over 1.8 s (ep017: an early summon shrank the hero to 17% and held 3.2 s). The
    dashed connector starts `arrowDy` below the boxed row's centre (default 74 for older episodes; use 0).
  - `refile_document`: `pullFrame` overrides its wide pull-back when the refilled sheet would fall under ~20% of frame.
  - `refile_document`: the prop's word comes after `newRow.word` (plan_check fails it) and not right before `clear`
    (ep005 gives it 0.4 s).
  - `box_reveal`: `fmt` from `NUMFMT` (`pct` → 16,378%, `int` → 38; default dollars) and `size`; the hot row's word at
    or before `number.word` (plan_check fails it).
  - `meter_run`: a row carried from the previous line is repeated in this line's `drums` with a word from THIS line;
    `rows` = the final row count; `coins {word, n}` drops coins into the villain's slot.
  - `doc_marks` keeps the previous line's prop on screen: that line's script must still name it (plurals count).
  - `specimen_number`'s label drops into the caption band when the prop sits low: drop the label or raise the prop.
  - Counter `sub` sits at counterAt.y + size + 60: keep that + 40 ≤ 1100, or drop the sub.

## R7b. Opening (the series ident, ep005 v17)
- `"opening": {"push": 0.05, "flare_gain": 10}` (`portrait {face, screen, ember, zoom}` only to override what the
  engine derives from `oneTake.bust`; never set `out` or `d`). flare.wav is cued at 0.0 s.
- Never delete `oneTake.bust`: the 0–3.6 s portrait opening is built from it (ep017: deleting it silently dropped the
  whole opening). To keep the bust off line 2's desk, set its `lines` and `show` to line 1 only.
- `"hook": {"after_word", "until_word", "kicker", "value", "sub"}`: the noir flash-forward, in after the evidence's
  number, back on the villain word; the lamp and crane happen behind it.
- Line 1 `"hold": {"after": "<last word of the evidence phrase>", "sec": 0.8}` so the card holds ~2 s (0.8 for a long
  word like "months", 1.2 for a short number like "$10,000.", 1.35 for one syllable like "cliff."; ep008 1.3): set it by
  the `--until 8` strip. Confirm the silence sits right after the hold word:
  `ffmpeg -i episodes/epNNN/build/vo.wav -af silencedetect=n=-40dB:d=0.5 -f null -` (first silence ≈ the word's end).
- `"kinetic"`: line 1 as type: cards of `[text, "lead"|"big"|"hit", break?]` covering line 1's words in order. One `big`
  (the evidence) and one `hit` per card, `big`/`hit` ≤ ~14 characters, ≤ 3 rows a card (2 is safe: a tall 3-row card
  touches the bust's hair), card 1 ending ON the hold word. Check every ROW's width on the strip ("RECURRING LINE says"
  ran off both edges). Card 1 in the velvet above his head, card 2 on the lit desk at y 1290+ (doc above y 1270).

## R7c. Sound
- **Licences (rules A5):** every asset or model that touches a delivered reel has a commercial licence we checked and
  follow. Non-commercial (never in a delivered reel): MMAudio and Depth-Anything-V2-Large weights. Epidemic files are
  never reused, committed or fed to AI tools.
- **The burn's licensed takes** (per delivered version): download fresh for THIS episode via Higgsfield
  `download_sound_effect` (quality high; host pdn.epidemicsound.com): match
  `epidemic_sound:80020986-1ba3-4d50-8447-c4599fbd4871`, paper `epidemic_sound:7a2a2052-ec0f-4ece-9437-2ccbd6c37e13`.
  Curl each returned URL unchanged to `episodes/epNNN/build/sfx_dl/{match,paper}.mp3`, then
  `python3 engine/make_burn.py episodes/epNNN episodes/epNNN/build/sfx_dl/match.mp3 episodes/epNNN/build/sfx_dl/paper.mp3`
  (writes burn.wav and flare.wav). A lower bitrate than asked is fine; log it. Never commit them or reuse them across
  episodes or delivered versions (internal re-renders before delivery may reuse). No Higgsfield: the owner downloads
  both under their own licence into `build/sfx_dl/`. Neither: it renders with the house burn and warns: tell the owner
  it's below the bar.
- A new device needing a sound the library lacks (ep009's drip): a licensed Epidemic take downloaded for this episode
  into `episodes/epNNN/build/sfx/`, under the same licence rules.
- Licensed music in place of a house bed: a track with a real ending (a button or final hit; measure the last seconds,
  don't trust the title) and `"music_backtime": true`: it plays once, unlooped, its last note on the music's end before
  the stamp. The house beds are loops with no ending: leave it off for them.
- New devices (ep016): tag any custom evidence sheet or slip `data-doc="1"` so the SCALE audit measures it; a prop
  pose swap takes `pr.img || pr.name` in both `summon_prop` and `refile_document`.
- `oneTake.carry` (ep016): check each carried object at mid-pan (`tb + .35 s`) against the caption band (y 1290–1420);
  carry only the hero villain if a still life's path would cross it.

## R8. Render detail
- Engine edits to light, grade or colour (ep016, the 13.12.26 noir regression): render `--stills beats` on ep005 and
  look at a noir beat (lines 6–7) before pushing to main.
- Remote VMs with a 10-min command timeout (ep016, a full render ~30 min on 2 vCPU): run long renders detached,
  `nohup bash -c 'node engine/render.js episodes/epNNN && touch episodes/epNNN/build/render.done' < /dev/null &`, and
  watch the file. The same for `--redo` (ep017: a foreground full render was cut off at 9 m 52 s).
- Hybrid route (GitHub Actions makes voice and props): add PIL-derived pose files (`prop.img`) to episode.json only
  after pulling the generated base prop; the workflow's plan_check runs before they exist (ep017).
    node engine/render.js episodes/epNNN --stills 0,1.5,…        # ~4 s each; iterate here
    node engine/render.js episodes/epNNN --stills beats          # frame 0, cold open, each line's midpoint + layout report
    node engine/render.js episodes/epNNN --until <s>             # partial render from 0
    node engine/render.js episodes/epNNN                         # full reel ~7–8 min (begin-frame; CAPTURE=screenshot ~2x slower; a
                                                                  # worker drops to screenshot by itself if begin-frame runs > 5 s a frame)
    node engine/render.js episodes/epNNN --redo 3,4              # or --redo 12.5-18: re-render those frames only
    node engine/render.js episodes/epNNN --audio-only             # then remux:
    ffmpeg -y -i build/reel.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest build/reel_remux.mp4 && mv build/reel_remux.mp4 build/reel.mp4
- Background: Claude Code `run_in_background`; elsewhere `node engine/render.js episodes/epNNN >> episodes/epNNN/build/render.log
  2>&1 < /dev/null &`. Wait on the log; with a ~10-min command timeout check every ~8 min. WORKERS defaults to the CPU
  count, max 3; a 2-vCPU VM is ~2x slower.
- `--stills beats` writes `build/audit.json` (broken images, text over text, text cut by the edge, a prop shown twice,
  text under Instagram's buttons: right edge past x 975, y 1000–1750; since ep017 also a prop's painted area covering
  readable text, a quarter of a prop under the buttons, and typed fill-ins measured as words) and a SCALE line where your hero is under 70% of
  ep005's at the same beat (`docs/champion_beats.json`). It overwrites the audit: run it last, or copy it between runs.
  It reads what is painted on top (hidden text and a document parked off-frame are not flagged); still look. Sheet: `contact.py … --out build/contact_beats.png`.
- `--redo`: ±0.5 s around the span, over the frames the full render kept; ~5 min minimum (whole-reel re-grade and
  re-encode) plus ~1 s a frame; also re-mixes the audio. Refuses when the frame count no longer matches. Log it as a redo.
- Scans: opening `python3 engine/contact.py episodes/epNNN/build/reel.mp4 --fps 10 --from 0 --to 8`; full reel
  `contact.py reel.mp4` (1 fps); every scene change and slash (build_timeline prints the times; the hook's in and out
  too) at 15 fps ±0.5 s; every `oneTake` travel at 15 fps from the RENDER.
- **GitHub fallback** (only when the session can't reach the studio or a browser): `.github/workflows/render-reel.yml`
  runs voice, props, stills or a full render on GitHub's runner. Before a voice/props-only run, keep `"plan"` out of
  episode.json or make it plan_check-clean (a FAIL turns the run red). The token needs contents:write AND
  actions:write (doctor.py tests the push only; `gh workflow run` has no dry run). Inputs: `episode`, voice, props,
  stills, `until` (e.g. 8 → a 10-fps strip), `sfx_urls` (extra licensed takes as JSON), the two burn links (read from
  the event file and masked). `gh workflow run render-reel --ref <branch> -f episode=episodes/epNNN -f until=8` (full
  render only with `-f full=true`; docs/portability.md has the hybrid route), then `gh run download <id>` (needs
  `*.blob.core.windows.net`; refused → stop at the pre-render gate and tell the owner). Artifacts are kept 1 day;
  plan_check FAIL stops the run, QC FAIL fails it after upload. View its stills: the hard gate still holds.
