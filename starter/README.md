# Starter: a blank vertical reel that already works

Voice, captions timed to it, paper / print / cloth, sound, render and checks. No brand in it. Read `docs/handbook.md` first
for *what* to make; this page is only *how to run it*. Copy this folder into the new project.

**It is for any look, not only paper and cloth.** Those are examples of how to build a material. `scenes.js` is a plain web page: SVG,
canvas, photographs, type, film frames, 3D renders all work, as long as the picture depends only on the time `t`. Add your own
material to `materials.py` or draw it in the scene.

    npm install && pip install numpy opencv-python-headless pillow     # also needs ffmpeg and Playwright's Chromium
    cp -r example myreel && cd myreel      # keep it inside this folder; for another look, empty assets.py and scenes.js
    python3 assets.py                      # bake the pictures
    python3 ../kit.py time .               # no voice yet? the timing is estimated, so you can start on pictures
    python3 ../kit.py still . 0,1,2,3      # LOOK at build/sheet.png
    python3 ../kit.py voice .              # the real voice; every picture timed with K.at() follows it
    python3 ../kit.py render .             # build/reel.mp4 plus the checks (about 3 s per second of film)
    python3 ../kit.py sheet . --fps 15 --from 2 --to 3.5      # every turn, frame by frame

Playwright: in Claude's cloud it is already there. Elsewhere: `npm install playwright && npx playwright install chromium`.

| File | You edit it? | What it is |
|---|---|---|
| `myreel/reel.json` | yes | The words, fonts, caption style, music, sounds |
| `myreel/assets.py` | yes | Bakes the pictures with `materials.py` |
| `myreel/scenes.js` | yes | What happens when. The kit's functions are listed at the top of `page.html` |
| `materials.py` | to add a material | Paper, torn paper, ink plates, halftone, cloth, satin, stitches |
| `page.html`, `render.cjs`, `kit.py` | rarely | Motion helpers and layout check; frames; the pipeline |

**reel.json.** `spoken` is exactly what the voice reads (numbers as words). `caption` is what is shown (digits, `*marked*` words);
word times come from the caption. Per line: `gap` (pause after it), `chunk` (words per caption, default 4),
`color` and `halo` (caption colours when the ground behind that line changes). Captions stay inside the safe box while their `y` is at
most 1375 − 1.75 × the font size (58 px: 1273).
`"music": {"file": "assets/m.mp3", "gain": -18, "in": 0, "silence": [[7.1, 7.4]]}`.
`"sounds": [{"file": "assets/tear.wav", "at": [2, "underneath"], "shift": -0.2, "gain": -8}]`: a line and a word, or seconds.

**Voice and prop studio.** Set `STUDIO_URL` to your own deployed studio (`engine/modal_app.py` in Exhibit B's repository is ours to copy)
and `STUDIO_KEY` in the environment, never in a file. No studio: put recordings in `vo/1.wav`, `vo/2.wav`… and cut-out PNGs in `assets/`.

**Pictures made elsewhere (3D, video, Python).** Write one 1080×1920 JPEG per frame at 30 a second to `build/film/0000.jpg`… and show
them with `K.film(root, 'build/film', count)`. Get the voice first: its length decides how many frames. Test at half size, look, then
render the full size in ranges that can be resumed. A 3D trial in plain Python took about 4 s a frame.

**The critic.** Give `critic.md` and your sheets to a fresh session that has seen nothing else.

**Limits.** Word times are right to about 0.15 s, not exact. The checks see size, position, overlap, loudness and compression.
They cannot read words inside your pictures, or
see ugly, dull or untrue: that is what the sheet, the critic and the owner are for.
