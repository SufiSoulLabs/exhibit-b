# Exhibit B — Brand & Aesthetic Survival Card (owner's spec, verbatim intent)

Rule from the owner: keep this. Evolve it ONLY when the change makes the reels more aesthetic.
Ground truth when this card and the reference reel disagree: the reference reel (ep002_v5_master.mp4).
Known reel-over-card choices: header is "EXHIBIT A–D // <CHAPTER>" + FOLIO + 4 tabs (as the reel);
hero props ~40–50% of width sitting on the floor band, as the reel's film reel / brain / scales.

Style: Tactile Swiss-Editorial Motion Essay (New Yorker × Monocle × NYT Op-Docs × Vox).
Vibe: "A 45-second animated New Yorker magazine article meets a forensic evidence dossier —
quiet, sunlit, analog, and authoritative."

1. Colour (80/20 daylight/noir; no #000, no neon)
   Paper #F7F3EA / #EFE9DC (as rendered in the reel: greyer #F3F1E8 centre → #DCD8CE edge, floor #E5E1D8),
   grain + hairline "+" crosshairs. Ink #161F30, label #434E63. Crimson #C62828 (loss/alert/pencil),
   brass #8C5E08 (highlight), teal #0B7A6E (gain).
   Noir (Act 3): #141F33 / #1E2A42 + engineering grid; cream #F8F5EE, gold #F2C56B, coral laser #FF6B57, teal #38DFC9.
2. Type: Instrument Serif (headlines), Newsreader (3–4 word centred captions, one crimson/brass box
   highlight per chunk — never bouncy karaoke), IBM Plex Mono (eyebrows, numbers, ledgers).
3. Props: flat matte gouache spot illustrations, charcoal ink outlines, muted palette
   (tan #D1B691, walnut #8D7151, cream, terracotta, slate), diagonal crosshatching, blank surfaces,
   soft tabletop shadow. Generate with the reel's crops (Higgsfield media 3fe90378-…) as style reference,
   and spell out "muted, desaturated, NO saturated orange/yellow, thin ink lines".
   Signature: coral laser X-ray → slate + gold blueprint cutaway; or torn / grease-pencilled.
4. Motion: 1080×1920, 30 fps, ≥45% calm negative space. 12 fps boil, drop_settle, ink_wipe,
   stamp_slam, ink_annotate, dashed connector_arrow, mutating receipts/ledgers.
   A real visual turn every ≤4.5 s; a 260 ms silence before the noir twist; loop sentence end → start.
5. Voice: intimate deadpan American editorial narrator, ~150 WPM, no hype or upspeak.
   Audio: minimal score, bass dropped in the coda; recorded desktop Foley synced to the frame.
6. Never: 3D glossy renders, stock B-roll, neon dark-mode boxes, bouncy captions, CTAs,
   crowded dashboards, frame-0 number spoilers.

---
## North star (owner, 12.07.26)
**Pure aesthetic delight.** Nothing in the niche looks like this, so we do not benchmark against finance reels; we
benchmark against the best-made things on a phone. Every frame should be worth pausing on. When a choice is between
"clearer" and "more beautiful" and both are true to the facts, choose beautiful, then make it clear.
- **Best-practice audit (12.07.26, ep005 v13).** Already built: haze shaft + motes, DOF/rack, film grade + grain,
  guilloché forms. Added: (1) typed fill-ins sit on register (ink density varies, the baseline never does: no off-register);
  (2) the light event now fires in premium (one-take) reels too: ep005 line 6, a headlight sweeps the contract on "car";
  (3) an anamorphic streak rides the light event's hot edge at the evidence's height, soft (blur 5, ≤ .45), never a hard line.
  Rejected by the audit: gobo blinds, inserts, paper wobble, typed jitter, gold-line redraws.
- **Champion (owner, 12.07.26):** ep005 v17 (commit ecc0176: v16's match ignition and kinetic open, the flash-forward held ~2 s, the doc boxes true) replaces v16 (which replaced v13, which replaced v8) as the second champion, beside the ep002 v5 reference reel.
- **The opening (owner 12.07.26, "work on the first 5 seconds"; research: reports/Reel hooks first five seconds.md).**
  Aesthetics is the hook. The first second is ONE event: frame 0 is the finished composition in a lamp still settling
  (about 70%, never black); the lamp catches with one stutter as the match between the bust's lips flares (the licensed
  match's catch, `flare.wav` from make_burn.py, at 0.0 s); the opening shot's push is ease-out, fastest on frame 0, and
  ends at the first cut. Only the light and the push move in the first second. `EP.opening = {push, flare_gain}`.
  The opening lamp is the series ritual, not the episode's one light event (assumed; owner may rule otherwise).
  The match gets its due (owner 12.07.26): the first word waits until the catch has been heard and seen
  (`lead_in` 1.0 since v16; the flame burns under it).
- **v16: the match and the kinetic open (owner 12.07.26: "the matchstick still doesn't get its due"; "kinetic
  typography is of use if it begins in the cold open").** The match is a real ignition: at 0.0 s a teardrop flame
  flares above the tip (a burst bigger than its steady burn), throws warm light on his face and the velvet, flickers,
  and dies back to the ember just before the first word (`lead_in` 1.0). Line 1 is SET, not captioned (`EP.kinetic`:
  cards of [text, lead|big|hit, break?], each segment landing on its first spoken word, Bodoni: lead italic, big caps,
  hit crimson; in the dark velvet the hit is GOLD, owner 12.07.26: crimson on oxblood doesn't read on a phone). In the portrait the type sits in the velvet above his head (cream); the room stays dark through the
  first sentence; with `EP.hook` the lamp and crane happen behind the flash-forward, so the slash back lands on the lit
  desk, where the second card sets in ink in the lower third (y 1290+). Supersedes the older lead_in and timings in "The opening" and "The portrait".
- **The portrait (owner 12.07.26: "something bigger, more aesthetic"; "more color in the beginning").** The reel opens
  on HIM, not the evidence: frame 0 is the bust's face at about 3x, on an oxblood velvet backdrop glowing behind his
  head (the brand crimson, deep and low-key), the plaster warm, the match at his lips; the hold creeps in. The match
  catches at 0.0 s; the room stays dark through the first sentence (v16); the lamp snaps on with one stutter and the
  camera cranes out onto the desk behind the flash-forward (with no `hook`: on the first word, landing on the title
  and the evidence by the second phrase). The bust is re-drawn natively above
  the room during the move (crisp at 3x) and handed back as it lands. Overrides "frame 0 shows the evidence and the
  title" for premium reels. `EP.opening.portrait {face, screen, ember, zoom}` (`out`/`d` follow the hook; don't set them); keep screen.x <= face.x * zoom.
- **The cold open (owner 12.07.26: "something more in the beginning, something big").** Right after line 1 names the
  term, the crimson slash cuts to a noir flash-forward of the cost (`EP.hook {after_word, until_word, kicker, value, sub}`):
  the noir room's lamp pool, a gold mono kicker, the cost in 232 px Bodoni landing on one low boom, a short crimson
  rule, the sub. The slash back lands on `until_word` (ep005: "84" → "odometer"). The value must already be in the
  episode's fact sheet (ep005: $14,112 owed at month 60). It holds ~2 s (v17, owner 12.07.26: "extend the time it
  stays"): line 1's `hold` opens a 0.8 s silent beat in the voice under it.

## Approved evolutions (owner-approved, Dec 2026, ep001 v1 → v19)
These override the lines above where they conflict.
- **Signature open, the Exhibit Stamp:** at 0.12 s a crimson rubber stamp "EXHIBIT B / CASE Nº NNN · FILED MM.DD.YY" slams onto
  the evidence: thud + low boom + a few frames of shake, grainy uneven ink, lifts at the end of line 1. Every episode.
- **The slash cut** (from the reference): hard cut + crimson and gold diagonal bands, daylight ↔ noir. Softer swish going back to daylight.
- **Noir act ≈ 25–45% of the reel;** a thesis card in noir: gold mono kicker, crimson left rule, big serif line struck through.
- **Dossier devices:** specimen brackets + "SPECIMEN NN // …", FIG source lines in crimson mono, ledger strips, grease-pencil scrawl
  (Nanum Pen Script), one evidence stamp at most per episode.
- **The dry-wit beat:** on one or two deadpan words the light closes in like an iris and the header drops. Nothing ever crops.
- **Light:** no window slats. Soft dusk vignette: violet-grey shade at the edges, clean centre. The paper ground boils mildly (8 fps); props never boil.
- **Props:** bespoke gouache with a bohemian hand (worn paint, folk florals, red twine, blank kraft tags, wax seals, keys), saturate +38%.
  The adding machine recurs as the series instrument; every episode adds 1–2 new evidence props of its own.
  Desk dressing: small coffee-mug ring bottom-left, ink-pot/pen/dried-rose still life small in the bottom-right corner.
- **Nothing leaves the frame:** props, cards and stamps stay fully inside 1080×1920 on every frame.
- **Captions:** Newsreader 600 at y≈1352; words rise into place as spoken (16 px, slight blur, no overshoot); the highlight box wipes across its word.
- **Voice:** Qwen3-TTS speaker **Ryan**, steered dry and deadpan (engine/studio.py VOICE_INSTRUCT), local DSP chain. Owner's call 2026-12-06 after the custom-narrator trials (kept in assets/voice/archive; to revive, copy back as narrator.wav + narrator.json).
- **Score:** piano in daylight, jazz in noir, switching on the cuts; no room-tone noise beds (they read as static on phones); no stacked whooshes.
- **Cut for good:** slogan stamps, chips, teal "success" bars, ticks, progress bar, CTA line, laser x-ray sound, the loupe, slats, punch-in crops.

## Approved evolutions (owner-approved, Dec 2026, ep002 v1 → v5). These override everything above where they conflict.
- **The Exhibit Stamp moves to the END:** after the last line, a blank paper card (1–2 s). A visible stamper drops and stamps
  "EXHIBIT B" hard (no case number, no date): thump, dust welling up, then a self-ironic whispered "Exhibit B" as it lifts.
  No stamp at the open. Music clears just before the hit.
- **Props are cast from the script:** every prop is an object the narration names or implies, summoned on its word.
  The x-ray is a prop piece: never say "x-ray" in the script, and the x-rayed box stays an empty blueprint (no coins:
  "the point is not the coins").
- **No handwritten text** ("unprofessional"): the narrator's asides are typeset margin notes, Instrument Serif italic in ink
  after a short crimson rule. Grease-pencil MARKS (circles, strikes, ticks, arrows) stay. Specimen brackets are retired; the
  "SPECIMEN NN // …" label stays, small and grey.
- **Camera:** hard punch-in cuts on key words (the reference cuts ~every 2.6 s). A punch-in frames the WHOLE object:
  nothing crops, nothing slides under the header or the captions. Titles and documents hold still; props drift.
- **Captions at the reference's line** (y ≈ 1262 pre-scale, ~67.5% of height), not 1352.
- **Finish:** one lamp up-left casting warm two-layer shadows (never black), the drawn world on twos, type lands with a
  clearing blur, the series grade (assets/lut day/noir), a sunlit centre with a little noir dusk at the edges
  (between the reference and ep001: edge ≈190/255, corner ≈150). Post with Instagram's "Upload at highest quality" on.
- **Header without the folio:** "EXHIBIT A // CHAPTER" + the 4 chapter tabs only. Content never touches the tabs (y ≥ 378).
- **The whisper stretches the B:** "Exhibit Beee…", the last vowel held ~0.8 s and fading (assets/sfx/whisper_exhibit_b.wav,
  built from whisper_src_ryan_stretched.wav with engine/whisper.py). The end card holds long enough for it (tail 2.7).
- **No hand-drawn pen marks** ("I don't like the hand drawn pen stuff"): annotations are crisp ruled marks in crimson:
  a thin ruled box around the word (was a grease-pencil circle), straight strike and underline rules, a thin dashed connector,
  no ticks, no tallies (a typeset "×3" instead), no boil. Their sound is a soft click, not a pencil.
- **Props have a purpose (12.06.26):** a prop appears only on a line that names it (plan_check enforces), has one job (evidence / metaphor / measure / payoff), performs on its word, and the hero prop returns changed (set up, pay off). Full doctrine and the series metaphor dictionary: `docs/props.md`.
- **The x-ray is story-gated (12.06.26):** one stylistic element among many, used only when the story opens something up. Otherwise the noir payoff uses another device (e.g. `box_reveal`: the evidence re-lit in noir, a lamp clicking on over the row nobody reads).
- **Cinema, not spreadsheets (12.06.26):** most lines name a physical object, so the script casts props; light is a stylistic tool (the lamp, the iris); documents never make up more than half the scenes.
- **Premium finish (ep003 v2):** match cuts through a held object, paper relief + a lit edge on every prop, no loose label under 19 px, the desk still life rearranges per act.

- **Story, not spreadsheet (12.06.26):** at most one table per act; every other number lives on an object that performs it
  ($143 a bill clipped to the card, "15 years" a calendar losing pages, the interest a stack of sealed envelopes).
  Each episode casts a **villain object** (episode.json `villain`): set up in act 1, performs in the middle, put away in the
  last line. plan_check enforces both. **No hands, ever.**
- **The narrator's shadow (approved, story-gated):** a hat-and-coat silhouette crossing the evidence in noir, only on a thesis
  line where the narrator steps in. Not built until a script needs it.
- **What "high ROI, >10% lift" means (owner, 12.06.26):** lift is measured in AESTHETICS and brand feel, not in a direct
  retention metric. "If something is aesthetic, it will cause retention. We cannot engineer retention without aesthetics,
  without a product that feels like a brand." A change clears the bar if it makes the reel feel >10% more like a premium,
  coherent brand, AS SEEN ON A PHONE after Instagram compression (detail that compresses away is not lift). Signature
  rituals (end stamp, stretched-B whisper, bohemian details) count as lift. Pacing rules (finished frame 0, a visible change
  every 3-5 s, ≤ 44 s) stay as the floor under the aesthetics.
- **Cinema layer (ep004 v2, 12.06.26):** haze in every noir scene (a soft shaft from the lamp up-left, dust only inside
  it); depth of field (the desk still life sits nearer the lens, out of focus) and a rack focus on every insert cut;
  ONE light event per reel at most (`light_event {line, word, kind}`), and only when the situation motivates it
  (owner, 12.06.26: "pretty but it should have the right situation"): the script names or implies a light source
  (a car outside, a street at night, a match, a lamp, being watched, being followed, a getaway). No motivation, no light event;
  never as decoration on a thesis line; paper motion: sheets and strips are dropped onto the desk (start nearer the lens, settle, shadow
  tightens), never enter from off frame, never fade in.
- **The mascot (owner, 12.06.26):** a bohemian plaster bust (matte plaster, not glossy marble; a hairline crack across the
  cheek; dried violets behind the ear; gouache like the props): `assets/props/mascot_bust.png`, `EP.mascot`. It is in every
  scene (lower right, below the captions, clear of the Instagram rail) and on the end card beside the stamp. It never
  speaks, never moves on its own, has no expressions. Noir and edgy (owner, 12.06.26): smoke-stained plaster, a gold
  kintsugi crack, a burnt-out match between the lips; the engine lights it from the lamp up-left so the far side of the
  face falls into navy shadow (chiaroscuro in code). It acts through light (the lamp catches its face on each dry-wit
  word) and carries one trace of the episode (`trace`: a torn slip of the evidence tucked behind its ear). Not a stoic edit.
- **Insert shots are cut (owner, 12.06.26: "I don't like insert shots"):** no hard cuts to a tight crop of one line.
  The camera frames the whole document; the ruled box, the light and the type carry the emphasis. (Engine: off unless a
  plan sets `insert: true`; leave it off.)
- **He is the narrator (owner, 12.06.26), shown, never animated:** the bust faces the evidence (eyeline); the burnt match
  between his lips catches as the voice speaks (ember glow + a thread of smoke, driven by the timeline's words); on each
  dry-wit word the film cuts to him (a reaction shot: the whole bust, centred, lamp on his face; not an insert); on the
  whispered "Exhibit B" his ember flares once. No mouth movement, no expressions.
- **Props must be well known (owner, 12.06.26):** a prop is an object anyone recognises at a glance (the brass taxi meter
  was replaced by a classic American parking meter). Bohemian detail yes, obscure objects no.
- **Props must be aesthetic objects (owner 12.07.26, on ep006's piggy bank: "not aesthetic").** No cute, childish or
  cartoon objects (piggy banks, toy cars, cartoon money bags). Pick the object an art director would light: worn
  brass, leather, glass, lacquer, paper with age; the metaphor can be adult even when the idiom is childish.
- **A Victorian touch (owner, 12.06.26):** the bust wears a loosely tied black silk cravat (no pocket watch: "not
  needed"). The end card is a Victorian cabinet card: cream mount, double engraved rule with corner rosettes, a
  gilt-bevelled oval onto a noir backdrop with the bust inside, "Case Nº NNN" imprint at the foot; the EXHIBIT B stamp
  lands across the card's foot and his ember flares on the whisper.
- **Documents never overprint themselves:** the issuing bank's name sits on its own line above the title.
- **The last page is universal (owner, 12.06.26):** nothing episode-specific on the end card (no case number, no
  trace slip): "we never know when we're gonna post."
- **The slash hides the page change** between daylight and noir; nothing busy lands right after it (the x-ray came too
  close and is not needed in every episode). Give the first noir beat ~1 s of calm.
- **The slash exists to cover the white ↔ noir change (owner, 12.07.26).** The page must never change bare. The bands
  are centred on the cut and the change happens under the crimson band, as a wipe: the new world behind it, the old one
  ahead of it (engine: `slashSeamAt` in page.html). The new page is already set when it is revealed: devices check
  `c.afterSlash` and skip their entrance. Check on a 15-fps strip across both slashes: no frame shows a bare page.
- **Paper in noir sits in a lamp pool (owner, 12.07.26: "does it look like slides?").** Never an evenly lit white card
  on black. Use one warm lamp from up-left, falloff to umber at the far corner, a slight tilt, a real cast shadow and a
  warm spill on the desk, with a slow push-in across the line (box_reveal does this when `paper` is on in a noir line).
- **The fix opens on the evidence at full size**, not a small sheet centred on an empty page (refile_document `tight`),
  with at most one still life at the frame edge (oneTake desk item with `lines`).

- **Noir music entry (owner, 12.06.26):** no static when the noir music starts after the slash. `noir_A_jazz_c.wav` opens
  with ~6.5 s of hiss wash; the mix enters at its first clean downbeat (`music_noir_in`, default 20.03 s). Any new
  track: check its head with a spectrogram and set the entry on a clean attack.

- **The bar (owner, 12.07.26):** ep004 v9 (commit 3e86c5c) is a 7/10, and a 7 is the floor, not the goal. Every new
  reel must be at least this good on every axis (story, mascot, paper motion, type, sound, voice, no static, no
  collisions) and better on at least one. We aim for 10. A reel that is worse than ep004 v9 anywhere does not ship.

- **Premium look (owner, 12.07.26, ep004 v10-v12):** clean world per shot (no desk border, no noir grid, no header on
  premium shots), one key light from up-left, the bust staged per shot (over-the-shoulder in the hook, off screen when
  the evidence has the frame, the subject of the verdict). The bohemian still life belongs with the bust: his close-ups,
  the verdict, and the last page (under the cabinet card). Counter wheels: ivory on paper, until something better.
- **Cross-outs burn (owner, 12.07.26):** the red strike line is replaced by the narrator's match: the words burn to ash
  left to right (`strike: "burn"` on verdict_card). Never a red line again.
- **The villain object keeps to its scenes (owner, 12.07.26):** the meter lives in the scenes that are about it; it is
  not carried into the formula strips or the fix. ep004 v12 is the current best ("pretty awesome").
- **Music (owner, 12.07.26):** the original beds win (noir_B_piano day bed, noir_A_jazz on the noir cut, entered on its
  clean downbeat). The ported score engine (`engine/score.py`, `episode.json "score"`) was A/B'd on ep004 and lost; it
  stays available, unused. IG safe box (y 270-1375, x 64-888) is a hard rule for the bust, still life and stamp.
- **One take (owner, 12.07.26: "I like it"):** the daylight lines are stations on one continuous desk and the camera
  travels between them (about 1 s, eased, motion blur), with the still life passing out of focus in the foreground
  (parallax) under the caption line. The noir act stays behind its slashes; the fix returns to the hook's station.
  `episode.json "oneTake"`. Cuts are still allowed for the bust's close-ups. This is what stops it reading as slides.
- **Nothing covers the bust (owner, 12.07.26: "He's the main character"):** no paper, prop, caption or foreground
  object may overlap him. He is drawn above the scene, placed clear of the caption band (y 1230-1375), and leaves the
  frame (a cut, never a fade) when a close shot of the evidence would put him in front of it (`oneTake.bust.show`).

### Still life placement (owner, 12.07.26)
The bohemian desk still life (rose, key, pen, inkwell) lives at the frame edges of the daylight/noir scenes
(oneTake desk/fg in daylight) and on the last page. Never in noir (owner 12.07.26: it looks wrong on the blue). It no longer sits beside the bust in his close-ups
or the verdict: there the bust stands alone.

### Type (owner, 12.07.26)
Display: **Bodoni Moda** (titles, the verdict in italic, the big number), used big only (its hairlines thin out under
IG compression when small). Captions: **Libre Caslon Text** bold. Labels stay IBM Plex Mono; the stamp Courier Prime.
Replaces Instrument Serif + Newsreader (read as trendy, not classy). Options sheet: docs/reviews/font_options.png.

### The burn (owner, 12.07.26)
The burnt words turn to **ash**: mottled grey char with crumbled edges and holes, an ember strip that cools behind the
front, flakes lifting off. Never a faint dark copy of the words. Sound: a recorded match flare + burning paper
(licensed per video from Epidemic Sound through the Higgsfield connector; lives only in that episode's build/sfx/,
never committed, downloaded again for every new episode). The synth `assets/sfx/burn.wav` is the fallback.
- **Voice upgrade is parked, not dropped (owner, 12.07.26):** Ryan stays for now; a better narrator is the next big lift
  after the visuals. Raise it when the visuals are at the bar, don't swap voices mid-series without the owner.
- **No empty frame on a one-take travel (owner, 12.07.26: "how do you populate the area in between?"):** the villain
  object is carried across the move. One copy flies from its place in the old shot to its place in the new one,
  growing (`oneTake.carry: [{prop, into}]`), so the eye always has the main object. The bohemian still life travels
  the same way (prop `desk.png`): ONE still life rides the move, never copies scattered along the desk in between.
  Check a 10-fps strip of every travel.
- **The pause egg (owner, 12.07.26):** one Easter egg per episode, hidden in the one-take whip pan, for whoever pauses:
  a kraft tag on red twine, typeset (never handwritten), with a dry anti-hero line about the episode's theme and no
  numbers (`oneTake.egg`). It sits clear of everything carried across the move and is readable on a paused frame.
  ep005: "Most people never pause. That's the business model."
- **No mistakes, yes to noir cinematics (owner, 12.07.26):** precision is the look, so nothing that reads as an error:
  no handheld drift or shake, no timing jitter, no paper wobble, nothing off-register. Gritty noir motifs that bring
  cinema into the STORY are different and welcome: the lamp that stutters on over the hot row, grain, smoke, ash,
  a hard light pool. Test: does it read as a choice in the story, or as a slip in the render?
- **Film, depth and story light (owner, 12.07.26, "what lacks in the aesthetics"):** one photographed look over the
  whole reel: soft bloom with warm halation on the brightest highlights and a gentle filmic curve at encode (render.js
  FILM). On the one-take desk a real lens: sharp where the story is, softer toward the frame's edges (the bust stays
  sharp). The light moves with the plot: on the loss line the daylight cools and closes in from its key word
  (`lines[].light: {word, d}`); ep005 turns on "Two" (two extra years).
- **Captions keep a filled highlight; no underlines (owner, 12.07.26: "underlined looks very clinical").** The ink-rule
  option ('ink') is rejected; a dry-brush swipe ('brush') reads as a render error at caption size.
- **The solo spot is his alone (owner, 12.07.26):** when the bust takes his reaction close-up on the punch word, the
  caption shows only that word on; nothing from the shot before stays on screen (engine: `soloFrom`).
- **No gold-line re-draws (owner, 12.07.26):** the reference's gouache-to-gold-line match cut "isn't our thing"; the
  villain object keeps its own look in noir.
