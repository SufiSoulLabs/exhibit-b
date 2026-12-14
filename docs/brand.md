# Exhibit B: the brand (one current version, 13.12.26)

The owner's rules as they stand today. The index of every rule, who enforces it and its status: `docs/rules.yaml`. Rewritten from the layered card (12.06–12.07.26 rulings, ep001–ep005);
the history and the reasons live in git and `docs/log.md`. When this file and the reference reel disagree, the
reference reel (`docs/reference/ep002_v5_master.mp4`) wins. Evolve this file only when a change makes the reels
more aesthetic, and only with the owner.

## North star
- **Pure aesthetic delight.** Nothing in the niche looks like this, so we benchmark against the best-made things on
  a phone, not finance reels. Every frame should be worth pausing on. Between "clearer" and "more beautiful", both
  true to the facts: choose beautiful, then make it clear.
- **The universe:** artist-classy, not corporate; noir; a dab of bohemian; an anti-hero narrator with dry wit.
  A 45-second animated magazine essay meets a forensic evidence dossier. Never an ad. Get better inside this
  universe; never leave it.
- **No mistakes, yes to noir cinematics:** precision is the look. Nothing that reads as an error (no shake, no timing
  jitter, no paper wobble, nothing off-register). Gritty motifs that bring cinema into the STORY are welcome: the lamp
  that stutters on, grain, smoke, ash, a hard light pool. Test: does it read as a choice in the story, or a slip in
  the render?

## What "high ROI, >10% lift" means (owner, 12.06.26)
Lift is measured in AESTHETICS and brand feel, not a retention metric: "If something is aesthetic, it will cause
retention. We cannot engineer retention without aesthetics, without a product that feels like a brand." A change
clears the bar if it makes the reel feel >10% more like a premium, coherent brand AS SEEN ON A PHONE after Instagram
compression (detail that compresses away is not lift). Signature rituals count as lift. Pacing rules (finished frame
0, a visible change every 3–5 s, voice ≤ 44 s) are the floor under the aesthetics.

## The bar
- **Champions (owner, 12.07.26):** the ep002 v5 reference reel and ep005 v17 (commit `ecc0176`). **ep016 v1 (owner,
  14.12.26: "the new alternative champion, the floor", 7.5–8/10; commit `69e30d5`) is the floor:** the first reel on the
  13.12.26 colour; nothing ships below it. Every new reel is at
  least as good on every axis (story, mascot, paper motion, type, sound, voice, no static, no collisions) and better
  on at least one. Worse anywhere: it doesn't ship. We aim for 10.

## Look
- **Colour (80/20 daylight/noir; no pure black, no neon).** Paper #F3F1E8 centre → #DCD8CE edge (floor #E5E1D8).
  Ink #161F30, label #434E63, crimson #C62828 (loss, alert, the highlight), brass #8C5E08, teal #0B7A6E (gain: the fix's new value
  typed on the document, as ep005; never as a "success" bar or tick). Noir: #141F33 / #1E2A42,
  cream #F8F5EE, gold #F2C56B.
- **Colour lives in the light and the room, not the type (owner 12.13.26: "lacks a little on color").** Daylight is a
  warm amber lamp pool (the documents and captions sit in it, on cream) falling off into the episode's shade colour at
  the edges: banker's-lamp green #2F5947 by default; an episode may set `"shade"` in episode.json to a deep, muted
  colour taken from its hero prop (never oxblood: that is the opening's velvet; never a bright or neon hue). The day
  grade runs at saturation 1.06. Type, highlights and accents keep their colours above.
- **Light:** one warm key from up-left, warm two-layer shadows (never black). Daylight: the amber lamp pool and the
  shade colour above. Noir: paper sits in a lamp pool (falloff to umber at the far corner, a slight tilt, a
  real cast shadow, a warm spill), never an evenly lit card on black ("does it look like slides?"). Haze in every noir
  scene: a soft shaft from the lamp, dust only inside it. No window slats, no gobos.
- **The light moves with the plot:** on the loss line the daylight cools and closes in from its key word
  (`lines[].light`; ep005 on "Two").
- **One light event per reel at most** (`light_event`), only when the script names or implies a light source (a car, a
  street at night, a match, being watched). No motivation, no light event; never decoration. The opening lamp is the
  series ritual, not this event.
- **Finish:** the drawn world on twos; type lands with an offset and a clearing blur; the series grade (`assets/lut`
  day/noir); one photographed look over the whole reel (soft bloom, warm halation on the brightest highlights, a
  gentle filmic curve); on the one-take desk a real lens (sharp where the story is, softer toward the edges; the bust
  stays sharp); grain. The paper ground breathes mildly; props never boil.
- **Depth:** slow parallax between layers (props drift a little against the desk); the focal plane (type, documents)
  holds still. Depth of field: the foreground still life sits nearer the lens, out of focus.
- **Type (owner, 12.07.26):** display **Bodoni Moda** (titles, the verdict in italic, the big number), used big only
  (its hairlines thin out small). Captions **Libre Caslon Text** bold. Labels **IBM Plex Mono**. Typed fill-ins and
  the stamp **Courier Prime**. No loose label under 19 px on screen.
- **Header:** "EXHIBIT A // CHAPTER" + the 4 chapter tabs, no folio; content never touches the tabs. Premium shots
  run clean (no header, no desk border, no noir grid).

## The spine (every episode)
- **Frame 0 is the finished portrait ident:** the bust's face at ~3x on an oxblood velvet backdrop glowing behind his
  head, the plaster warm, the match at his lips, the lamp still settling (~70%, never black). Only the light and the
  push move in the first second.
- **The match gets its due:** at 0.0 s a real ignition (licensed match catch, `flare.wav`): a teardrop flame flares,
  throws warm light on his face and the velvet, flickers, and dies back to the ember before the first word
  (`lead_in` 1.0). The opening push is ease-out, fastest on frame 0, ending at the first cut.
- **Line 1 is set as kinetic type, not captioned** (`EP.kinetic`): Bodoni, lead italic, big caps, hit in crimson on
  the desk and GOLD in the velvet (crimson on oxblood doesn't read on a phone). Card 1 in the velvet above his head;
  the room stays dark through the first sentence.
- **The cold open:** right after line 1 names the evidence's number, the crimson slash cuts to a noir flash-forward of
  the cost (`EP.hook`): the lamp pool, a gold mono kicker, the cost in big Bodoni on one low boom, a short crimson
  rule, the sub. It holds ~2 s. Behind it the lamp snaps on with one stutter and the camera cranes out, so the slash
  back lands on the lit desk, where card 2 sets in ink in the lower third.
- **One take (owner: "I like it"):** the daylight lines are stations on one continuous desk; the camera travels between
  them (~1 s, eased, motion blur) with the still life passing out of focus in the foreground. No empty frame on a
  travel: the villain object is carried across the move (one copy, growing, `oneTake.carry`); ONE still life rides the
  move. Cuts only for the bust's close-ups. The fix returns to the hook's station. This is what stops it reading as
  slides.
- **The pause egg:** one per episode, hidden in the whip pan for whoever pauses: a kraft tag on red twine, typeset,
  a new dry anti-hero line about the theme, no numbers, clear of everything carried (ep005: "Most people never pause.
  That's the business model.").
- **The slash cut** (from the reference): a hard cut with crimson and gold diagonal bands, daylight ↔ noir, softer
  going back. It exists to hide the page change: bands centred on the cut, the change happens under the crimson band
  as a wipe, the new page already set (devices skip their entrance after a slash). The page never changes bare. A 260
  ms silence before the slash into noir; ~1 s of calm on the first noir beat.
- **The noir act** is ≈ 25–45% of the reel: the payoff and the verdict thesis.
- **The verdict burns:** the struck words burn to ash with the narrator's match, left to right: mottled grey char with
  crumbled edges and holes, an ember strip that cools behind the front, flakes lifting off. Never a red strike line,
  never a faint dark copy. Sound: a licensed match flare + burning paper, downloaded fresh per delivered version.
- **The fix** opens on the evidence at full size (refile_document `tight`), at most one still life at the frame edge;
  the hero prop returns changed. Line 8 ends "Otherwise…" so the loop restarts on line 1.
- **The end:** a Victorian cabinet card (cream mount, double engraved rule with corner rosettes, a gilt-bevelled oval
  onto noir with the bust inside). A visible stamper stamps "EXHIBIT B" across its foot. The end card is universal (owner, 13.12.26: "the last
  page is universal"): no case number, no date, no statistic, since a reel can post any day:
  thump, dust welling up, then the self-ironic whisper "Exhibit Beee…" (the last vowel held ~0.8 s and fading,
  `assets/sfx/whisper_exhibit_b.wav`); his ember flares once. Music clears just before the hit. Nothing
  episode-specific on the card ("we never know when we're gonna post").

## The narrator (the bust, `assets/props/mascot_bust.png`)
- He is the main character, shown, never animated: a bohemian plaster bust, matte, smoke-stained, a gold kintsugi
  crack, dried violets behind the ear, a loosely tied black silk cravat, a burnt-out match between the lips. Lit from
  the lamp up-left so the far side falls into navy shadow. No mouth movement, no expressions, never moves on his own.
- The ember catches as the voice speaks (glow + a thread of smoke). On each dry-wit word the film cuts to him: a
  reaction shot of the whole bust, centred, lamp on his face (not an insert). In that solo spot the caption shows
  only the punch word.
- He faces the evidence, carries one trace of the episode (a torn slip of the evidence behind his ear), and is on
  screen in his `oneTake.bust.show` windows and on the end card.
- **Nothing covers him:** no paper, prop, caption or foreground object overlaps him; he leaves the frame by a cut,
  never a fade, when a close shot of the evidence would put him in front of it. In his close-ups and the verdict he
  stands alone (no still life).

## Story and props
- **Cinema, not spreadsheets:** most lines name a physical object, so the script casts the props. At most one table
  per act; every other number lives on an object that performs it. Documents ≤ half the scenes. No hands, ever.
- **The villain object** (`villain`): set up in act 1, performs in the middle, put away in the last line; it keeps to
  the scenes about it. **In noir it keeps its own gouache look under the lamp: no gold-line re-draws** (owner,
  12.07.26: the reference's gouache-to-gold-line match cut "isn't our thing").
- **Props have a purpose:** a prop appears only on a line that names it, has one job (evidence / metaphor / measure /
  payoff), performs on its word, and the hero prop returns changed. Doctrine and the metaphor dictionary:
  `docs/props.md`.
- **Props are well known and aesthetic:** anyone recognises them at a glance; the object an art director would light
  (worn brass, leather, glass, lacquer, paper with age). Never cute, childish or cartoon (no piggy banks, toy cars,
  money bags); the metaphor can be adult when the idiom is childish. Bohemian detail yes, obscure objects no.
- **Look of a prop:** flat matte gouache, charcoal ink outlines, muted palette (tan, walnut, cream, terracotta, slate),
  diagonal crosshatching, blank surfaces (no letters or numbers), a bohemian hand (worn paint, folk florals, red twine,
  blank kraft tags, wax seals, keys), paper relief and a lit edge. All props in an episode share one finish. Never
  glossy 3D, never saturated orange.
- **The adding machine** recurs as the series instrument, only when arithmetic is being done. Every episode adds 1–2
  new props of its own.
- **The x-ray is story-gated:** a prop piece used only when the story opens a container (an empty blueprint inside,
  no coins: "the point is not the coins"), never on the villain, never named in the script, no laser sound.
  Otherwise the noir payoff uses another device (e.g. `box_reveal`).
- **The still life** (rose, key, pen, inkwell) lives at the frame edges of the daylight scenes and on the last page.
  Never in noir (it looks wrong on the blue).
- **Paper motion:** sheets and strips are dropped onto the desk (start nearer the lens, settle, the shadow tightens);
  never enter from off frame, never fade in.

## Documents and marks
- Documents frame whole; the ruled box, the light and the type carry the emphasis. **No insert shots** (no hard cut
  to a tight crop of one line). Titles and documents hold still once landed. Punch-ins frame the whole object.
- The issuing bank's name sits on its own line above the title; documents never overprint themselves.
- **No handwriting, no hand-drawn marks:** annotations are crisp ruled marks in crimson (a thin ruled box around the
  figure, straight underline rules, a thin dashed connector), no ticks, no tallies (a typeset "×3"), no boil; their
  sound is a soft click. The narrator's asides are typeset margin notes (italic, after a short crimson rule). The
  "SPECIMEN NN // …" label stays, small and grey.
- Typed fill-ins sit on register: ink density varies, the baseline never does. Counter wheels: ivory on paper.

## Captions
- 3–4 words a chunk, centred on the reference's caption line, Libre Caslon Text bold; words rise into place as spoken
  (small offset, slight blur, no overshoot). One filled highlight box per chunk, wiping across its word (crimson or
  brass). No bouncy karaoke, no underlines in captions ("underlined looks very clinical"; owner, 13.12.26: captions only,
  straight underline rules under figures in scenes stay), no dry-brush swipe.

## Sound and voice
- **Voice:** Qwen3-TTS speaker Ryan, steered dry and deadpan (`engine/studio.py`), ~150 wpm, no hype or upspeak. The
  voice upgrade is parked by the owner, not dropped: don't swap voices without the owner.
- **Score:** the original beds: `noir_B_piano` in daylight, `noir_A_jazz` on the noir cut, entered on its first clean
  downbeat (`music_noir_in`; its head is ~6.5 s of hiss). Any new track: check its head and enter on a clean attack.
  `engine/score.py` lost the A/B and stays unused.
- **Foley:** recorded desktop Foley synced to the frame. No room-tone beds (they read as static on phones), no stacked
  whooshes, no laser sound.

## Frame safety
- Nothing leaves the frame: props, cards and stamps stay inside 1080×1920 on every frame.
- The bust, still life and stamp stay inside the IG safe box (y 270–1375, x 64–888); no text under Instagram's
  buttons. ≥ 45% calm negative space; a real visual turn every ≤ 4.5 s.

## Never
- No intentional imperfection (owner, 13.12.26): grit and noir texture that bring cinema into the story, yes;
  deliberate mistakes, wobbles or "handmade" errors, no.
3D glossy renders, stock B-roll, neon dark-mode boxes, bouncy captions, CTAs, slogan stamps, chips, teal "success"
bars, ticks, progress bars, crowded dashboards, frame-0 number spoilers, the loupe, slats, punch-in crops, insert
shots, handwriting, gold-line re-draws, a red strike line, a still life in noir, cute props.

## Open, not approved
- **The narrator's shadow:** a hat-and-coat silhouette crossing the evidence in noir, only on a thesis line where the
  narrator steps in. Approved in principle, not built until a script needs it.
- **One hero shot per act break** (the opening's craft: one colour, one motivated light, macro, depth, ~1.5 s; never
  the oxblood velvet): to be prototyped as stills at ep005's odometer reveal for the owner to judge.
