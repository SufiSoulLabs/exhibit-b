# HyperStudio v2 — 18 Curated Shot Recipe Cards

Distilled from top motion-design libraries (`video-shotcraft`, `claude-animation-skills`) and our verified **Exhibit B Apex Cinema** craft passes. Every card lists **Intent**, **Style Engine & Keys**, **Motion Core**, **Audio/Beat Hook**, and **Known Pitfalls**.

---

## A. Openers (0.0s – 3.0s — Muted-Scroll Stoppers)

### 1. `masthead-slam`
- **Intent:** Immediate *New Yorker × Monocle* authority frame with a grounded physical object.
- **Style:** `editorial_dossier` (`layout: "masthead"`, `ribbon: "..."`, `hanging_tag: "..."`, `animated_prop: "pocket_watch"|"tape_reel"|"compass"|"hourglass"|"metronome"` or `cutout_image` + `cutout_border: true`)
- **Motion Core:** Double-rule centered `Instrument Serif` masthead settled 100% on Frame 0, swinging 12fps stitched `hanging_tag`, and 12fps living prop wobble over 30fps camera push.
- **Audio Hook:** `heavy_ink_stamp.wav` or `box_thud.wav` on Frame 0–3 + immediate voice entry (`0.05s`).
- **Pitfall:** Never open with weak filler ("So", "And", "Here's") or blank dark frames; Frame-0 edge density must stay in `[0.008, 0.35]`.

### 2. `full-bleed-noir-opener`
- **Intent:** Cinematic editorial documentary opening using atmospheric full-bleed photography without sacrificing HUD legibility.
- **Style:** `editorial_dossier` (`bg_image: "hero_photo.jpg"`, `layout: "masthead"`, optional `callout_pin: {label, x, y}`)
- **Motion Core:** Full-bleed `#bgLayer` photo with gentle Ken Burns drift (`scale 1.02→1.08`), auto-applied `apply_editorial_scrim()` keeping right-rail & bottom-HUD variance ultra-quiet (`std < 5`), and automatic high-contrast noir typography (`contrast > 18:1`).
- **Audio Hook:** Subtle `sub_boom.wav` + room tone into crisp narration.
- **Pitfall:** Pick atmospheric, moody photography rather than busy white-background collages; `apply_editorial_scrim()` protects safe zones automatically.

### 3. `receipt-extrude`
- **Intent:** Consumer-math shock opener revealing hidden charges line-by-line.
- **Style:** `editorial_dossier` (`type: "receipt_tear"`, `items: [{label, value, highlight}]`)
- **Motion Core:** Brushed-slate thermal printer slot extrudes serrated cream receipt rows staggered every `0.25s`, highlighted fee row in `--accent`.
- **Audio Hook:** `receipt_feed_zip.wav` + `detent_click.wav` on each line item.
- **Pitfall:** Hard cap at **5 rows max** (linted by `qa_engine.py`) so bottom rows never collide with captions at `bottom: 432px`.

### 4. `3d-exploded-drop`
- **Intent:** Zero-footage physical curiosity hook ("what's actually inside X?").
- **Style:** `three_breakdown` (`layers: [{label, detail, color}]`)
- **Motion Core:** Chamfered rounded `THREE.ExtrudeGeometry` slabs with procedural studio softbox reflections (`PMREMGenerator` + `MeshPhysicalMaterial` clearcoat) rotating smoothly while separating along a vertical crimson precision axis.
- **Audio Hook:** `whip_whoosh.wav` into beat-locked `sub_boom.wav`.
- **Pitfall:** Keep `preserveDrawingBuffer: true` on `WebGLRenderer` and cap callout cards to 3 rows so the stack clears bottom captions cleanly.

### 5. `branching-thesis`
- **Intent:** Philosophy/strategy hook showing one choice splitting into compounding outcomes.
- **Style:** `minimal_explainer` (auto-cycles Bezier tree, orbital resonance, asymmetry lever, compounding flywheel)
- **Motion Core:** Hand-drawn SVG cel-boil tree draws trunk, primary split, and glowing endpoint pulsing to `vo_env` + beat grid.
- **Audio Hook:** `pen_underline.wav` + crisp `pencil_notch.wav` on split nodes.
- **Pitfall:** Keep headline `<= 7` words so SVG negative space stays `>= 50%`.

---

## B. Proof & Evidence (3.0s – 18.0s)

### 6. `foia-redacted-reveal`
- **Intent:** Investigative "declassified receipt" tension — hiding the smoking-gun phrase until the exact spoken beat.
- **Style:** `editorial_dossier` (`type: "redacted_memo"` or `redact_word: "..."` + optional `ink_annotation: {kind: "circle"|"underline"|"strike"|"arrow"}`)
- **Motion Core:** Black FOIA bars (`HS.redactSpan`) wipe right-to-left via `scaleX` at `ev.reveal_at`, paired with hand-drawn red-ink SVG strokes (`HS.inkAnnotation`).
- **Audio Hook:** `paper_flip_crisp.wav` + `pen_underline.wav` snapped to the reveal word.
- **Pitfall:** Cap memo items at 5 rows max; keep `redact_word` to an exact substring in the headline or clause.

### 7. `bloomberg-waterfall-bridge`
- **Intent:** Break down where every dollar, percentage point, or margin slice goes from start to finish.
- **Style:** `editorial_dossier` (`type: "waterfall"` or `"bridge"`, `steps: [{label, value, total}]`)
- **Motion Core:** Floating stacked delta bars with dashed connector baselines, distinct positive/negative/total editorial fills, and staggered spring growth + animated value tags.
- **Audio Hook:** `mechanical_click.wav` or `detent_click.wav` on each delta bar.
- **Pitfall:** Stick to 4–5 steps with concise labels (`<= 10` chars) and ground every figure in `narration` or `computed_values`.

### 8. `archival-duotone-callout`
- **Intent:** Turn any ordinary photograph or product plate into a cohesive *Monocle / Risograph* editorial print with pinpoint annotation.
- **Style:** `editorial_dossier` (`image: "plate.jpg"`, `photo_grade: "duotone"`, `callout_pin: {label: "SWISS CASE", x: 0.48, y: 0.36}`)
- **Motion Core:** NumPy palette-matched duotone plate enters on Plane 3 (`1.45×` 2.5D parallax) while an architectural brass SVG leader line draws out and springs open the monospace pin tag.
- **Audio Hook:** `dossier_slide.wav` + subtle `pencil_notch.wav` on pin pop.
- **Pitfall:** Keep `callout_pin.x` inside `[0.15, 0.58]` so the right-extending label clears the TikTok/IG right action rail.

### 9. `clause-highlight`
- **Intent:** Ground a bold claim in verifiable primary filing / contract text.
- **Style:** `editorial_dossier` (`type: "document_zoom"`, `clause: "..."`, `highlight: "..."`)
- **Motion Core:** Filing card enters with left crimson border + warm gold highlighter band sweeping across the exact smoking-gun phrase.
- **Audio Hook:** `paper_flip_crisp.wav` + `highlighter_swipe.wav`.
- **Pitfall:** Keep `clause <= 18` words; never paste dense legalese unreadable on a 6-inch phone screen.

### 10. `live-curve-rider`
- **Intent:** Show exponential growth, cost creep, or divergence visually with mechanical authority.
- **Style:** `kinetic_data` (`points: [{x, y}]`, `y_prefix`, `y_suffix`, `transition: "curtain"|"whip_pan"`)
- **Motion Core:** Smooth Catmull-Rom SVG curve draws live with gradient area fill while a floating value pill rides the curve tip and the `132px` monospace hero metric rolls via `HS.odometer`.
- **Audio Hook:** Rising `paper_tick.wav` ticks snapped to beat grid (`--beat-sync`).
- **Pitfall:** Ground every plotted number in `computed_values` or narration to pass `numbers_grounded_in_script_or_sources`.

### 11. `rolling-odometer-stat`
- **Intent:** Turn an abstract percentage or dollar figure into tactile mechanical proof.
- **Style:** `editorial_dossier` (`type: "stat"`, `value`, `prefix`, `suffix`, `segments: [{label, pct}]`)
- **Motion Core:** `168px` serif `HS.odometer` rolls digit-by-digit synced to `ev.reveal_at` above a 2-segment proportional contrast bar.
- **Audio Hook:** `mechanical_click.wav` on odometer lock.
- **Pitfall:** Keep segment labels `<= 12` chars so percentages never wrap inside the 36px bar.

### 12. `side-by-side-reality`
- **Intent:** Contrast marketing myth ("LABEL") vs. verified math ("REALITY").
- **Style:** `editorial_dossier` (`type: "compare"`, `left: {title, bullets}`, `right: {title, bullets}`)
- **Motion Core:** 2-column architectural card grid; muted hairline left column vs. bold `--accent` top-ruled right column.
- **Audio Hook:** `dossier_slide.wav` on entry.
- **Pitfall:** Max 3 short bullets per column (`<= 5` words each) so columns stay airy inside `--safe-zone universal`.

### 13. `atlas-polaroid-route`
- **Intent:** Trace supply chains, geopolitics, or capital flows across genuine geography.
- **Style:** `editorial_dossier` (`type: "map_3d"`, `region: "asia_eu"|"world"|"us"|"eu"`, `stops: [{label, lat, lon, image, highlight}]`)
- **Motion Core:** CSS-3D tilted Natural Earth 110m vector landmass (`templates/shared/map_geo.js`) + 30° graticule + tangent-oriented gliding Bezier transit beacon + optional pinned city Polaroids (`stops[].image`).
- **Audio Hook:** `paper_flip_crisp.wav` + subtle `pen_underline.wav` along the route draw.
- **Pitfall:** Stick to 2–3 stops with distinct coordinates so Polaroid pins never crowd each other.

---

## C. Twist & Climax (18.0s – 26.0s)

### 14. `noir-polarity-flip`
- **Intent:** Signal the "But / Actually" turn visually and sonically in one unmistakable frame.
- **Style:** Any (`"twist": true`, flips `paper` → `noir` or respects `plan.palette` dark surface; pair with `transition: "tear_away"|"iris_snap"`)
- **Motion Core:** Instant polarity inversion + `260ms` `-120 dBFS` hard pre-twist silence drop + `1.2s` HPF sweep riser.
- **Audio Hook:** Preceding scene MUST have `pause_after_s >= 0.30` so voice clears the silence drop cleanly.
- **Pitfall:** Never use pure `#000000` black; rely on curated palette dark grounds (`#141F33`, `#261A18`, `#0F1E19`, `#0E0F12`).

### 15. `verdict-stamp-slam`
- **Intent:** Deliver an unmistakable physical judgment ("60% LOOPHOLE", "LEGAL", "MARKUP").
- **Style:** `editorial_dossier` (`stamp: "..."` or `beats: [{action: "stamp", word: "...", label: "..."}]`)
- **Motion Core:** Tilted `-8deg` bordered ink stamp slams from `scale(1.35)` → `scale(1.0)` on the exact spoken trigger word and pulses on beat.
- **Audio Hook:** `heavy_ink_stamp.wav` snapped to beat grid.
- **Pitfall:** Keep stamp text `<= 16` characters so it never clips the top-right safe margin.

---

## D. Closers, Bespoke Escapes & Reverse-Engineering

### 16. `seamless-loop-bridge`
- **Intent:** Push `Avg Watch % > 100%` by bridging the final clause syntactically into Scene 1.
- **Style:** Any (`"loop": true`, `"ending": "seamless_loop"`)
- **Motion Core:** Final scene holds `0.10s` tail pause with `65ms` quarter-sine audio fade (`<= -26 dBFS` edge RMS) so loop restarts seamlessly.
- **Audio Hook:** Cut filler endings ("Thanks for watching", "Follow for more").
- **Pitfall:** Always verify loop seam with the `audio_loop_and_twist_silence` QA gate.

### 17. `bespoke-hero-escape`
- **Intent:** Break free of all templates when a viral topic demands a one-off custom interactive graphic.
- **Style:** `custom` (`"custom_html": "hero_scene.html"`)
- **Motion Core:** Plain HTML/CSS/GSAP/SVG/Three.js exposing `window.__timelines["main"]` + `window.gm.onFrame`, automatically checked by `givemotion check` (zero DOM overlap/cutoff) and verified by all 25 QA gates.
- **Audio Hook:** Read `DATA.chunks`, `DATA.beats`, and `DATA.vo_env` from the injected `__DATA__` payload.
- **Pitfall:** Always link `./shared/tokens.css` so bundled fonts load offline and safe zones clear IG/YT/TikTok HUDs.

### 18. `reference-motion-clone`
- **Intent:** Reverse-engineer pacing, cut cadence, and visual density from a proven viral reference reel.
- **Style:** Any (`--clone-ref reference.mp4`)
- **Motion Core:** Runs `npx hyperframes diff <ref.mp4> <work_or_out.mp4>` to score cut timing, visual density, and worst-frame delta iteratively.
- **Audio Hook:** Pair with `npx hyperframes measure <ref.mp4>` before scripting to map original beat cadence.
- **Pitfall:** Clone *pacing and motion grammar only* — never copy original copyrighted footage or verbatim narration.
