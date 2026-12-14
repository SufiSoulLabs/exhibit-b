# Make the paper heavy, the ink alive

**Bottom line:** the cheapest big step up for Exhibit B is to make the code look lit, hand-made and physical. Put one light on one desk: a single light direction drives a warm two-layer shadow (contact plus cast) under every cut-out, and documents land with real weight. Move the drawn layer onto twos (a new pose every 2 frames) and give the grease pencil a seeded "boil" (a slight frame-to-frame wobble in the line). Stop fading type in; make it land, with uneven timing. Finish every reel the same way: two colour grades written in code (day and noir), the vignette moved into post, lossless frame capture, a cleaner master encode, and the app's "Upload at highest quality" switch turned on. These finishing steps add about 80 s of render time per reel and survive Instagram's re-encode; grain mostly does not. Show money as an evidence object (a torn strip of the pay stub, a receipt that keeps printing) rather than as a chart. Build transitions out of the film's own materials: paper, ink, the cream-to-navy flip. Each of these is a 1 to 4 hour job in the existing engine. Each also fixes a known "computer-made" tell, and for the top seven I judge the lift to be above 10%. No source measured perceived-quality lift on footage like ours, so every lift figure in this report is a craft estimate, not data. Keeping quality up over 200 episodes is a separate problem, and the answer is not more templates. It is a ledger: a library of about 25 to 40 parameterised "devices" (reusable shot recipes) with usage caps and cooldowns, a per-episode fingerprint that is rejected if it is too close to recent episodes, a prop library trained to one house style, and cheap automated QC. Compute stays small: GPU costs under USD 0.25 (about INR 22) per episode, and a one-time style LoRA (a small add-on model trained on our own props) costs under USD 20 (about INR 1,800). Agent hours are the real cost, so the device library is the main lever. Three licence traps (RMBG-2.0, the larger Depth Anything V2 models, and the BBC sound archive) are non-commercial and must stay out.

## Seven moves clear the 10% bar; start with one light on one desk

The table ranks moves by expected lift per hour. It leaves out what is already in the engine (punch-ins, still titles, ease by role, the light sweep, directional blur, safe zones, one gesture family, single-meaning accents, the music clear, the empty x-ray box). Effort is agent-hours, estimated by the researchers.

| # | Do this | Effort | Est. lift |
|---|---|---|---|
| 1 | One light, one desk: a global light vector drives warm two-layer shadows and AO pools; height-linked shadows; slap in from oversize; documents land as separate bodies | 2–3 h | Highest |
| 2 | Props and ink on twos (camera and paper stay on ones) + seeded boil on grease-pencil and stamp edges only | 2–4 h | High |
| 3 | Type that lands: uneven word gaps, offset+blur entries, ban opacity-only fades, hand-stepped money counters | 1–2 h | High (every line) |
| 4 | Day and noir grades (3D LUTs, i.e. colour lookup tables) written in code, plus the vignette moved into ffmpeg with dither | 2–3 h | High |
| 5 | Clean master: lossless (PNG) capture, better encode settings, "Upload at highest quality" on | 1 h | High; protects every other move |
| 6 | Number as evidence object: torn page fraction, receipt length, time card (4–6 devices) | 2–3 h each | High on the money beat |
| 7 | Material transitions, no crossfades: grey dip into the x-ray, paper occlusion, carried-object match cut, mask through a keyhole | 2–4 h each | Med–high, and the main source of variety |
| 8 | Cut-paper edges (1 px bevel and softened alpha) + a lit paper relief rendered once and cached | 2 h | Medium |
| 9 | 2 px luma grain, added last as dither; noir-only halation | 1 h | Borderline, but nearly free |

#1 comes first because the finishing research traces most of the "pasted on" look to one generic black shadow and the same sharpness on everything. The fix is low-frequency, so it survives any transcode (local tests in the film-look notes). #2 matters because code is perfectly smooth and perfectly sharp, and that reads as "After Effects template". motionmaxxing is an Apache-2.0 skill repo whose numbers were **measured from 53 human-made films**. It quantises the drawn layer to `floor(frame/2)*2` while the camera runs on raw frames. Poses are reached in 1 frame and held for 1 to 2. Discrete states such as typing and dials step and are never tweened ([motion.md §7](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)). Boil is an SVG `feTurbulence` feeding `feDisplacementMap` at a scale of about 2 to 3, cycling 3 to 4 seeds on twos (seed = floor(frame/2) mod 4). Small parameter changes swing the result from subtle jitter to annoying wobble, so it needs tuning ([Visini](https://hn.jakechampion.name/reader/https://camillovisini.com/coding/simulating-hand-drawn-motion-with-svg-filters); [MDN](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence)). Keep boil off body type and numbers, because they must stay legible.

The ranking is honest about one thing: **no repo or paper measured a lift**. The researchers flagged their own ">10%" calls as estimates ([motion_code_repos notes](https://github.com/Tejashmakwana/motionmaxxing)). The way to verify is the frame-energy comparison the engine already runs against the reference reel. Our own measurement found the reference cuts about every **2.6 s versus our 6.5 s**, with moves roughly twice as large (`docs/research/repo-review-2026-12.md`). None of the moves above replaces that cut rate. They make each cut look made by hand.

## Texture and weight separate paper from pixels

**Weight (#1).** The strongest "real paper on a desk" cue is a shadow that changes with height. As a cut-out lifts, its shadow offset grows, the blur widens and the shadow lightens. A starting formula: offset 4 + 20h px, blur 6 + 30h px, alpha 0.35 − 0.2h, for lift h from 0 to 1. Raise h just before a move (anticipation) and drop it on landing. These values are the researchers' starting points; the source only gives the rule: a contact shadow under every object, and one key light plus a rim ([world.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/world.md)).

For entrances, "nothing grows from zero". Things decelerate from oversize, with the excess halving every 2 frames ([slop.md M10](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)). vox-director (MIT) names the same move `slap`: start at about 1.35x and snap to 1.0 with no off-screen travel. It also blurs an element's home spot before the element lands ([local-engine.md](https://raw.githubusercontent.com/Alisa0808/vox-director/main/references/local-engine.md)). When pay stubs pile up, each one needs **its own path, rotation and about 0.03 H bounce** (H = frame height), with one arriving late at about 0.6 s. The pile settles by about 2 s and then holds 0.8 to 1.0 s. Moving the group as one block reads as a slide; separate bodies read as cause and effect ([motion.md §4](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)). That is the noir "evidence dropped on the desk" beat, for free.

**Small physical extras, budgeted.** Allow one visible spring per film, and spend it on the end stamp. Overshoot appears on only about 9% of moves in the measured films, and it peaks late (t ≈ 0.65 to 0.70), so it reads as a lean, not a bounce. Technical films get none ([motion.md §3](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)). For the stamp impact, use a decaying sine shake, A·e^(−kt)·sin(ωt), over 6 to 10 frames ([vox-director](https://raw.githubusercontent.com/Alisa0808/vox-director/main/references/local-engine.md)). A press squashes to 0.63 to 0.81 one frame after contact, then releases over about 19 frames ([slop.md U5](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)).

**Grain (#9).** One seeded grain level for the whole film removes banding and makes flat colour look photographed ([world.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/world.md)). The finishing section below gives the recipe and explains why most of it is lost on the phone.

**One blur grammar per film.** motionmaxxing's rule is to choose directional smear, crisp steps or 180° shutter blur, and never stack them. It also says shutter blur is never used on on-twos films ([motion.md §6](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)). We already use directional blur, so shutter blur becomes a per-act alternative, not an addition. Once props go onto twos, keep the smear on the camera and type layers and leave the stepped layer crisp.

**Living holds: a tension to resolve.** The new notes recommend never holding a frame dead for more than 18 frames: keep at least about 1 px/frame of drift, or a low sway of 0.4° at 0.3 Hz on props ([slop.md M5](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)). Our earlier review found that breathing loops are a tell and that drift does not substitute for cuts. The two fit together if drift lives only on the world and the props, landed type stays dead still (the existing rule), and drift is never counted as a "change".

One untested idea worth a 30-minute trial is **misregistration**. Offset a document's ink layer 1 to 2 px from its paper, re-seeded per shot rather than per frame, to mimic letterpress. No source documents it.

## Type, numbers and transitions must argue, not decorate

**Why restraint wins.** Learning research is the firmest evidence in the notes. Removing extraneous words, pictures and sounds improved learning in **23 of 23 tests (median effect size 0.86)**. Highlighting only the essential words worked in **26 of 28**. Repeating the full narration as on-screen text helped less reliably, in 8 of 12 tests ([Mayer, via UNH](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf)). Vox's house style grew from the same rule: "you can't rely on some sort of decoration" ([Fast Company](https://www.fastcompany.com/40575395/voxs-netflix-ambitions-are-just-the-beginning)).

**Type mechanics (#3).** About **56% of gaps between neighbouring elements are 1 frame**, and the gaps are uneven, e.g. 3, 2, 2, 2, 2, 2 frames, with the biggest gap before the key word. Each move lasts about twice its gap so the tails overlap. When words are timed to the voice, they run 8 to 12 frames apart ([motion.md §5](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)). Entries use two channels together: an offset of 16 to 32 px plus 3 to 6 px of blur that clears in 4 to 8 frames. In the measured films, transform entries outnumbered pure opacity fades **3,392 to 584**. Use charcoal (#383837) instead of pure black. To highlight a word, use either a hard 4 to 5 frame selection box or a grease-pencil loop on a 12 fps clock, not both. When a line changes, the surviving words stay where they are ([slop.md T1–T11](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)). Money counters should step through **15 to 23 hand-made values with shrinking steps**, not a linear tween ([slop.md M9](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)). The number itself still needs a primary source.

**Numbers as objects (#6).** "Concrete scales" means comparing an unfamiliar magnitude to a familiar object. Researchers formalised the technique from more than 300 graphics ([Data Visceralization](https://arxiv.org/pdf/2009.00059)), and physical encodings such as sugar cubes for the sugar in a drink are argued to hit harder than the bare figure ([Jansen et al., CHI 2015](https://eprints.lancs.ac.uk/id/eprint/72691/1/OA_2015_04_CHI_DataPhys.pdf)). For Exhibit B, the object should come from the evidence world, not from money imagery:

- **Page fraction:** a 22% strip torn off the pay stub, using a ragged clip-path.
- **Receipt length:** a receipt that keeps feeding past the frame edge.
- **Time card:** the fee converted to hours of work, which needs a sourced wage figure.
- **Stack of documents:** 26 stubs fanned out to show a year.
- **Calendar burn:** the days worked to pay a cost, crossed out in grease pencil.

Drive every proportional object from one `value → geometry` function. Store the citation next to the value in `timeline.json`, so the facts rule is enforced at render time. Avoid flying notes, gold, up-arrows, ticker tape and green-as-money; they read as trading ads.

**Transitions (#7).** motionmaxxing catalogues 20 measured transitions, with two hard rules: **no crossfades between scenes**, and "a generic wipe reads as a template" ([transitions.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/transitions.md)). The on-brand subset for Exhibit B:

- **Grey dip into the x-ray act (T5):** a 4-frame contrast dip that hides the cream-to-navy flip, with the carried object magnified about 1.5x.
- **Paper occlusion (T17):** a new sheet rises over the old one, covering about 62% of its travel in 0.13 s, with no overshoot.
- **Carried-object match cut (T2):** an object keeps its position across the cut to within 0.02 of the frame. Log each handoff in `timeline.json`.
- **Feathered ink wipe (T7):** feather 0.31 to 0.42, about 0.56 s long, starting 0.1 to 0.2 s before the voice line ends.
- **Mask through a prop:** the shape of a keyhole, or the inside of a serif "O", grows until scene B shows through it. Use a keyhole, never a coin hole, given the owner's ruling on coins.
- **Line carry:** the "lines that flow with the people and credits" principle from the Catch Me If You Can titles ([Art of the Title](https://www.artofthetitle.com/title/catch-me-if-you-can/)).

Skip mosaic, glitch, WebGL flashes, tile wipes and colour floods. motion-video-kit (MIT) adds two principles: the foreground becomes the transition, and the next scene never starts from rest ([motion-grammar.md](https://raw.githubusercontent.com/echris6/motion-video-kit/main/business-motion-film/references/motion-grammar.md)).

**Pacing.** No peer-reviewed study ties cut rate to short-form retention. The solid finding is that shot lengths in Hollywood films have drifted towards a **1/f rhythm**: lengths vary, and neighbouring shots resemble each other ([Cutting et al., Psychological Science](https://www.psychologicalscience.org/journals/psychological-science/0956797610361679/)). In practice, cluster fast punch-ins in the loss beat and hold longer on the x-ray payoff, rather than cutting on a metronome. A vendor source warns that attention drops when the shot, caption and sentence shape stay too similar ([CapCut](https://www.capcut.com/create/pattern-interrupt-technique-short-form-video)). So vary the *type* of change, not just the count.

**Use sparingly, if at all:**

- **Mid-reel stamps:** the editorial notes allow one per episode ("VOID", "OVERDRAWN"), but our rule keeps the stamp for the end card. Use a grease-pencil verdict mark mid-reel instead.
- **Powers of Ten zoom:** use it rarely; the constant-octave form, scale = exp(e·ln 21.9), doubles scale about every 2 frames ([NASA APOD](https://science.nasa.gov/image-article/apod-2022-december-4-video-powers-of-ten/)).
- **Rival slop rules:** motionmaxxing calls a serif-italic accent word and grain "slop". Those rules were written for SaaS launch films, and our brand overrides them.

## Finishing: light, grade and encode reach the phone; grain mostly does not

All costs here were measured locally on a 4-vCPU box (ffmpeg 6.1.1, Playwright Chromium; film-look notes). The full finishing graph (grades, vignette, noir halation, grain) runs at **59.5 ms per frame, about 80 s per 45 s reel**. It replaces the current `eq` + `noise` line in `engine/render.js`.

**Lighting and compositing (#1, #8).** Put light-direction variables (`--lx`, `--ly`) on the stage. Every prop's shadow, the light sweep and the iris read from them, so all shadows move together.

- **Shadows:** two stacked `drop-shadow()` filters per cut-out (they follow the alpha shape; box-shadow follows the bounding box). A tight contact shadow plus a soft cast shadow, coloured warm umber on cream and navy-black `#0a1220` in noir, **never black** ([Josh Comeau, via search summary](https://www.joshwcomeau.com/css/designing-shadows)).
- **AO pool:** a faint multiply ellipse under each floor prop grounds it. AO (ambient occlusion) is the soft darkening where an object meets a surface.
- **Paper relief:** `feTurbulence` → `feDiffuseLighting` uses noise as a bump map ([MDN](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/feDiffuseLighting)). Per frame it costs +35 ms, so render it **once to PNG** and multiply it in. For paper boil, pre-render 4 seeds.
- **Cut-paper edge:** a 1 px eroded, blurred rim, lighter on the lit side, plus softened alpha. Playwright edges otherwise look laser-cut. The rim doubles as a light wrap, which must stay subtle ([Nuke LightWrap](https://learn.foundry.com/NUKE/content/reference_guide/draw_nodes/lightwrap.html)).
- **Depth:** 0.6–1.2 px blur on background dressing, never on the hero or text.

**Grade (#4).** Write two 33³ `.cube` LUTs from a short script and commit them:

- **day:** ink lifted to about 3%, a highlight shoulder so paper never clips, warm highlights and cool shadows.
- **noir:** deeper navy, warm gold mids.

Apply them with ffmpeg `lut3d` (tetrahedral, about 13.5 ms/frame), switched on the noir cut times with `enable` ([FFmpeg filters](https://github.com/FFmpeg/FFmpeg/blob/master/doc/filters.texi)). Every episode is then graded identically by construction. Check crimson's drift (ΔE) on a swatch frame, because the stamp is the signature. Third-party film LUTs are only a reference: Spectral Film LUT is **MIT** ([repo](https://github.com/JanLohse/spectral_film_lut)). Move the CSS vignette into ffmpeg's `vignette` with `dither=1`; an 8-bit gradient captured as JPEG is what makes stepped rings.

**Grain (#9).** Use a 2 px, luma-only, frame-animated additive plate as the last step, with a fixed seed across all 200 episodes. Overlay or soft-light blends vanish on near-white paper. Through a 3.5 Mbps H.264 proxy, fine grain kept only **35–44% of its energy**; a VP9 proxy kept 65–79%. Instagram's real transcode ladder is not public. Treat grain as dither, "felt, not seen".

**Halation (#9, noir only).** Halation is the warm glow film shows around bright edges, and it shows mainly against dark backgrounds ([Dehancer, via search summary](https://www.dehancer.com/learn/article/halation)). Use it only on gold and cream lines on navy, at about 14 ms/frame. In daylight the whole paper would glow.

**Skip:** bloom, gate weave, flicker, chromatic aberration, daylight halftone, scanned grain plates, physically based grain (several seconds per frame). Print touches belong on stamps only: 0.6 px crimson misregistration and a static ink-spread filter.

**Encode (#5).** Instagram always re-encodes, to VP9 and, for popular reels, AV1 ([Meta Engineering](https://engineering.fb.com/2023/02/21/video-engineering/av1-codec-facebook-instagram-reels/)). The master just needs to be clean:

- capture PNG, not JPEG q94;
- `crf 17 -tune film -x264-params aq-mode=3`, which protects the dark navy gradients;
- raise `-maxrate` from 16M to 25M (the current cap already binds whenever grain is on);
- explicit BT.709 colour tags, 8-bit yuv420p.

Skip `-tune grain`: the file grew **49%** for almost no gain after the proxy ([x264 tune values](https://github.com/mirror/x264/blob/master/common/base.c)). On the phone, turn on **Upload at highest quality**. It is reportedly off by default and can reset on reinstall ([Instagram Help](https://help.instagram.com/1038071743007909); [PetaPixel](https://petapixel.com/2023/09/08/this-hidden-setting-could-be-making-your-instagram-photos-look-worse)).

## Two hundred episodes need a ledger, not more templates

The model to copy is Mad Men's titles, which ran unchanged as a 36-second sequence across seven seasons while the content changed ([HuffPost](https://www.huffpost.com/entry/7-seasons-of-mad-men-in-3_b_7302608)). Pair that with Vox's approach: no fixed template, and producers free to invent within the brand ([Fast Company](https://www.fastcompany.com/40575395/voxs-netflix-ambitions-are-just-the-beginning)).

**Fixed vs rotating.** A *fixed layer* never rotates: cream paper, gouache, serif plus mono type, grease pencil, the single-meaning accents, the navy x-ray act, the stamp end card, the 8-line shape and the narrator. A *rotating layer* picks one option from each menu per episode and logs it:

| Menu | Options |
|---|---|
| Room | 8–10 |
| Hook device | 6–8 |
| Number device | 8+ |
| X-ray entry | 5 (scan line, lightbox, held to a window, blueprint unroll, negative flip) |
| Carry transitions | 2–3 per episode from a family of about 10 |
| Light mood | 4 (lamp pool, venetian-blind bars, window daylight, a single match) |
| Verdict punctuation | 5 |

The engine adds variety inside each device. Vary the mechanic, not the style: word mechanic (rise, slide, pop, shrink, focus), clock (ones or twos), blur grammar per act, and which single object gets the spring or the light ([motion_code_repos notes, via motionmaxxing runtime](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/runtime/README.md)).

**The ledger.** Write each device once as `engine/devices/<name>.js`, exporting `render(t, params, ctx)` and a schema whose value ranges are curated to the brand. Each episode becomes a JSON shot list (`{device, props, camera, transition_in, ink_marks, params}`), not new code. A registry stores `max_per_episode`, `cooldown_episodes` and last use. The planner rejects a plan whose fingerprint has a **Jaccard index above 0.5** (the share of choices two episodes have in common) against any of the last 10 episodes. Proposed caps:

- No device in consecutive episodes.
- Signature surprises (Powers of Ten zoom, single-take desk pan) at most once in 10 episodes.
- Each room at most once in 7 episodes.

All of these thresholds are proposals; no studio has published its caps.

Writing **25 to 40 devices at 1 to 3 agent-hours each** is the main investment. After that, an episode is a plan plus one signature moment. HyperFrames (HeyGen, Apache-2.0) uses the same HTML, seek-each-frame and ffmpeg model as our engine, and its roughly 450 blocks can be mined for camera and transition code ([hyperframes](https://github.com/heygen-com/hyperframes)). Remotion is free for teams of 3 or fewer, but adopting it means a React rewrite ([Remotion licence](https://raw.githubusercontent.com/remotion-dev/remotion/main/LICENSE.md)).

**Continuity.** Seasons of 25 to 40 episodes shift only the secondary tones (tobacco, steel, olive) and add a season prop room. Two or three recurring easter eggs reward regulars, for example a case number that goes up by one each episode on the folder tab.

**Props: one house look.** Train one house-style LoRA on Z-Image using ostris/ai-toolkit (MIT), from 15 to 25 of our best gouache props ([ai-toolkit](https://github.com/ostris/ai-toolkit)). That is 2,000 to 3,000 steps, about 1 to 2 hours on a Modal L40S at about USD 2/h (INR 180/h) ([Spheron on Modal pricing](https://www.spheron.network/blog/modal-gpu-pricing-2026-per-second-billing/)). Each run costs **USD 2–4 (INR 180–360)**; budget 3 to 4 runs, so **under USD 20 (INR 1,800)**. On the distilled Turbo model, train with the training adapter, because plain training can break the distillation ([RunComfy](https://www.runcomfy.com/trainer/ai-toolkit/z-image-turbo-lora-training)).

**Prop library before generation.** Store each prop as `assets/props/<slug>/` with:

- PNG
- BiRefNet matte (MIT; about 69 ms per image on an A100, so under USD 0.01 per prop) ([BiRefNet](https://github.com/ZhengPeng7/BiRefNet))
- Depth-Anything-V2-Small depth map, for 2.5D parallax
- tags
- LoRA version
- a `uses` counter, capped at 1 use in 7 episodes

The planner checks the library first and generates only on a miss. Keep any AI video (Wan2.2 TI2V-5B, reported Apache-2.0) to under about 10% of screen time.

**Sound and voice.** These are not graphics, but they set the premium ceiling:

- **Sound effects:** about 300 to 600 curated SFX from the Sonniss GDC bundles and Pixabay, both commercial-safe but with no AI training allowed ([Sonniss guide](https://licenseorg.com/guide/music-audio/sonniss); [Pixabay FAQ](https://pixabay.com/service/faq/)). Keep 3 to 5 alternates per hit, with ±1 to 2 semitone and ±2 dB jitter.
- **Voice:** a bespoke narrator from Qwen3-TTS (Apache-2.0). Design the voice once with VoiceDesign, freeze a 20 to 30 s golden reference, then clone it with the Base model ([Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)). The stock speaker "Ryan" is shared with every Qwen3-TTS user.

**QC, cheapest first:**

1. DOM bounding-box checks for safe zones and text collisions during capture.
2. DOM export plus OCR of every on-screen number, diffed against the sourced-facts table.
3. Repetition alarms: pHash per second and CLIP embedding per shot, compared with every past episode.
4. Learned scorers, last: DOVER-Mobile (about 1.4 s per video on CPU) ([DOVER](https://github.com/VQAssessment/DOVER)). Use it only as a regression alarm against approved episodes. It was trained on everyday user video, not noir motion graphics.

**Render and cost.** Once `renderAt(t)` is pure (depends only on t), frame ranges can be split across Chromium workers and concatenated. Estimated GPU cost is **under USD 0.25 (INR 22) per episode** and **USD 50–100 (INR 4,500–9,000) for 200 episodes**, excluding AI video. INR figures use an assumed rate of about 90 per USD.

## Licences and blind spots before building

| Item | Status |
|---|---|
| **RMBG-2.0 (BRIA)** | **NON-COMMERCIAL** (CC BY-NC); use BiRefNet (MIT) instead ([card](https://huggingface.co/briaai/rmbg-2.0)) |
| **Depth Anything V2 Base / Large / Giant** | **NON-COMMERCIAL**; Small only (Apache-2.0) ([repo](https://github.com/DepthAnything/Depth-Anything-V2)) |
| **BBC Sound Effects (RemArc)** | **NON-COMMERCIAL**; a monetised reel counts as commercial ([CDM](https://cdm.link/bbc-gives-away-16k-wav-sound-effects-disallows-using/)) |
| **Stable Audio Open 1.0** | **NON-COMMERCIAL** research licence; newer Stability terms free under USD 1M revenue ([paper](https://arxiv.org/abs/2407.14358v2)) |
| **onetake skill** | **PolyForm NON-COMMERCIAL**: ideas only, no code (already observed) |
| FLUX.1-dev weights | Believed non-commercial, unverified; prefer Z-Image (licence also unverified, check the card) |
| Q-Align / DOVER scorers | Conflicting or unread licence terms; check before use |
| LTX-2 | Free below USD 10M annual revenue ([LTX](https://ltx.io/model/license)) |
| Remotion | Free for 3 or fewer people; otherwise from USD 25/month (INR 2,250) per seat |
| GSAP | Free commercially; restricted only for no-code animation builders ([Webflow](https://webflow.com/blog/gsap-becomes-free)) |
| motionmaxxing, hyperframes, motion-video-kit, vox-director, BiRefNet, ai-toolkit, ACE-Step 1.5 | Apache-2.0 or MIT: fine with attribution |
| Sonniss, Pixabay | Commercial OK; no AI training, no raw redistribution |
| spektrafilm, agx-emulsion (GPL-3.0), flim (AGPL-3.0) | Copyleft, not non-commercial; whether the GPL covers LUTs they generate is unsettled, so use them as reference only. Spectral Film LUT is MIT |

Repos seen only in the awesome-list index (blueprint-animation, papercut-explainer, news-documentary cut-outs and others) have unverified licences ([index](https://github.com/zhuyansen/awesome-claude-video-skills)).

**Blind spots:**

- **No phone-side test yet.** Grain survival used proxy encodes; Instagram's real transcode ladder and bitrate cap are unpublished. A private upload A/B (current master vs finished master), screen-recorded on a phone, is the only real check of the finishing moves.
- **Unread framework docs.** The Remotion, Motion Canvas, Theatre.js and Lottie docs could not be read, and video-shotcraft's 157 shot cards were not enumerated.
- **No retention data.** No Meta or academic data links device variety, or any trick here, to Instagram retention.

## Conclusion

The research shifts what "premium" means for Exhibit B. It is less about adding effects and more about removing the evidence that a computer made the reel: perfect smoothness, opacity fades, uniform timing, objects with no weight and no consistent light, and numbers drawn as charts. Compression sharpens the point: what survives Instagram is low-frequency light, shadow and colour, not fine texture, so finishing money belongs in the light rig and the grade. The repos that measured human-made films agree on this, and so does the learning research on restraint. The second shift is that variety at 200 episodes is a data problem, not a creativity problem. Once devices are seekable functions with caps and a fingerprint check, the agent writes plans instead of code. That is where hours, consistency and novelty are all won. One practical order follows: ship moves 1 to 5 into the engine this week and check them against the reference with the frame-energy meter. Then write the first ten devices with the ledger from day one, because retrofitting caps onto 50 hand-made episodes is the expensive path.
