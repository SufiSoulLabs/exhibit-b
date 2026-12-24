# Exhibit B's looks, and how each is made

**From another project? Make your own first six stills before reading this** (handbook, part 5). These are worked examples of how a
look develops, not a style to reuse.

| Look | Where it stands (owner) | How it is made | Folder |
|---|---|---|---|
| Noir desk, painted props | The house look; champions ep002 v5 and ep005 v17 | Browser engine: one desk, one lamp, painted props | `engine/`, `docs/brand.md` |
| Real bust, printed world | "The best experiment so far" | One plate per ink; clear the dark ink under bright objects; torn paper; a page tear as the turn | `exp2_real_bust_printed_world/` |
| The same, without a dark act | "I don't know if it's better than experiment 2" | The page tears onto red; a block print presses the end mark | `exp3_no_dark/` |
| Embroidery | "Not good enough" yet; "with more work it can be better" | Satin stitches as lit threads over woven cloth; second try: the terms hidden in the lining, a seam rips | `exp4_embroidery/` |
| Half noir, half two-ink | Parked, no verdict | A filter over the finished film. It tints flame, lamp and text too: ink the parts, not the frame | `exp1_half_indie/` |
| Sun print | Liked as a sample | Not built yet | `style_samples/` |
| Polish poster | Maybe | Not built yet | `style_samples/` |
| Shadow puppets, liquid light, scratched film | Not liked | – | `style_samples/` |

Folders are beside this file. Films to watch: `docs/reference/`.

**What the choices so far have in common:** made by hand, physical, calm, a little dry. One real thing in a made world.
No mechanism shown when the result already tells it. Drama from one well-prepared moment, not from many effects.

**Making paper, print and cloth** (functions in `starter/materials.py`)
- *Paper:* a torn edge needs a pale core showing, 5–9 px wide and uneven. Lay sheets 1–3° off straight, overlap them, and let
  every sheet cast its own shadow.
- *Print:* one plate per ink, at different angles, 2–6 px out of register. Hold the dark ink back where the bright one prints,
  or it goes muddy. Dots 9 px apart survive Instagram. Print the parts, never the words that must be read or the light.
- *Cloth:* quiet weave, big soft folds. The stitches carry the richness: each one a dark edge, a body and a thin highlight.
  Change stitch direction between areas; that is what reads as thread. Heavy letters sew well, thin ones do not.
- *The turn:* a tear or rip runs first (about 0.3 s), then opens faster and faster (about 0.4 s). Broken threads or the paper's
  pale core on both edges. The next scene is already finished underneath.
