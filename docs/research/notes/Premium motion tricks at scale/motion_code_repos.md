# Premium motion techniques from open-source programmatic-video repos (for Exhibit B's DOM/CSS/SVG + Playwright + ffmpeg renderer)

Method note: researched 2026-12-05. github.com pages and raw.githubusercontent.com files were readable. The GitHub API (`gh`) was refused for these repos in this session, and gsap.com and remotion.dev did not resolve (outside the session's allowed network hosts). So Remotion, Motion Canvas, Revideo, Theatre.js, Lottie and Manim docs were NOT read directly. Anything about them below is marked as unverified. The richest primary sources turned out to be the agent-skill repos (motionmaxxing, motion-video-kit, hyperframes, vox-director). They give measured numbers taken from human-made films.

## 1. Which techniques do the major frameworks and skill repos use that Exhibit B does not?

### Takeaway
The most useful, portable material is a set of measured motion statistics and rules, not framework features. Examples: uneven stagger gaps, overshoot on under 9% of moves, a one-frame snap followed by a soft tail, no crossfades, a constant-octave (log-scale) dive, an "on twos" clock, and a single blur grammar per film. Most of these come from motionmaxxing (Apache-2.0) and motion-video-kit (MIT). Both render plain HTML, seek it frame by frame and encode with ffmpeg, which is the same architecture as Exhibit B, so they port almost one to one into `renderAt(t)`.

### Cited Findings

**Architecture parity (porting is trivial)**
- HyperFrames (HeyGen, Apache-2.0): a composition is an HTML file with `data-start`/`data-duration`/`data-track-index`. Animations sit on a paused timeline exposed via `window.__timelines`. The renderer seeks each frame in headless Chrome (Puppeteer) and encodes with FFmpeg. It has seekable adapters for GSAP, CSS animations, Lottie, Three.js, Anime.js and WAAPI, plus `@hyperframes/shader-transitions` (WebGL), a registry of about 450 blocks (e.g. `npx hyperframes add flash-through-white`), and skills `/hyperframes`, `/style-sampling`, `/reverse-any-video`. — [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)
- motionmaxxing (Apache-2.0; bundles GSAP under the GreenSock Standard License): runtime `runtime/motion.js`. `Motion.film({fps, duration, clock:'smooth'|'twos'})` registers `window.__timelines.main` and `__seek`. `Motion.selfTest` checks that each frame is a pure function of time. — [Tejashmakwana/motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing), [runtime/README.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/runtime/README.md)

**Eases and durations (measured from 53 human-made films, motionmaxxing)**
- 12 named eases with f(0)=0, f(1)=1: softLand (workhorse ease-out, ~12 f), snapSettle (hero entry, 11 f), glide (10 f), cruise (linear), softInOut, gentleIn (9 f), accelExit (13 f), crashOut (17 f), whip (big moves, 7–8 f), crashIn (1.18 overshoot), popOver (peaks at 1.08 at t=0.72 over 15 f), bounceHard (1.48 at t=0.62, 22 f). — [runtime/README.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/runtime/README.md); [references/motion.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)
- Base durations at 30 fps: translate/scale entries 12 f; exits 13–14 f (translate) and 10 f (scale); opacity 6 f in, 7 f out (a helper only); blur 7 f; pooled median move 10 f. — [motion.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)
- Entries should use two or more decaying channels together (offset+blur or offset+scale), not opacity alone. In the corpus, 3,392 transform entries vs 584 opacity fades. About 16% of entries and 25% of exits are 1-frame hard steps. — [motion.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md); [README](https://github.com/Tejashmakwana/motionmaxxing)
- "Nothing grows from zero": decelerate from oversize instead. Logo enters at 0.28 W and shrinks to 0.10 W, with the excess halving every 2 f. — [slop.md M10](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)

**Overshoot / secondary motion / follow-through**
- About 9% of moves overshoot by more than 3%. The overshoot is late (peak t≈0.65–0.70), so it reads as a slow lean, not a fast spring. Allow at most one visible spring per film: snap to 0.9x of target, spring back to 1.0 over ~0.17 s with a small wobble, children staggered 2 f apart with ~0.06 H overshoot. Technical films get no overshoot. — [motion.md §3](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)
- Physical bodies: give each piece its own path, rotation and ~0.03 H bounce, and bring one in late (~0.60 s). The pile settles by 1.8–2.2 s, then holds 0.8–1.0 s as the "weight beat". A group translation reads as a slide; individual bodies read as cause and effect. — [motion.md §4](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)
- Anticipation on the key move only (about 5% of moves): a 3 f drift opposite to travel, or 0.1 s of stillness before a press with a shadow growing just before the burst. — [motion.md §4](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)
- Press/squash: the target squashes to 0.63–0.81 one frame after the press, then releases slower (~19 f) or with a +5% rebound. No ripple rings. — [slop.md U5](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md); [motion.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)
- State morphs: rather than a smooth morph, use a one-frame hard switch to ~90%, then a 3–10% settle over 7–14 f. — [slop.md M8](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)
- Counters: a hand-made list of 15–23 values with decaying steps, not a count-up tween (`M.count` with `skip`, `seed`). — [slop.md M9](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md); [runtime/README.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/runtime/README.md)

**Staggered type**
- About 56% of sibling gaps are 1 f. Use uneven gaps (e.g. 3,2,2,2,2,2 f) with the largest gap before the key word. Each move should last about 2x its gap so the tails overlap. Whole words run 2–5 f apart, or 8–12 f when voice-led. — [motion.md §5](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md); [slop.md M4](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)
- `M.words(el,{mech: rise|slide|pop|shrink|focus, gaps, ...})`. Vary the mechanic across words, with travel of 24/18/13/13% H. Never letter-by-letter typing for display text. Type offset 16–32 px with 3–6 px blur clearing in 4–8 f. Display tracking -1.5% to -5% em. Use charcoal (#383837/#575756) instead of pure black. — [runtime/README.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/runtime/README.md); [slop.md T1–T11](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)
- Highlight a word with a hard-cut selection box for 4–5 f, or with a hand-drawn loop on a 12 fps clock (not both). No underline glow or swipe highlight. — [slop.md T8](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)
- When lines change, surviving words stay put; drop leading words on single frames instead of re-centring. — [slop.md T6](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)
- Slow the final word (one glyph every 3 f, a 10 f gap before the stinger). — [slop.md M11](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)

**Camera**
- One-frame snap reveal (scale ratio 0.56–0.77) plus a 0.3–0.6 s softLand tail, instead of a global ease-out zoom. Push multipliers by duration: 6 f punch ~1.25x; 12–18 f ~1.4x; 20–45 f ~1.5x; 46+ f drift ~2.4x. — [motion.md §8](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)
- Two pushes with different accelerations (fast push, slow drift, accelerating second push). A single ease reads as a keyframe. Parallax layers at 2–2.4x speed ratios. Micro-drift of at least ~1 px/f (0.003 H/f). End the camera still accelerating. — [motion.md §8](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)
- Constant-octave dive: `scale = exp(lerp(0, ln 21.9, e))`, so scale doubles about every 2 f (1→21.9 in 0.53 s). — [motion.md §8](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)
- Impact shake as an exponential-decay sine. Whips sample a 1.2x overscan canvas with directional blur (an affine translate reveals black edges). — [vox-director references/local-engine.md](https://raw.githubusercontent.com/Alisa0808/vox-director/main/references/local-engine.md) (MIT)
- Spend depth of field once, as a single rack focus. Narrow FOV of 25–35° for 3D. — [world.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/world.md)

**Blur grammar, grain, on-twos**
- Pick one per film: (1) directional smear (kernel halves each frame 20→4→2→0 over 3 f; 1–3 trail copies at alpha 0.22/0.12/0.06; length 0.5–1x the frame displacement, under 0.15 W; words 8–30 px, cards 15–35 px, whip 100–140 px), (2) crisp steps, or (3) shutter blur (`render.mjs --shutter 180 --subframes 8`, which averages 8 sub-frames; 4 leaves double outlines). Don't stack them. Shutter blur is never used on on-twos films. The SVG is `<filter id="smear"><feGaussianBlur stdDeviation="20 0"/></filter>`; for diagonals, rotate a wrapper to the travel angle. — [motion.md §6, §10](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md); [world.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/world.md)
- Accumulation motion blur is also documented (deterministic, for 3D product moves) in motion-video-kit `references/product-hero-realism.md`. — [echris6/motion-video-kit](https://github.com/echris6/motion-video-kit)
- On twos: `f = Math.floor(frame/2)*2`. The camera uses the raw frame and the drawn layer uses the quantized frame. Onsets land on even frames. Discrete states (typing, dials) step and are never tweened. One clock per moment. — [motion.md §7](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)
- Temporal grain `--grain 0.03`, one level per film. It removes banding and makes flat colour look photographed. — [world.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/world.md)
- Contact shadow under every object. One key light with direction plus a rim. Bloom only on true light sources. — [world.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/world.md)

**No dead frames / pacing**
- Keep one living element on every hold (drift of 1.1–1.5 px/f). A still stretch over 18 f is a fail unless it is a designed breath (0.6–1.5 s, before a payoff). Holds: reading 0.5–1.2 s, payoff 0.8–1.0 s, hero 1.2 s. Beats shorten through the film (e.g. 1.3, 1.07, 0.70, 0.43 s) and the last lingers ~0.6 s. End hold 0.6–1.4 s. — [slop.md M5, Tm1, Tm4, G3](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)
- motion-video-kit pacing for a 30 s film: ~12–15 compositions; beats 1.4–3.5 s; no motionless stretch over ~0.6 s; frame 0 is a finished composition; reading holds get a slow 3–5% push; end card ~1.5–2 s with gentle drift. — [motion-grammar.md](https://raw.githubusercontent.com/echris6/motion-video-kit/main/business-motion-film/references/motion-grammar.md) (MIT)
- motion-video-kit's six rules: the foreground becomes the transition; one persistent actor across shots; density from hierarchy (a primary move plus supporting staggers plus tertiary detail, overlapping); vary speed (fast exit, slow landing); hard cuts work when subject, scale, direction and material match; show cause and effect. — [motion-grammar.md](https://raw.githubusercontent.com/echris6/motion-video-kit/main/business-motion-film/references/motion-grammar.md)

**Sound coupling (adjacent but cheap)**
- Back-time the music so its ending lands on the end card, with cuts on its beat (`scripts/backtime-music`). — [motion-video-kit](https://github.com/echris6/motion-video-kit)
- 1–3 hand-picked hits rather than a hit on every cut. Clear 8–15 dB before the biggest move. Silence can be the decided climax. — [slop.md S2–S5](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)

**Other repos that are relevant but were not read in depth** (listed in [awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills); licenses not stated in the list):
- video-shotcraft (Apache-2.0 mirror of upstream by Vincentwei1021; Remotion-based): 157 shot recipe cards in `references/shots/` across 10 categories, `references/aesthetic-rules.md`, `references/music-beat-sync.md`, components for digit rolls and flash cuts, and 149 Mixkit SFX. Remotion's own licence applies to its demos. — [JohnChow90/video-shotcraft](https://github.com/JohnChow90/video-shotcraft)
- howseen-ai/claude-motion-design (HTML + Playwright + ffmpeg, the same stack), y-wi/horizon-montage-generic (shared-horizon match cuts), RajaskaJanuardani/motion-craft (43 styles, spline camera), SerenaMugua/news-documentary-video-skill (vintage newspaper cut-outs), Jane-xiaoer/paper-collage-ad-codex, 0xS4N4TG/papercut-explainer, JDhruv14/line-art-animation, chuspeeism/dashi-animationstyle (frame-by-frame Canvas in 7 art styles), moguzbulbul/blueprint-animation (blueprint drawings, relevant to the navy x-ray act). — [awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills)

**GSAP licensing**
- GSAP and all its formerly paid plugins (SplitText, MorphSVG, DrawSVG and others) are free for commercial use since the Webflow relaunch (Standard License effective 2025-04-30; bonus plugins are in the main npm package from 3.13). The only restriction is on "Competitive Products", meaning visual no-code animation builders. — [Webflow blog](https://webflow.com/blog/gsap-becomes-free); [GSAP 3.13 notes](https://gsap.com/blog/3-13/) (via search summary; gsap.com not directly fetchable)

**Remotion licensing**
- Free for individuals, non-profits and for-profits with up to 3 employees. Larger companies need a Company License. You may not resell or relicense a derivative of Remotion. — [remotion LICENSE.md](https://raw.githubusercontent.com/remotion-dev/remotion/main/LICENSE.md)

### Inferences

**Ranked catalogue of portable techniques, by estimated premium-lift per hour of work** (the estimates are mine, from the sources above; none were tested on Exhibit B footage):

1. **Uneven stagger plus whole-word landing on speech** (0.5 h). Replace any uniform delays with gap arrays such as [3,2,2,2,2,2] f, put the biggest gap before the key word, and use offset+blur entries (16–32 px, 3–6 px blur clearing in 4–8 f). Highest lift for the cost because it touches every caption and title.
2. **"Two-channel" entries, no opacity-only fades** (0.5 h, a lint rule). Grep scenes for opacity-only tweens.
3. **One-frame snap + soft tail for punch-ins** (1 h). Exhibit B already hard-punches on key words. Adding the 0.56–0.77 one-frame ratio and a 9–18 f softLand tail (rather than a hold) is the difference between a cut and a "designed" punch.
4. **Living holds / micro-drift** (1 h). Add a global 1–1.5 px/f drift and 0.5–1% scale creep on every hold over 18 f. Prop sway with a low-frequency sine (vox-director's `sway` and `pulse`).
5. **On-twos clock for the gouache props and ink marks only** (1–2 h). `renderAt(t)` quantizes `t` to even frames for the illustration layer while the camera and paper stay on ones. This is the single biggest "hand-made, not After Effects" signal for cut-out work, and it is free variety: per act or episode, choose smooth vs twos (but don't mix within one moment).
6. **SVG line boil on grease-pencil marks and stamp edges** (1–2 h). `feTurbulence` + `feDisplacementMap` with scale 2–3 and a `seed` changed every 2–3 frames (deterministic: seed = floor(frame/2) mod N). Squigglevision-style demos use seeds 0–4 across 5 filters. Apply it only to ink/line layers, never to type that must be read. — sources in §2.
7. **Physical-body choreography for documents** (2 h). Pay stubs and ledgers land as individual bodies with their own path, rotation, ~0.03 H bounce and one late arrival, settle by ~2 s, then hold the "weight beat" for 0.8–1.0 s. This fits the "evidence dropped on a desk" noir idea.
8. **Contact shadows that change with height** (1 h). As a cut-out lifts, the shadow offset grows and the blur widens and lightens. Taken from world.md's contact-shadow rule plus the anticipation note ("shadow growing just before the burst").
9. **Hand-made counter values** (0.5 h). For money figures, a list of 15–23 decaying-step values with a seed, not a linear tween. This is finance-specific and high lift. The number must still be sourced (CLAUDE.md).
10. **One-spring-per-film budget + late overshoot** (0.5 h, a policy). Use popOver (1.08 peak at t=0.72) for at most one beat, and reserve the single visible spring for the stamp.
11. **Constant-octave dive as a transition into the x-ray act** (1 h). Log-scale zoom into a detail of a document (a decimal point, a signature line), then cut to navy. Port: `scale = Math.exp(e*Math.log(21.9))`.
12. **Temporal grain 0.03 + paper tooth** (1 h). A per-frame seeded noise overlay (an SVG feTurbulence with seed = frame, at low alpha, multiply blend) gives one grain level per film.
13. **Exponential-decay sine shake on the stamp impact** (0.5 h): `A·e^(-kt)·sin(ωt)`, over 6–10 f.
14. **Shutter blur (sub-frame accumulation)** as an alternative grammar for smooth acts (2–3 h): render 8 sub-frames per frame and average them in ffmpeg (`tmix`), or with a canvas. Use it only where there is no per-element smear (Exhibit B already uses directional blur, so this would be a per-act alternative, not an addition).
15. **Wipes made from the film's own shapes** (2–4 h each, a library). See §3.

- Variety for 200 episodes: the repos suggest varying the *mechanic*, not the style. Examples: words.mech ∈ {rise, slide, pop, shrink, focus}, the transition type picked from a fixed family of about 8, the clock (ones/twos), the blur grammar per act, and which single object gets the light sweep or spring. A seeded per-episode "grammar card" picking from these sets would give combinatorial variety while staying inside one universe.
- Some motionmaxxing slop rules conflict with Exhibit B's established brand. N12 ("serif-italic accent word" is slop), N20 (grain counts as a ghost decorative), and its dislike of "giant cropped word" and colour-flood wipes are tuned for SaaS launch films. Exhibit B's editorial-serif identity wins per `docs/brand.md`; treat those rules as advisory.

### Gaps
- Remotion docs (`@remotion/transitions` presentations, `spring()` config, `@remotion/noise`, `@remotion/paths` evolvePath), Motion Canvas, Revideo, Theatre.js, Lottie and Manim sources could not be fetched (domains blocked, GitHub API refused). From general knowledge (not verified this session): Remotion has `spring({mass, damping, stiffness})`, `interpolate`, `@remotion/noise` (simplex `noise2D/3D`), `@remotion/paths` (`evolvePath` for stroke-draw), `@remotion/shapes`, and `@remotion/transitions` (fade, slide, wipe, flip, clockWipe, iris, with spring or linear timing). Motion Canvas (MIT) and Revideo (MIT) use generator-based timelines and signals. Theatre.js core is Apache-2.0 and its studio AGPL. lottie-web and ManimCE are MIT. Verify these before relying on them.
- motion-video-kit's 16 mechanisms have no implementation numbers in `motion-grammar.md`.
- video-shotcraft's 157 shot cards were not enumerated (the README doesn't list them).
- No repo gave measured perceived-quality lift; all ">10% lift" rankings above are my estimates.

## 2. Which tricks make cut-out/collage/editorial illustration animation look hand-crafted and premium?

### Takeaway
The hand-crafted recipe has five parts: animate the drawn layer on twos while the camera stays on ones; boil the ink lines with seeded SVG turbulence; give every cut-out a contact shadow and a low-frequency sway or "breath"; land pieces as individual physical bodies with small late overshoot; and slam into place from oversize rather than growing from zero. Paper-collage repos (vox-director, MIT) confirm the sway/pulse/shadow layer model and the slap and pop-settle entrances. No repo documents imperfect registration or paper texture numerically.

### Cited Findings
- vox-director's local engine: `Layer(img, keys, sway, pulse, shadow)`. Keyframes are `{t,x,y,s,r,a,e}`. Sway and pulse are "low-frequency wobble and scale breath so settled pieces aren't fully still". Entrance helpers: `fly_in` (off-screen with overshoot), `slap` (starts enlarged, then snaps in), `drop` (bounce), `pop_settle` (scale 1.35→1.0, fully opaque, in place). The `back` ease can dip scale below 1.0, so use `out` for settles over a full backdrop. An element's home spot is blurred, not dimmed, before it lands. — [vox-director local-engine.md](https://raw.githubusercontent.com/Alisa0808/vox-director/main/references/local-engine.md) (MIT, [repo](https://github.com/Alisa0808/vox-director))
- Look vocabulary in paper-collage skills: hand-cut cut-outs, torn edges, tape, halftone dots, newspaper clippings, flat colour per beat. — [vox-director README](https://github.com/Alisa0808/vox-director)
- On twos: the drawn layer is quantized to `floor(frame/2)*2` and the camera uses raw frames. "Stepped keyframes: reach each pose in 1 f and hold 1–2 f. Run the easing curve across the poses so they read as hand-drawn." — [motionmaxxing motion.md §7](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/motion.md)
- Hand-drawn emphasis loop on a 12 fps clock. — [slop.md T8](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)
- Line boil: feTurbulence feeding feDisplacementMap, animating the parameters over time. Small changes to base frequency and displacement scale move the result from subtle jitter to annoying wobble. Different seeds per element (one demo uses seeds 0–4, scale 2–3). — [Camillo Visini, "Simulating hand-drawn motion with SVG filters"](https://hn.jakechampion.name/reader/https://camillovisini.com/coding/simulating-hand-drawn-motion-with-svg-filters); [Codrops animated animals (squiggle)](https://tympanus.net/codrops/2016/03/21/animated-animals-css-svg); [MDN feTurbulence](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence); [Smashing: SVG displacement filtering](https://www.smashingmagazine.com/2021/09/deep-dive-wonderful-world-svg-displacement-filtering/)
- Paper/print texture and a warm or cool cast matching the key light on light grounds. A contact shadow under each object. — [world.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/world.md)
- Textures shouldn't fade in. They should be born in place, hard (~0.2 s after the headline). — [slop.md M12](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)
- Related repos for collage/hand-drawn looks: SerenaMugua/news-documentary-video-skill (vintage newspaper cut-outs), Jane-xiaoer/paper-collage-ad-codex, 0xS4N4TG/papercut-explainer, pyang5166/gbro-collage-broll, JDhruv14/line-art-animation, haiderfarooq3/khan-explainer (pen draws as voice explains). — [awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills)

### Inferences
- Port recipe for Exhibit B's props (DOM): each prop `<img>` sits in a wrapper with transforms computed in `renderAt(tq)`, where `tq = floor(t*15)/15` for the illustration layer. The camera and paper wrapper use the raw `t`. Sway: `rotate = 0.4°·sin(2π·0.3·tq + seed)`. Breath: `scale = 1 + 0.004·sin(...)`. Both stay subtle and tie to the held-frame rule.
- Boil: a single `<filter id="boil">` per ink layer with `<feTurbulence baseFrequency="0.02" numOctaves="2" seed={floor(frame/2)%4}/>` and `<feDisplacementMap scale="2.5">`. Cycling 3–4 seeds on twos reproduces classic hand-drawn boil. Keep it off body type and numbers (legibility), and perhaps on the stamp's ink edge only after it lands.
- Imperfect registration (my inference, not sourced): offset the ink/print layer of a document 1–2 px from its paper layer, re-seeded per shot (not per frame), to mimic letterpress misregistration. Cheap, and on-brand for cream paper documents.
- Paper-lift shadow: shadow `offset = 4 + 20·h` px, `blur = 6 + 30·h` px, `alpha = 0.35 - 0.2·h` for lift height h∈[0,1]. Animate h to rise before a prop moves (anticipation) and drop on landing. This is the strongest "real paper on a desk" cue.
- The slap entrance (start at ~1.35x, snap to 1.0 with no off-screen travel) fits documents slapped onto a desk, with a 6–10 f decaying shake for the stamp.

### Gaps
- No repo gave numeric values for sway, pulse, shake or shadow (vox-director names them without values). The numbers in Inferences are my starting points.
- No source found on paper fold/curl in DOM/CSS. A CSS 3D `rotateX` on a split element plus a gradient shading overlay is the standard approach, but it was not sourced this session.
- Imperfect registration and gouache-specific texture handling were not documented in any repo read.

## 3. What transition vocabularies exist, and how are they coded?

### Takeaway
motionmaxxing's `references/transitions.md` gives the most complete measured vocabulary: 20 transition types (T1–T20) with frame counts, plus a "no crossfades" rule and "build wipes from the film's own shapes". motion-video-kit adds 16 named mechanisms, such as foreground fly-through, logo-as-portal, perspective fold, persistent rails and card fan. None of these repos publish CSS/SVG code for the transitions, but every one maps to `clip-path`, SVG `<mask>`, transforms or stepped state in a DOM renderer.

### Cited Findings
- motionmaxxing transitions T1–T20 (key numbers) — [references/transitions.md](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/transitions.md):
  - T1 hard cut on peak velocity. T2 carried-object match cut (position within ~0.02, same scale, colour and velocity; log it in a handoff table).
  - T3 effect becomes the next scene (e.g. a burst grows 0.37→0.81 W in 5 f).
  - T4 container replacement (the old one contracts ~9%, the new one appears full size).
  - T5 grey dip (4 f contrast dip hides a light/dark flip; the object is magnified ~1.5x across the dip). This is the right tool for the cream→navy x-ray act change.
  - T6 blur-matched cut (exit blur ramps over 3–8 f; the entrance starts at or above it and resolves in ~8 f).
  - T7 feathered wipe in B's ground (feather 0.31–0.42, ~0.56 s, starting 0.1–0.2 s before the VO line ends).
  - T8 clip-edge or soft-mask wipe through glyphs (~5 f, accelerating; the erase front runs ~0.1 s ahead of the reveal).
  - T9 stair/block wipe (80 px grid steps, no interpolation). T10 mosaic dissolve (cells 1.5–2.5% W; coverage 90/60/35/10/0% over ~0.33 s).
  - T11 zoom-through (1→21.9x in 0.533 s, 3 blank frames, then a container zooms out over 0.62 s). T12 pull-back with snap (one-frame ratio ~0.56, ~0.56 s settle).
  - T13 whip pan (median 8 f, peak ~13% W/frame). T14 scale cut. T15 ground flip by act (a 0.5–0.7 s colour ramp or a growing object; never a white flash).
  - T16 glitch rectangles (up to 6 f). T17 occlusion (a surface rises over old content, ~62% of travel in 0.13 s, no overshoot).
  - T18 1–3 f double exposure. T19 hard word replacement. T20 strobe/reel flip (first 2 f, then 4 f each).
  - Rules: no crossfades between scenes; cuts every 0.3–2.3 s; on voice, cut on spoken words; plan A's last frame and B's first frame together; "a generic wipe reads as a template"; one grammar per film.
- Next scene never starts from rest: the first frame is already moving 105–280 px or blurred. Exits overlap the next entrance by ~2 f. — [slop.md X3, M13](https://raw.githubusercontent.com/Tejashmakwana/motionmaxxing/main/references/slop.md)
- motion-video-kit's 16 mechanisms include: foreground fly-through, logo-as-portal, selection→expansion, materializing result (the shell appears first, then regions fill in order), persistent rails, continuous canvas (the selected item sharp, neighbours blurred), card stack/fan, perspective fold (a panel folds into a strip and the next rises from it), exploded layers, registered decomposition (regions of a source artifact lifted into categories), wall→one actor, and tile wipe (sparingly). — [motion-grammar.md](https://raw.githubusercontent.com/echris6/motion-video-kit/main/business-motion-film/references/motion-grammar.md) (MIT)
- Shared-horizon match cuts (y-wi/horizon-montage-generic). One continuous camera with no cuts (feitangyuan/onetake). — [awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills)
- HyperFrames ships WebGL shader transitions (`@hyperframes/shader-transitions`, e.g. `flash-through-white`) that seek deterministically. — [hyperframes](https://github.com/heygen-com/hyperframes)

### Inferences
On-brand transition family for Exhibit B (about 8, rotated per episode). The DOM ports are mine:
1. **Mask through a prop (logo-as-portal analogue)**: scale a prop's cut-out (a keyhole, a coin hole, the O in a serif word) until its interior becomes scene B. Implement as an SVG `<mask>` or CSS `mask-image` using the prop PNG's alpha at growing scale, with B rendered underneath. Use the constant-octave scale curve.
2. **Registered decomposition**: lift regions of a pay stub (the line items) out of the document into the next scene. Fits the "evidence" theme and doubles as a match cut.
3. **Ink-bleed / feathered wipe in the next ground**: a `mask-image` radial or linear gradient driven by feTurbulence-displaced edges (an ink bleed is turbulence plus threshold via `feComponentTransfer`). Feather 0.31–0.42 of the axis over ~0.56 s, timed 0.1–0.2 s before the VO line ends.
4. **Grey dip, cream→navy**: 4 f contrast dip with the carried object magnified ~1.5x. This replaces any fade into the x-ray act.
5. **Paper occlusion**: a new cream document slides up over the old one (62% of travel in 4 f, no overshoot, contact shadow on the leading edge). No fade.
6. **Carried-object match cut**: a prop holds its position within 0.02 of frame across the cut while the ground changes. Keep a handoff table in `timeline.json`.
7. **Clip-edge wipe through glyphs**: `clip-path: inset()` sweeping across a serif headline in ~5 f, accelerating.
8. **Whip** (already have directional blur): add a 1.2x overscan so edges never show, and cut at peak velocity (t≈0.25).
9. **Strobe/reel flip** for lists (e.g. flipping through receipts): 2 f, then 4 f per plate.

Skip for this brand: mosaic, glitch rectangles and WebGL shader flashes (they read as tech or ad); tile wipe and colour-flood (SaaS house style).

### Gaps
- No repo publishes code for these transitions, so all DOM implementations above are inferred.
- Paper fold/curl transitions, 3D CSS card flips and liquid/ink-bleed reveals were not documented in any repo read. Codrops and CodePen demos of feTurbulence exist (see §2 sources), but the specific ink-bleed recipe was not verified.
- Light leaks and displacement-map transitions: no primary repo source read. (The only related guidance: motionmaxxing calls warm halos and flares "premium pastiche", N11.)
- Licence check: everything cited is Apache-2.0 (hyperframes, motionmaxxing, video-shotcraft mirror) or MIT (motion-video-kit, vox-director), so it is fine for commercial use of ideas and code with attribution. GSAP is free under its Standard License (no-code visual-builder restriction only). Remotion is free only for organizations of up to 3 people. No non-commercial-only licence was found among the sources read. Repos listed only in the awesome-list have unverified licences: check each before copying code.
