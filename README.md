# Exhibit B: reel factory

A daily, faceless US-finance Instagram reel, rendered from code.

- `engine/`: HTML frame engine (`page.html`, `lib.js`), Playwright renderer + ffmpeg mix (`render.js`), timeline builder (`build_timeline.py`)
- `episodes/epNNN/`: `episode.json` (script, captions, seams, music), `scenes.js` (one render function per line), `vo/lineN.mp3`
- `assets/`: props (gouache PNGs), music (piano for daylight, jazz for noir), recorded Foley (CC0, see `assets/sfx/LICENSES.md`)
- `docs/brand.md`: the brand card. `docs/reference/ep002_v5_master.mp4`: the reference reel. When they disagree, the reel wins.

Render:

    npm install
    python3 engine/build_timeline.py episodes/ep001      # vo/line*.mp3 -> build/vo.wav + timeline.json
    node engine/render.js episodes/ep001                 # -> episodes/ep001/build/reel.mp4
    node engine/render.js episodes/ep001 --stills 1.5,12 # quick stills

Needs Node, Python 3, ffmpeg and Playwright's Chromium.
