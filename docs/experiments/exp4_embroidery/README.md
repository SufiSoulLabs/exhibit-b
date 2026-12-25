# Experiment 4: he is real, the evidence is sewn (ep019, 22.12.26)

The whole of ep019 embroidered on one strip of denim that slides under him. "NO" unravels and its thread sews "$65"; a sewn
clock of 12 marks carries the payments, the interest running back, and "interest on a timer". No needle on screen: the stitches appearing
say it (owner, 23.12.26).

- `build.sh` rebuilds it (needs the licensed match and burn, per delivered version); `reel.py` draws every frame;
  `text.cjs` the woven labels and captions; `sounds.py` makes the needle and thread sounds (ours, no licence);
  `cues.json` places them.
- Same voice, script and figures as experiment 2. `engine/` is unchanged.
- Critic: REVISE (the hook read "$65 interest if paid in full", the opposite of the fact), then SHIP (`reel_1fps.jpg`).
  Left as is: a sparse second as the noir opens (0:27.5). -15.7 LUFS, true peak -2.4, lowest frame SSIM 0.926. The layout
  sweep can't read this renderer. 
- Owner (23.12.26): "not better than experiment 2. It's not a failure but not good enough." Then: "Don't reject embroidery
  altogether. With more work it can be better." Open, in development; experiment 2 stays the best so far.

## To try next (our reading, not the owner's)
- Evidence, not decoration: sew things that belong in a case (a coat lining with the terms hidden inside, a name tape, a
  garment label, a mended tear), so the cloth has a reason to be there.
- A new layout per scene: he sits in one corner for about 43 of 46 s. Change his size, side and distance.
- More than blue: a different cloth per act (cream linen, green baize, a crimson lining, a black one for the dark act).
- A physical turn, as strong as experiment 2's page tear: a seam rips open.

Owner, later on 23.12.26: "We can do the dark act. The no noir was just a considers for the experiment 2." So the full reel may
have a dark act.

**Second try, in progress:** `lining/` (11.6 s): the promise is sewn on the outside, the terms are in the lining; the seam rips
open through "NO INTEREST". A new cloth, layout and side for him in each scene.
`lining/build.sh` renders it, `lining/lining.jpg` shows before and after the rip. -16.0 LUFS, lowest frame SSIM 0.916. Not judged by
the owner yet.

**Third version, the whole reel:** `coat/` (45.9 s). One coat tells it: the promise is on the outside, the price is in the lining, the
terms are a care label ("do not fall short"), the count is on the back of the embroidery, the timer is a thread burning like a fuse, and the
fix sews the seam shut until one stitch gives on "Otherwise". The end mark is a woven label. Same voice, script and figures.
`coat/build.sh` renders it; `coat/coat_1fps.jpg` shows it. -15.7 LUFS, true peak -2.4, lowest frame SSIM 0.918. No independent critic yet.
Not judged by the owner yet.
