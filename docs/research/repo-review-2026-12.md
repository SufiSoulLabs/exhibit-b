# Repo review: craft rules for Exhibit B (Dec 2026)

Read: heygen-com/hyperframes (Apache-2.0; `skills/hyperframes/references/{motion,sound,film,captions,story,types/vertical,types/explainer}.md`,
`packages/core/src/safeAreas.ts`), Tejashmakwana/motionmaxxing (Apache-2.0; `references/slop.md`, `sound-sync.md`),
feitangyuan/onetake (PolyForm Noncommercial: ideas only, no code copied), echris6/motion-video-kit (`references/audio.md`),
JohnChow90/video-shotcraft (Apache-2.0; `shots/camera/depth-layer-moves.md`), index: zhuyansen/awesome-claude-video-skills.
**The owner's reference reel and design card still win.** Several "AI tells" in these repos (tracked-caps eyebrow, act tabs,
corner crosses, serif + mono labels on cream) ARE the reference's look; we keep them and earn them with execution.

## Measured: reference vs ours (frame-difference energy, 30 fps)
| | length | hard cuts | cut every | biggest moves (per-second energy) |
|---|---|---|---|---|
| Reference ep002_v5 | 53.9 s | 21 | ~2.6 s | 15.5, 11.2, 7.0, 6.5, 5.2, 4.8 |
| Ours ep002 v3 | 45.3 s | 7 | ~6.5 s | 6.7, 5.5, 4.5 |
"Still very stationary" is mostly this: the reference cuts 3× as often and makes bigger moves. Drift does not substitute.

## Rules adopted (to apply in v4 and the engine)
1. **Carry, don't replace** (onetake): a beat that replaces the one before reads as slides. Each scene grows out of an object
   already on screen (the stub's line 22 becomes the strip; the strongbox's coins become the chart).
2. **Camera with intent, not drift** (hyperframes/motionmaxxing): one-frame snap (punch-in ×1.3–1.8 on the key word,
   then a 0.3–0.6 s tail), hard cuts inside a scene, cut on the fastest frame. Landed titles stay dead still: no sway on
   text; drift only on the world/props. Breathing/floating loops are a tell.
3. **Real parallax needs a gradient** (video-shotcraft): layer speeds 0.35 / 0.7 / 1.4 (≥2× between layers), background
   blurred 2 px + desaturated, foreground blurred 3 px. Our 0.95/1.0/1.12 reads flat.
4. **Ease by role**: arrivals on a long tail (expo.out / power4.out), camera inOut, exits accelerate and are 40–50% shorter
   than entrances. One cubic ease-out on everything looks generated.
5. **Safe zone** (Meta Reels guide via hyperframes): text 14%–65% of height (y 269–1248), 6% side margins. The reference's
   captions sit at ~67.5% (y ≈1296); ours at 70% (1352) are lower than the reference: move up to the reference's line.
6. **Sound has an arc** (motionmaxxing 6a): clear the music 0.2–0.5 s before the biggest hit (the stamp), 1–3 hand-picked
   hits matter more than a hit on every action, music down 6–10 dB while the viewer reads a number. Place a sound's
   transient one frame after its picture. Low end under 150 Hz is inaudible on phones: thumps need a 150–400 Hz body.
   Rotate takes of repeated sounds. Synthesised thocks get rejected; layer real recordings.
7. **Explainer spine** (hyperframes explainer): the object is the explanation, one worked example travels start to end,
   one diagram that grows one part per beat. Matches the props-cast-from-script rule.
8. **End card**: the mark lands once, with weight, built not still; hold short (≤1.4–2 s).
9. **QC by numbers**: measure cuts/energy against the reference each episode (`engine/energy.py`), not just stills.

## Round 2: what reads as premium (read: motionmaxxing world/judgment/type, motion-video-kit quality-bar/motion-grammar/audio,
## hyperframes look, yanliudesign/mono-color-skill (MIT, editorial print), searches for film-look and motion-blur repos)

Audit of ep002 v3 against them, then the rule.
1. **Hero scale.** Our props are spot art: bottle ≈28% of frame width, strongbox ≈52%, on a big empty page ("a small card
   on a void" is the top slop pattern). Premium: one hero object at 45–80% of the frame (60–85% in feature beats),
   cropped decisively by the frame on purpose. A deliberate crop is framing; an accidental edge is a bug.
2. **One gesture family.** v3 stacks specimen brackets + figure line + scrawl + stamp + circle + tallies + coins in one
   reel, several per scene: scrapbook. Premium print: one manual gesture family (our grease pencil) and one printed
   mark (the stamp, now only at the end). Keep the source line, small. Drop brackets as a default.
3. **Emphasis is spent.** Importance budget per line: 1 connective, 2 supporting, 3 the point (≤25% of beats are 3).
   Two type sizes doing the work. Accent keeps one meaning: crimson = the loss/verdict, gold = the invested money.
   v3 uses crimson for tags, scrawls, circles, stamps, figure lines and tabs, so it means nothing.
4. **Light with a source.** Key + rim + falloff + contact shadow, one light logic; a light sweep across the hero once,
   at its moment (the strongbox on "$4,400"). Our light is a static vignette and iris. Blur, grain, light belong to
   the camera: apply them consistently and with motion.
5. **Shutter blur.** Code is perfectly sharp between frames and reads as "computer". Integrate 8 sub-frames (180°
   shutter) on fast moves: the stamp, coins, seams, slams. Our renderer can do it only where needed.
6. **Act out the meaning on the word**, once per reel (e.g. "dodges": the line sidesteps three times; "wallet": the
   strongbox folds shut into a wallet). The strongest moment in the studied films.
7. **Video facts.** An element at 5–8% opacity vanishes in H.264 (our 6% ghost strongbox); use 15–25% or cut it.
   Full-frame linear gradients band; radial + grain is right.
8. **Pastiche warning.** Near-black + gold spark + serif + tracked small caps is the "premium pastiche" default. It is
   also our noir act (the reference's look), so it must be earned: real material (paper, ink, metal), one lit thing,
   no glow.
9. **Sound.** Clear the music 0.2–0.5 s before the stamp; level effects in their own band (~+3–4 dB over the music);
   layered real recordings beat synthesised thocks; music down 6–10 dB while a number is read.
10. **Measure.** Lead-subject share, accent count, motion energy and cuts per reel, against the reference.
