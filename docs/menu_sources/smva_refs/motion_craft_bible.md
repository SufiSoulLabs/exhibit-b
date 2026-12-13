# Motion Craft Bible — HyperStudio v2 (Exhibit B Apex Cinema)

> Broadcast motion-design constitution for our `$0/mo`, local-first **HyperStudio v2** (`givemotion` / HyperFrames) studio — uniting *Monocle × New Yorker × Vox × Bloomberg × Apple Editorial* craft across 4 composable templates ([editorial_dossier](file:///home/antigravity/SufiSoulLabs/social-media-video-agent/templates/editorial_dossier/index.html), [three_breakdown](file:///home/antigravity/SufiSoulLabs/social-media-video-agent/templates/three_breakdown/index.html), [kinetic_data](file:///home/antigravity/SufiSoulLabs/social-media-video-agent/templates/kinetic_data/index.html), [minimal_explainer](file:///home/antigravity/SufiSoulLabs/social-media-video-agent/templates/minimal_explainer/index.html)), shared deterministic motion & typography helpers ([captions.js](file:///home/antigravity/SufiSoulLabs/social-media-video-agent/templates/shared/captions.js), [tokens.css](file:///home/antigravity/SufiSoulLabs/social-media-video-agent/templates/shared/tokens.css), [map_geo.js](file:///home/antigravity/SufiSoulLabs/social-media-video-agent/templates/shared/map_geo.js)), 3-bus EBU R128 studio audio ([audio_engine.py](file:///home/antigravity/SufiSoulLabs/social-media-video-agent/scripts/audio_engine.py)), and fail-closed 25-gate QA ([qa_engine.py](file:///home/antigravity/SufiSoulLabs/social-media-video-agent/scripts/qa_engine.py)).

---

## 1. Visual Hierarchy, Curated Worlds & Editorial Palettes

- **45–55% Quiet Breathing Space:** Never pack every pixel with SaaS cards. Let one high-authority focal visual (a matte gouache/cutout plate, full-bleed atmospheric `bg_image`, living 12fps SVG prop, Bloomberg waterfall chart, or Natural Earth map) own the stage against pre-baked static paper grain ([grain.png](file:///home/antigravity/SufiSoulLabs/social-media-video-agent/templates/shared/grain.png)) and ultra-quiet preset grids.
- **3 Base Structural Worlds (`plan.preset`):**
  - `exhibit_b` *(default)*: Archival Cotton Paper `#F7F3EA` + Prussian-Slate Noir `#141F33`, Crimson `#B82925` / Gold `#E8BC64`.
  - `cartography`: Warm Atlas Cream `#F4EEDC` + Deep Maritime Indigo `#0E1A2B`, Terracotta `#B84A27` / Ochre `#E3B65B` + 54px atlas grid.
  - `terminal_noir`: Blueprint Paper `#F0F2F4` + Broadcast Carbon `#101724`, Editorial Coral `#C7382D` / Brass `#E8BE67` + 36px data grid.
- **3 Opt-In Editorial Palettes (`plan.palette`):** Instantly re-skins video frames, `story_card.png`, and Pillow carousel Slide 2 & Closer cards with verified `--accent-ink` contrast:
  - `ft_salmon` (*Financial Times* salmon stock `#FFF1E5` / claret `#990F3D` / dark `#261A18`).
  - `nyer_ink` (*New Yorker* cream `#FBF8F1` / racing forest green `#154734` / dark `#0F1E19`).
  - `obsidian_gold` (luxury broadcast obsidian `#0E0F12` / burnished brass `#E8C67D` with dark `#0E0F12` `--accent-ink`).
- **80/20 Polarity Rule & Full-Bleed Atmospheric Openers:** Spend ~80% of runtime in Sunlit Paper (`theme: "paper"`) so the single ~20% Noir (`theme: "noir"` or `twist: true`) drop lands like a documentary revelation. Any scene with `bg_image` renders full-bleed on `#bgLayer` with gentle Ken Burns drift, automatic [`apply_editorial_scrim()`](file:///home/antigravity/SufiSoulLabs/social-media-video-agent/scripts/visual_primitives.py) (safe-zone right-rail & bottom-HUD darkening), and auto-noir typography (`contrast >= 18:1`).
- **Monumental Typography & Zero-Cost Balancing:** Bundled offline `Instrument Serif` (display), `Newsreader` (editorial body), `IBM Plex Mono` (kicker/data/folio), and `Inter` (captions), paired with automatic smart quotes/em-dashes (`HS.smartTypo`), `*italic accent*` emphasis (`HS.formatEmphasis`), `tabular-nums`, CSS `text-wrap: balance` (headlines/captions), `text-wrap: pretty` (subtext/clauses), and `hanging-punctuation: first last` (quotes).

---

## 2. Deterministic Motion Physics & Tactile Craft (`captions.js`)

1. **Analytical Damped Springs (`HS.spring`) & Masked Phrase Reveals (`HS.staggerHeadline`):** Every headline, ribbon, stamp, and callout uses closed-form analytical springs — 100% deterministic for random-access headless frame seeking (`givemotion` / HyperFrames).
2. **Frame 0 Must Never Fade From Blank:** Across all 4 style templates, Scene 0 renders 100% settled at `t = 0.00s` (passing the Frame-0 edge-density gate `0.008..0.35` and `min_scene_contrast_ratio >= 4.5`).
3. **12fps "Editorial Twos" Layered Over 30fps Camera:** Set `"motion_cadence": "editorial_twos"` *(default)* so tactile foreground cutouts, living SVG props (`animated_prop`: `pocket_watch`, `tape_reel`, `compass`, `hourglass`, `metronome`), rubber stamps, and swinging `hanging_tag` badges step cleanly at `12fps` while camera moves, 3-plane 2.5D parallax (`0.35×` ground grid, `1.0×` typography, `1.45×` foreground plate/card), and captions glide at silky `30fps`. Set `"motion_cadence": "smooth"` to opt out.
4. **6 Directorial Camera Profiles (`scene.camera`):** `"auto"`, `"push_in"`, `"pull_back"`, `"snap_zoom"`, `"dolly_zoom"`, `"orbit_tilt"`, and `"handheld_doc"`. Never repeat the same camera or archetype 3× in a row.
5. **Live 30fps Voice Envelope (`vo_env`):** Forwarded automatically into every compiled composition (`DATA.vo_env`), driving the whisper-quiet 5-bar Swiss VU meter in `.folio-bar` (`HS.updateVu`), subtle active caption-word breath (`HS.renderCaptions`), 3D emissive glow in `three_breakdown`, and core pulse in `minimal_explainer`.
6. **Shared Dual-Layer Transitions (`HS.transitionStage`):** Supported across `editorial_dossier`, `kinetic_data`, and `minimal_explainer` (`0.28s` cubic-out, zero blank frames, zero DOM overlap):
   - `curtain` *(default)*: Complementary edge-to-edge editorial wipe.
   - `whip_pan` / `push` / `object_carry`: Fast horizontal slide with directional blur on `whip_pan`.
   - `tear_away`: Top-to-bottom lifted paper tear reveal.
   - `page_flip`: 3D perspective `rotateY` turn.
   - `zoom_through` / `zoom_cut`: Punch-in scale handoff.
   - `iris_snap`: Circular iris expansion from center stage.

---

## 3. Signature Broadcast Primitives & Archetypes

- **Monumental Masthead (`layout: "masthead"`):** Centered `Instrument Serif` masthead framed by double horizontal rules, crimson `ribbon`, swinging `hanging_tag`, and grounded hero prop or `bg_image`.
- **Tactile Print & Photo Treatments (`visual_primitives.py`):**
  - `cutout_border: true`: 5px scissors-cut cotton paper sticker contour around transparent cutouts (`add_sticker_border()`).
  - `photo_grade: "duotone"`: Palette-matched Risograph duotone plate grading (`apply_duotone_grade()`).
  - `callout_pin`: Architectural brass SVG leader line + monospace pin (`{label, x, y}`) anchored onto plates/props.
- **Audio-Synced Red-Ink Annotations (`ink_annotation` / `HS.inkAnnotation`):** Hand-drawn `pathLength="1"` SVG `circle`, `underline`, `strike`, or `arrow` timed to exact spoken beats.
- **FOIA Declassification (`type: "redacted_memo"`, `redact_word`, `items[].redact`):** Crisp black bars (`HS.redactSpan`) that wipe cleanly right-to-left on spoken reveal beats (`ev.reveal_at`).
- **Mechanical Rolling Odometers (`HS.odometer`):** 2-digit `clip-path` rolling drums (`tabular-nums`) wired into `editorial_dossier` (`type: "stat"`, synced to `ev.reveal_at`) and `kinetic_data` (`.hero-metric`).
- **Bloomberg Floating-Bridge Waterfall (`type: "waterfall"` / `"bridge"`):** True stacked floating-delta bars with dashed connectors, positive/negative/total fills, and animated value labels.
- **Natural Earth 110m 3D Map (`type: "map_3d"` / `"atlas_orbit"`):** Perspective-tilted vector cartography (`templates/shared/map_geo.js`) with `{lat, lon}` projection, 30° graticule, tangent-oriented gliding Bezier transit beacon, and optional archival city Polaroids (`stops[].image`).
- **Thermal Receipt (`type: "receipt_tear"` / `"thermal_print"`):** Brushed-slate printer slot extruding a serrated receipt line-by-line (max 5 rows for safe-zone clearance).
- **X-Ray Blueprint Loupe (`type: "xray_reveal"` / `"anatomy_split"`):** Brushed-brass magnifying loupe revealing alpha-masked Sobel blueprint structure synced to `ev.xray_at`.
- **Apple-Keynote 3D PBR (`style: "three_breakdown"`):** Chamfered rounded `THREE.ExtrudeGeometry` slabs with zero-KB procedural studio softbox reflections baked once via `THREE.PMREMGenerator` into `scene.environment` (`MeshPhysicalMaterial` clearcoat) + staggered frosted callouts.

---

## 4. Broadcast 3-Bus Audio Craft (`audio_engine.py`)

- **Bus 1 (Voice):** Built-in `DEFAULT_PRONOUNCE` dictionary + currency/number/year normalization + parallel `edge-tts` (`$0/mo`, 2× retry) or local `Kokoro-82M` + `Parakeet` / `map_whisper_to_script()` alignment, or external `--voice-wav`.
- **Bus 2 (Music):** Fractional-delay Karplus-Strong waveguide (`<0.5¢` tuning) + warm detuned Rhodes/string pads + 48kHz studio IR + `-52 dBFS` room tone + 2-band `acrossover` vocal-pocket ducking + `1.2s` pre-twist HPF riser into `260ms` `-120 dBFS` hard silence drop.
- **Bus 3 (Foley):** 16 CC0 tabletop WAVs balanced by Adaptive In-Band Foley Gain Solver + least-squares `--beat-sync` snapping (`fit_beat_grid`) + 2-pass EBU R128 `-14.0 LUFS` / `-1.0 dBTP` mastering verified directly on the encoded AAC `final_video.mp4`.

---

## 5. Rapid Iteration, Packaging & 3-Platform Safe-Zone Discipline

- **Fast Loop:** `--lint-only` → `--stills` (`~4–9s`, checks `givemotion check` DOM collisions, `qa_sheet.png`, `cover_4x5.png`) → full render (`givemotion` default, `-c:v copy` BT.709 mux) → `--only-audio` (`<5s`) for narration/mix tweaks.
- **Complete Packaging Pack:** Every full render emits `cover.png` (9:16 clean Frame 0), `cover_4x5.png` (IG grid center crop), `story_card.png` (editorial bottom-scrim Story share teaser using `social_metadata.story_teaser`), and a 4:5 Slide-2 Resurface + Comment-to-DM Closer carousel styled to `plan.palette`.

| Platform | Safe Zone Flag | Primary Algorithmic Lever | Companion Multiplier |
|---|---|---|---|
| **Instagram Reels** | `--safe-zone ig` (`x ∈ [64, 888]`) | **3s Hold % × Sends/Reach %** + Google Search SEO | Trial Reels A/B (`--hook-variants`) at T+0h → **Slide-2 Resurface 4:5 Carousel** + `story_card.png` |
| **YouTube Shorts** | `--safe-zone yt` (or `ig`) | **Viewed vs Swiped % × >100% Avg Watch** | **`<= 40-char` mobile-safe title** (linted!) + pinned binge/part-2 comment |
| **TikTok** | `--safe-zone universal` or `tiktok` (`x ∈ [64, 780]`, `0px` rail spill) | **Completion Rate × Search Query Match × Debate Comments** | `--safe-zone universal` single master MP4 + Photo Mode Carousel at T+24h |
