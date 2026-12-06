# Film-look and finishing ("the last 10%") for code-rendered 2.5D reels

Scope: finishing techniques that make HTML/CSS/SVG frames (Playwright capture) plus an ffmpeg encode look premium, on a CPU-only Linux box with a 3–6 min render budget. Fit to the Exhibit B look: cream paper desk, gouache cut-outs, a navy noir act.

Access notes. In this session, fetches to ffmpeg.org, help.instagram.com, blog.dehancer.com, premiumbeat.com and joshwcomeau.com failed because those domains are outside the allowed network. GitHub raw files were reachable, so the ffmpeg docs were read from the FFmpeg GitHub mirror (`doc/filters.texi`) and the x264 tune values from the x264 source. Findings from other sites come from search-result summaries and are marked that way. Claims marked **[Local test]** were measured in this session with ffmpeg 6.1.1 and Playwright Chromium on a 4-vCPU box, using a 6 s excerpt (180 frames) of `exhibitb_002_v4.mp4`. The scripts are in `/tmp/claude-0/s/151056583967/scratchpad/bench/` and `/tmp/claude-0/s/151056583967/scratchpad/pw/`.

Current pipeline, from `engine/render.js`: frames are captured as **JPEG quality 94** (line 57) and then encoded with `eq=contrast=1.06:gamma=.97:saturation=.95,noise=c0s=7:c0f=t`, `libx264 -preset slow -crf 18 -maxrate 16M -bufsize 32M -pix_fmt yuv420p` (line 160).

---

## 1. Grain: plates vs procedural, size and intensity that survive Instagram, per-frame animation

### Takeaway
Procedural, temporally animated, luma-only grain added at the end in ffmpeg is cheap (about 1–8 ms/frame) and good enough. Scanned plates add licensing and IO cost and no proven gain at 1080p. Most grain does not survive Instagram's re-encode. Fine per-pixel grain loses about 55–65% of its energy through a 3.5 Mbps H.264 pass. Coarser grain (2–3 px) keeps a slightly larger fraction but has less absolute texture at the same amplitude. Treat grain as texture that holds the image together and hides banding, not as a visible "film" signature. Expect the phone to show perhaps a third to three-quarters of what you put in.

### Cited Findings
- ffmpeg `noise` filter options: `all_strength/alls` (0–100, default 0), per-component `c0s..c3s`, `all_seed`, and flags `allf`/`c0f`: `a` averaged temporal noise (smoother), `p` noise mixed with a (semi)regular pattern, `t` temporal (the pattern changes every frame), `u` uniform (Gaussian otherwise). Documented example: `noise=alls=20:allf=t+u`. — [FFmpeg filters.texi (GitHub mirror)](https://github.com/FFmpeg/FFmpeg/blob/master/doc/filters.texi)
- ffmpeg `blend` has `grainmerge`/`grainextract` modes and per-plane `c0_mode`, `c0_opacity`, and `c0_expr` (for example `A+(B-128)`). — [FFmpeg filters.texi](https://github.com/FFmpeg/FFmpeg/blob/master/doc/filters.texi)
- `mattdesl/glsl-film-grain` (MIT) builds grain from 3D simplex plus periodic noise. Its signature is `grain(texCoord, resolution, frame, multiplier=2.5)`, and the frame index animates it. The README says it is fairly expensive but looks more realistic and moves better than a hash. — [glsl-film-grain index.glsl](https://github.com/mattdesl/glsl-film-grain), license read from the repo's LICENSE (MIT, 2015)
- Martins Upitis's grain shader (the basis for the above) found that procedural grain never tiles but does not look like real film granularity. He extracted noise patterns from film photos and added variable grain size, luminance-dependent reduction and colour-noise controls. — [devlog-martinsh (search summary)](https://devlog-martinsh.blogspot.ca/2013/05/image-imperfections-and-film-grain-post.html)
- ChickenDream is a physically based grain generator for VapourSynth/AviSynth+, based on Newson et al. 2017, "Realistic Film Grain Rendering" (IPOL). Its README warns that it "is very slow and can take several seconds (multi-threaded) for a single FHD frame", needs **linear light**, 32-bit float gray/RGB, and has moved to GitLab. — [chickendream README](https://github.com/EleonoreMizo/chickendream); [IPOL paper](https://www.ipol.im/pub/art/2017/192)
- The three.js FilmShader is static noise plus scanlines and reads more like TV static than film. — [search summary: three.js FilmShader](https://sources.debian.org/src/three.js/111%2Bdfsg1-2/examples/jsm/shaders/FilmShader.js)
- Instagram re-encodes uploads, and fine grain is especially vulnerable. Vendor and forum advice is to use moderate grain and possibly a slightly oversized grain structure. This is opinion, not tested data. — [Visnalize compression guide](https://visnalize.com/blog/instagram-media-specs-compression-guide); [vanceai](https://vanceai.com/posts/how-to-improve-instagram-video-quality/)
- **[Local test] Grain survival.** Metric: median over 32×32 blocks of the standard deviation of (luma − 5×5 box mean), measured on frames sampled every 30th frame. The excerpt was decoded from the existing reel, which already carries `noise=c0s=7` grain. The clean re-encode measured 2.98. Grain was added as a luma-only additive plate (`blend c0_expr=A+(B-128)`, `noise=alls=12:allf=t`), generated at 1/1, 1/2 and 1/3 resolution and bicubic-upscaled:
  | grain size | master crf18 | after x264 3.5 Mbps (proxy) | kept | after VP9 2 Mbps (proxy) | kept |
  |---|---|---|---|---|---|
  | 1 px | 7.27 | 2.54 | 35% | 5.76 | 79% |
  | 2 px | 5.20 | 2.12 | 41% | 3.84 | 74% |
  | 3 px | 4.14 | 1.83 | 44% | 2.69 | 65% |
  | none (clean) | 2.98 | 1.61 | – | 1.52 | – |
  The proxies stand in for Instagram's real ladder, which is not public (see Gaps). The 5×5 high-pass under-measures coarse grain, so coarse-grain survival is slightly understated.
- **[Local test]** The current `noise=c0s=7:c0f=t` at crf18 measured 5.32, then 1.94 after the x264 proxy and 3.43 after the VP9 proxy.
- **[Local test]** An *overlay*-mode grain blend (`blend c0_mode=overlay:c0_opacity=.35`) barely registers on the cream paper (3.18 versus 2.98 clean). Overlay and soft-light suppress grain in near-white areas, and this world is mostly near-white paper. Use additive/grainmerge instead.
- **[Local test] Bitrate cost of grain at crf18 / preset slow** (6 s clip): clean 19.9 MB (≈27 Mbps), 1 px grain 58.9 MB (≈78 Mbps), 2 px 36.4 MB (≈49 Mbps), 3 px 32.0 MB (≈43 Mbps). With the production cap `-maxrate 16M -bufsize 32M`, 2 px grain came out at 13.35 MB (≈17.8 Mbps actual) and kept 4.71 of 5.20 grain energy (≈90%). **The current 16M cap is already binding whenever grain is on.**
- **[Local test] Cost:** `noise` on luma ≈ 0.9 ms/frame over decode. A half-res grain plate (generate, gblur, upscale, blend) ≈ 7.5 ms/frame over decode. For 1,350 frames (45 s), both together add well under 15 s.

### Inferences
- **Recommended grain (rank: high, cost: trivial).** Replace `noise=c0s=7:c0f=t` with a **2 px, luma-only, temporally animated, additive** plate at the end of the chain, after grade and vignette so it also dithers gradients:
  ```
  color=c=0x808080:s=540x960:r=30,format=gray,noise=alls=12:allf=t,gblur=sigma=0.5,
    scale=1080:1920:flags=bicubic,format=yuv420p[g];
  [graded][g]blend=c0_mode=grainmerge:c0_opacity=0.6:c1_mode=normal:c1_opacity=1:c2_mode=normal:c2_opacity=1:shortest=1
  ```
  - **Chroma grain stays off.** Chroma noise costs bitrate and reads as "digital colour noise" after 4:2:0.
  - **Luma weighting.** Film grain peaks in the midtones. In a near-white paper world, extra highlight grain is welcome because it makes the paper feel tactile. If shadows in the noir act get crunchy, lower the opacity per act with `enable='between(t,A,B)'` on a second blend.
  - **Amplitude.** About alls 10–14 at 2 px gives a master HP-std around 5. On the evidence above, the phone ends up with about 2 (x264-like) to 4 (VP9-like). That is "felt, not seen", which suits artist-classy better than visible film grain.
- Use the same grain seed scheme for every episode (`all_seed` fixed) so the texture is a constant across 200 episodes.
- Skip scanned grain plates. At 1080×1920 the evidence above says detail is mostly lost after upload. Plates also need a licence, a 45 s loop with no visible repeat, and IO. Physically based grain (ChickenDream) is far over budget at several seconds per FHD frame.
- Grain alone will not make the image stop looking "computer-sharp". That comes from section 4 (light, shadow, softness), which survives compression much better than grain.

### Gaps
- Instagram's actual Reels transcode ladder (codec per tier, bitrates, whether it ever applies AV1 film-grain synthesis) is not published. The x264 3.5 Mbps and VP9 2 Mbps proxies are assumptions, not Meta's settings.
- No phone-side A/B was possible. A real upload test (same clip, three grain sizes, check on device) is still the only ground truth.
- No open-licence scanned 35 mm grain plates with clear terms were verified.

---

## 2. Halation, bloom, gate weave, exposure flicker, vignetting, chromatic aberration, highlight roll-off: which help and which read as cheesy

### Takeaway
For this brand the helpful set is: (a) a **dithered vignette applied in post** in place of the CSS one, (b) **soft highlight roll-off** built into the LUT, and (c) **subtle halation only in the noir act**, where bright gold, cream and coral lines sit on navy, which is where halation physically shows. Skip gate weave, exposure flicker and chromatic aberration. They signal "projected film", which is not this world's camera (a desk under a lamp). Viewers also read them as Instagram filters, and they fight the "nothing leaves the frame" rule.

### Cited Findings
- ffmpeg `vignette`: `angle/a` (default `PI/5`, clipped to [0, PI/2]), `x0`/`y0` (default w/2, h/2), `mode` forward/backward, `eval` init/frame (so the centre can follow the iris), `dither` (on by default), `aspect`. — [FFmpeg filters.texi](https://github.com/FFmpeg/FFmpeg/blob/master/doc/filters.texi)
- How halation is built: threshold the linearised image so only true highlights pass. One colorist node defaults to a soft threshold of 0.5, and Boris FX Sapphire defaults to 1.7 in scene-linear. Blur at two radii (r and 2.5r), tint orange near the edge and red further out, and **screen** it back. — [Boris FX Sapphire Halation](https://borisfx.com/documentation/sapphire/ofx/halation/); [ComfyUI Colorist Halation node](https://comfy.icu/node/ColoristHalation) (search summaries)
- Dehancer: halos are usually visible only against **darker backgrounds**. They get stronger and more orange with exposure and turn redder further from the source. Imgix describes halation as an *edge* effect and says to use bloom instead for an all-highlights glow. — [Dehancer halation](https://www.dehancer.com/learn/article/halation); [imgix Video VFX Halation](https://docs.imgix.com/apis/video/vfx/video-vfx-halation) (search summaries)
- Open spectral film simulations expose halation and scattering as separate size and strength parameters. spektrafilm and agx-emulsion are by the same author, and spektrafilm now ships as a darktable 5.8 module. — [spektrafilm](https://github.com/andreavolpato/spektrafilm) (GPL-3.0, LICENSE read); [agx-emulsion](https://github.com/andreavolpato/agx-emulsion) (GPL-3.0, LICENSE read); [darktable spektrafilm module](https://docs.darktable.org/usermanual/5.8/en/module-reference/processing-modules/spektrafilm/)
- ffmpeg `chromashift` (cbh/cbv/crh/crv, edge smear/warp) and `rgbashift` shift planes *globally*. Neither does radial, edge-only aberration. — [FFmpeg filters.texi](https://github.com/FFmpeg/FFmpeg/blob/master/doc/filters.texi)
- `eq` and `crop` accept per-frame expressions in `t`/`n`, so flicker and weave are possible in one filter each (`eq ... :eval=frame`). — [FFmpeg filters.texi](https://github.com/FFmpeg/FFmpeg/blob/master/doc/filters.texi)
- **[Local test] Cost per frame over decode:** vignette with dither ≈ +2.1 ms; halation (split, lutyuv threshold, gblur σ14, colorchannelmixer tint, screen at 0.18) ≈ +13.6 ms; weave (crop with sin expressions, lanczos rescale) plus flicker (eq brightness expression) ≈ +1.2 ms. All are negligible against a 3–6 min budget.

### Inferences
- **Vignette in post (rank: high, cost: trivial).** The CSS radial-gradient vignette is rendered in 8 bits, captured as **JPEG q94** and re-quantised by x264, which is the recipe for stepped rings in the violet-grey falloff. Move it to ffmpeg *before* the grain: `vignette=angle=PI/5:x0=w/2:y0=h*0.46:dither=1`, with `eval=frame` and x0/y0 expressions if it must follow the iris. Grain after the vignette dithers whatever banding is left. Keep the brand's violet-grey edge tint as a separate subtle `colorbalance` or LUT element, because `vignette` only darkens.
- **Highlight roll-off (rank: high, cost: in LUT).** The cream paper sits near the top of the range. A shoulder that compresses the top 10% and keeps paper off pure 255 makes white read as paper under light rather than a screen. Put it in the LUT (section 3) rather than in `eq`.
- **Halation in the noir act only (rank: medium, cost: ~14 ms/frame).** Example chain, enabled only in noir:
  ```
  [v]split[a][b];
  [b]lutyuv=y='if(gt(val,200),(val-200)*3,0)':u=128:v=128,gblur=sigma=14,
     colorchannelmixer=rr=1:gr=.35:br=.12:rg=0:gg=0:gb=0:rb=0:bg=0:bb=0[h];
  [a][h]blend=all_mode=screen:all_opacity=0.15:enable='between(t,NOIR_IN,NOIR_OUT)'
  ```
  The threshold must sit above the cream paper. In daylight the whole paper is above any sensible threshold and would glow, which is the "premium pastiche" look to avoid. That is why halation is noir-only. A second, wider blur (σ×2.5) at lower opacity gives the two-radius falloff from the sources.
- **Bloom: skip.** The brand already says no glow-heavy look, and the paper is bright everywhere.
- **Gate weave and exposure flicker: skip, or at most a sub-pixel "breathing camera".** If used, do it as a sub-pixel CSS transform on the stage (±0.3 px, low-frequency). Do not crop and rescale in ffmpeg: that zooms the frame by about 1.5% and can break the "nothing leaves the frame" rule for stamps near the edges. Flicker also spends bitrate on global changes and reads as a broken lamp.
- **Chromatic aberration: skip.** Edge-only CA needs a radial mask and per-plane warp in ffmpeg (expensive `geq`) and reads as a lens/glass artefact, which a paper-and-ink world does not have. A printed-ink equivalent is misregistration (section 5).

### Gaps
- No primary source was reachable that measures viewer perception of these effects (premium versus cheesy). The judgment above is an inference from the brand rules and the halation physics sources.
- Dehancer and imgix pages were not fetched directly (domain blocked). Their content comes from search summaries.

---

## 3. Colour grading: 3D LUTs via ffmpeg lut3d, open film-emulation LUTs and licences, split-toning for noir, consistency across 200 episodes

### Takeaway
Write **two LUTs in code** (daylight and noir), commit them as `.cube` files, and apply them with `lut3d` (about 13 ms/frame, tetrahedral), switching on the cut times with timeline `enable`. That makes every episode identical in grade by construction. Third-party film LUTs are a licensing and look risk. Use open spectral simulators (MIT Spectral Film LUT is the cleanest licence) only as a *reference* to tune your own curve and crosstalk numbers.

### Cited Findings
- `lut3d` reads `.3dl`, `.cube`, `.dat`, `.m3d` and `.csp`. `interp` options are nearest, trilinear, tetrahedral, pyramid and prism, and `interp` can be changed at runtime by command. — [FFmpeg filters.texi](https://github.com/FFmpeg/FFmpeg/blob/master/doc/filters.texi)
- `lut3d`, `colorbalance`, `curves`, `colortemperature`, `vignette`, `noise` and `gblur` are listed with timeline support (flag `T`), so `enable='between(t,a,b)'` works. — local `ffmpeg -filters` output, ffmpeg 6.1.1
- **[Local test]** `lut3d=file=noir_split.cube:interp=tetrahedral` on 1080×1920: ≈ +13.5 ms/frame over decode, about 18 s for a 45 s reel. A 33³ cube written by a 25-line Python script is about 0.97 MB.
- Open film-emulation projects and licences (licence files read on GitHub):
  - **Spectral Film LUT** (JanLohse), **MIT**, © 2026. A GUI that generates LUT files from published spectral film datasheets. — [repo](https://github.com/JanLohse/spectral_film_lut); [docs](https://janlohse.github.io/spectral_film_lut/)
  - **spektrafilm** (andreavolpato), **GPL-3.0**. Spectral negative/print simulation with halation and scattering parameters; also a darktable 5.8 module. — [repo](https://github.com/andreavolpato/spektrafilm)
  - **agx-emulsion**, **GPL-3.0**. Physically based Kodak/Fuji looks with grain, couplers and halation. — [repo](https://github.com/andreavolpato/agx-emulsion)
  - **flim** (bean-mhm), **AGPL-3.0**. An experimental film emulation transform. — [repo](https://github.com/bean-mhm/flim)
  - **Fotufilm**, an open-source film simulation engine with a CLI. Licence not checked. — [pixls.us thread](https://discuss.pixls.us/t/fotufilm-an-open-source-film-simulation-engine/60539)
- Q-DDL "800+ free LUTs" is reported as CC BY 4.0, which requires attribution. G'MIC colour presets are .cube downloads from a CeCILL-licensed project, but the presets' own licence is unclear. Several "free" LUT sites state terms only informally. — [Digital Production (search summary)](https://digitalproduction.com/2020/01/22/kostenlos-ueber-800-3d-luts.md); [G'MIC presets](https://gmic.eu/color_presets/inavision_sample_1.html)

### Inferences
- **LUT approach (rank: high, cost: ~13 ms/frame).**
  - `assets/grade/day.cube`: a gentle S-curve with lifted blacks (ink at about 3% rather than 0) and a highlight shoulder (paper never clips). Warm highlights (+R, −B ~1%) and cool shadows (+B ~1.5%) give a split-tone that matches "dusk" without changing the brand hexes much.
  - `assets/grade/noir.cube`: deeper navy shadows, warm gold mids and highlights, and slightly lower saturation except gold and coral.
  - Apply:
    ```
    lut3d=file=day.cube:interp=tetrahedral:enable='not(between(t,N1,N2))',
    lut3d=file=noir.cube:interp=tetrahedral:enable='between(t,N1,N2)'
    ```
    The slash-cut transition hides the hard switch.
  - The generator script and the `.cube` files live in the repo, versioned. Every episode then gets bit-identical grading, which keeps the look consistent across 200 episodes.
- **Brand-hex drift.** A LUT moves the brand colours (crimson #C62828, brass, teal). Validate by rendering a swatch frame through the LUT and checking ΔE. Keep crimson within a small ΔE, because the stamp is the signature.
- **Reference, not import.** Generated LUTs from the GPL/AGPL tools are tool *outputs*; whether the GPL reaches them is a legal question to confirm. The MIT Spectral Film LUT avoids the question. The cleanest path is still a self-authored LUT whose numbers you tune by eye against a reference export.
- Replace the existing `eq=contrast=1.06:gamma=.97:saturation=.95` with the LUT (fold those values into it), so the chain has one tone operator, not two.

### Gaps
- The specific film-emulation LUTs were not test-rendered against the brand palette.
- Whether GPL-3.0 covers LUT files generated by spektrafilm or agx-emulsion was not established.

---

## 4. Lighting and compositing realism for 2.5D cut-outs: contact shadows, AO, light-driven cast shadows, paper normal maps, light wrap, depth of field, haze

### Takeaway
This is where the biggest perceived lift is. "Pasted on" comes from one generic shadow, black shadow colour, and identical sharpness for everything. The fix:
- two-layer, colour-tinted shadows (tight contact plus soft cast) driven by **one global light vector**;
- a faint multiply AO pool under each prop;
- a lit paper relief (feTurbulence → feDiffuseLighting), rendered once and cached;
- a 1–2 px light-wrap or edge softening on cut-out alpha;
- slight depth blur on far or background layers.

All are cheap in Chromium if static. Per-frame SVG lighting costs about +35–70 ms/frame.

### Cited Findings
- `filter: drop-shadow()` follows the element's alpha shape, while box-shadow follows the bounding box. That makes drop-shadow the right tool for irregular cut-outs. Stacked drop-shadows are space-separated and the first listed sits on top. Layered shadows (Tobias Ahlin and Josh Comeau technique) look more realistic than a single shadow. Comeau's article was last updated 27 Apr 2026. — [Josh Comeau, Designing Beautiful Shadows](https://www.joshwcomeau.com/css/designing-shadows) and [CSS-Tricks](https://css-tricks.com/?p=352082) (search summaries; the page itself was blocked)
- `feDiffuseLighting` lights an image using its **alpha channel as a bump map**. `feTurbulence` makes Perlin noise in all channels, including alpha, so a `feComponentTransfer`/`feFuncA` step may be needed for opacity. Creative Bloq and Codrops build rough paper as turbulence → diffuse lighting with a distant light. — [MDN feDiffuseLighting](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/feDiffuseLighting); [MDN feTurbulence](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence); [Codrops feTurbulence](https://tympanus.net/codrops/2019/02/19/svg-filter-effects-creating-texture-with-feturbulence/); [Creative Bloq](https://creativebloq.com/netmag/how-go-beyond-basics-svg-filters-71412280)
- Light wrap: blur a copy of the background and blend it onto the foreground's inner edge (screen, lighten or soft light). Subtlety is key, and overdoing it looks soft and fake. Nuke's LightWrap node has luminance-based and uniform modes. — [Foundry Nuke LightWrap](https://learn.foundry.com/NUKE/content/reference_guide/draw_nodes/lightwrap.html); [ProVideo Coalition](https://www.provideocoalition.com/how-to-light-wrap/) (search summaries)
- **[Local test, Playwright Chromium, 1080×1920 JPEG q94 capture]:**
  | page | ms/frame |
  |---|---|
  | plain gradient page | 51 |
  | full-frame paper relief (feTurbulence fractalNoise baseFrequency .9, 3 octaves → feDiffuseLighting distant light → multiply) | 86 |
  | paper relief + two-layer feDropShadow on a 480×600 prop | 102 |
  | paper relief with seed changed per frame ("boiling" paper) | 119 |

  At 1,350 frames: plain ≈ 69 s, static relief ≈ 116 s, boiling relief ≈ 161 s. All are inside the 3–6 min budget, but the full-frame filter is the single largest cost.

### Inferences
- **Global light rig (rank: highest, cost: ~0).** Put CSS variables on the stage, e.g. `--lx`, `--ly` (light direction) and `--lsoft`. Every prop's shadow offset is computed from them, and so is the sweep and iris. If the iris or light moves, every shadow moves together. That consistency is what makes cut-outs read as objects on one desk.
- **Two-layer tinted shadow per cut-out (rank: highest, cost: low).**
  ```css
  .prop { filter:
    drop-shadow(calc(var(--lx)*1px) calc(var(--ly)*1px + 1px) 1.2px rgb(58 40 30 / .45))    /* contact */
    drop-shadow(calc(var(--lx)*10px) calc(var(--ly)*14px) 16px rgb(58 40 30 / .18)); }        /* cast */
  ```
  Use warm brown-umber shadow colour, never black, on cream. In noir use navy-black `#0a1220`. The contact shadow should *shrink and darken* as a prop lands (drop_settle) and spread and fade as it lifts. Animate it from the prop's z.
- **AO pool (rank: high, cost: ~0).** Under each floor-band prop, add an absolutely positioned ellipse with `radial-gradient(closest-side, rgb(60 45 35 / .22), transparent)` and `mix-blend-mode: multiply`, flattened about 0.18. It grounds the prop on the floor band even where the gouache base is irregular.
- **Paper relief, cached (rank: high, cost: one-off).** Render the lit paper texture (above SVG chain, `surfaceScale` ~1.5, light azimuth matching `--lx/--ly`, elevation ~55°) **once to PNG** per episode, or once per series, and use it as the background image with `mix-blend-mode: multiply`. That costs 0 ms/frame instead of +35 ms. For the brand's 8 fps paper boil, pre-render 4 seeds and cycle them, which avoids the +68 ms/frame per-frame turbulence.
- **Gouache cut-out treatment (rank: high, cost: low).** Apply a small "paper-on-paper" bevel to each cut-out: `feMorphology erode` the alpha 1 px, blur 1.5 px, and composite a lighter rim on the light-facing side with a faint darker rim opposite. Real cut paper has thickness. Plus a 1 px edge softening (blur the alpha only), because Playwright's anti-aliased PNG edges look laser-cut. This doubles as a light wrap: the rim takes the paper colour.
- **Depth of field (rank: medium, cost: low if static).** `filter: blur(0.6–1.2px)` on far or background dressing (mug ring, still life) and none on the hero. A rack-focus on the dry-wit beat (hero sharp, everything else 1.5 px) can replace the light iris. Do not blur text.
- **Atmospheric haze (rank: low).** Not relevant to a top-down desk. Skip.
- **Sun/lamp gradient (rank: medium).** A very large, low-contrast radial gradient (warm at upper-left, cooler at lower-right) in `soft-light` over the whole scene beats flat even lighting. It moves with `--lx/--ly`.

### Gaps
- No reachable primary source benchmarks Chromium SVG filter performance. The Playwright numbers above are local and depend on the CPU and Chromium build.
- The Comeau, Codrops and light-wrap pages were read only as search summaries (domains blocked for fetch).

---

## 5. Paper and print realism: ink spread, misregistration, letterpress emboss, halftone

### Takeaway
Use print artefacts sparingly and only where they make sense in the story: stamps, ledgers, FIG lines.
- An SVG displacement "ink bleed" on big serif headlines and stamps.
- 0.5–1 px misregistration of the crimson layer on stamps only.
- A blind-emboss/letterpress text-shadow on cream card labels.

Halftone does not fit the gouache and editorial world, except perhaps inside noir blueprint cut-aways.

### Cited Findings
- `feTurbulence` plus displacement and lighting is the standard SVG route to textures such as rough paper and organic distortion. Codrops covers noise-based distortion and paper texture. — [Codrops](https://tympanus.net/codrops/2019/02/19/svg-filter-effects-creating-texture-with-feturbulence/); [MDN SVG filters guide](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/Filters)
- CodePen "roughpaper" filter examples (finnhvman and others) use fractalNoise plus a distant light. Elevation and surfaceScale differ between examples, so tune them. — [CodePen finnhvman](https://codepen.io/finnhvman/pen/RwjqgXj) (search summary)

### Inferences
- **Ink spread on type (rank: medium, cost: low if static).** Use `feTurbulence baseFrequency=0.04 numOctaves=2` → `feDisplacementMap scale=1.5–2.5` on headlines and the stamp, then `feGaussianBlur 0.3` → `feComponentTransfer` alpha threshold (`feFuncA type=table tableValues="0 0 1 1"`). That gives slightly swollen, irregular edges like ink on paper. Apply it per element, not full frame, and do not change the seed per frame (no boiling type).
- **Misregistration (rank: medium).** On the Exhibit Stamp and crimson FIG lines, duplicate the crimson layer, offset it 0.6 px x and 0.4 px y with `mix-blend-mode: multiply` at 85%, and keep the ink layer true. It reads as printed or stamped, not rendered.
- **Letterpress or blind emboss (rank: low–medium).** Use `text-shadow: 0 1px 0 rgb(255 255 255 / .5), 0 -1px 0 rgb(0 0 0 / .12)` on mono labels printed "into" the cream card, consistent with `--ly`.
- **Halftone (rank: low).** Off-brand on daylight gouache. A 3–4 px dot screen via `radial-gradient` background-size with multiply is acceptable only as a deliberate texture inside noir blueprint plates.
- **Stamp ink texture.** The brand already asks for "grainy uneven ink". Generate it with a high-frequency turbulence mask (`baseFrequency ~0.8`) multiplied into the stamp's alpha, threshold-shaped so ink drops out in specks. Use a fixed seed per episode so each episode's stamp is unique but stable.

### Gaps
- No dedicated open-source repo for "letterpress/misregistration in CSS" with measured realism was found. These recipes are standard techniques, not citations of a single source.

---

## 6. Encoding for Instagram: bitrate, CRF, x264 tune grain/film, 10-bit vs 8-bit, banding and dither, keeping grain from turning to mush

### Takeaway
Instagram always re-encodes (VP9 for most delivery, AV1 for popular videos), so the upload master only needs to be *clean and high-rate*. Use 1080×1920, 30 fps, H.264 High, 8-bit yuv420p, crf 16–18 with a higher or no maxrate, and AAC. `-tune grain` raises size about 1.5× for little proven benefit after the platform transcode. The bigger wins are upstream:
- capture frames losslessly (PNG or raw) instead of JPEG q94;
- apply vignette and grade in post with dither;
- add grain last as a dither;
- turn on "Upload at highest quality" in the app.

### Cited Findings
- Meta deployed AV1 for Facebook and Instagram Reels in early 2022. A second-stage, higher-tier encode (AVC, VP9 or AV1) is chosen by projected watch time. In one example, AV1 matched quality at ~65% lower bitrate than AVC and 48% lower than VP9. — [Meta Engineering, AV1 for Reels (2023)](https://engineering.fb.com/2023/02/21/video-engineering/av1-codec-facebook-instagram-reels/) (search summary)
- Instagram's server transcodes produce a VP9 version for broad compatibility and, for the most popular videos, an AV1 version. — [Meta Engineering, HDR on Instagram iOS with Dolby Vision (Nov 2025)](https://engineering.fb.com/2025/11/17/ios/enhancing-hdr-on-instagram-for-ios-with-dolby-vision/) (search summary)
- Instagram's help centre says Reels can always be uploaded at the highest quality (Profile → Menu → Account/Settings → Data usage → "Upload at highest quality"). PetaPixel reports the toggle is **off by default** and may reset on reinstall or device change. — [Instagram Help, Reels resolution and size](https://help.instagram.com/1038071743007909); [PetaPixel 2023](https://petapixel.com/2023/09/08/this-hidden-setting-could-be-making-your-instagram-photos-look-worse) (search summaries; help page fetch blocked)
- Published bitrate advice conflicts. Ayrshare API docs give VBR ≤5 Mbps video / 128 kbps audio, CapCut says up to 8 Mbps, and Adobe forum users say 6–10 Mbps. None is an official Meta number. — [Ayrshare](https://ayrshare.com/docs/media-guidelines/instagram); [CapCut](https://www.capcut.com/resource/best-bitrate-for-instagram-reels); [Adobe community](https://community.adobe.com/t5/premiere-pro-discussions/what-are-the-actual-best-video-sequence-amp-export-settings-for-instagram/m-p/15200423)
- x264 `--tune` values, read from the source:
  - **film**: deblock −1:−1, psy-trellis 0.15.
  - **grain**: deblock −2:−2, psy-trellis 0.25, DCT decimation off, ip/pb factor 1.1, **aq-strength 0.5**, luma deadzones 6/6, qcompress 0.8.
  - **animation**: deblock +1:+1, psy-rd 0.4, aq-strength 0.6, doubled refs.
  — [x264 common/base.c](https://github.com/mirror/x264/blob/master/common/base.c)
- x265 docs: `--tune grain` aims to retain grain and limit QP swings that cause grain "strobing". Forum users note that grain retention is very bitrate-expensive. — [x265 presets docs](https://x265.readthedocs.io/en/4.1/presets.html); [Doom9](https://forum.doom9.org/showthread.php?p=1823613)
- ffmpeg `deband` (thresholds 1thr–4thr default 0.02, range 16, blur on) removes banding. `gradfun` is "designed for playback only. Do not use it prior to lossy compression". — [FFmpeg filters.texi](https://github.com/FFmpeg/FFmpeg/blob/master/doc/filters.texi)
- **[Local test]** Same 2 px grain at crf18, preset slow: default tune 57.4 MB versus `-tune grain` 85.6 MB (+49%). Grain energy in the master rose 3.18 → 3.76. After the VP9 2 Mbps proxy it was 1.12 → 1.54, and after the x264 3.5 Mbps proxy 0.80 → 0.82. That is a small, probably invisible gain on the phone.
- **[Local test]** `deband` costs ≈ +4 ms/frame.

### Inferences
- **Recommended master encode (rank: high, cost: same as today):**
  ```
  -c:v libx264 -preset slow -crf 17 -tune film -x264-params aq-mode=3:aq-strength=0.8
  -maxrate 25M -bufsize 50M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709
  -color_trc bt709 -color_range tv -movflags +faststart -r 30 -g 60 -c:a aac -b:a 192k
  ```
  Reasoning:
  - `aq-mode=3` biases bits toward dark flat regions, which protects the navy noir gradients.
  - Raising the maxrate from 16M stops the cap crushing grain in the master (the measured 2 px grain wanted ~49 Mbps at crf18). Instagram's file-size limit was not verified; a 45 s file at ≈20 Mbps is ≈110 MB.
  - Explicit BT.709 tags prevent a colour shift on transcode.
- **8-bit, not 10-bit.** H.264 High 10 is poorly supported for upload and playback, and the platform delivers 8-bit SDR anyway. Avoid banding with dither: grain last, `vignette dither=1`, and no `gradfun` before compression.
- **Fix the capture (rank: high, cost: + IO).** JPEG q94 frames add 8×8 block structure and quantisation before x264 sees the frame, and they hurt smooth gradients. Capture PNG (or Chromium raw → pipe) for at least gradient-heavy scenes, or raise JPEG quality to 100. It is cheap insurance for every later effect.
- **Keep grain from turning to mush:** luma-only, 2 px, temporal, added last, master rate high enough to keep it. Then accept that the phone shows less. Tone, shadow and colour carry the "premium" read, not grain.
- **Owner-side:** turn on "Upload at highest quality" and upload over Wi-Fi.

### Gaps
- Instagram's official current Reels bitrate cap and file-size limit could not be read (help.instagram.com blocked; third-party figures conflict).
- Whether Instagram uses AV1 film-grain synthesis (stripping and re-synthesising grain) is not documented in any source found.
- H.264 10-bit acceptance by Instagram was not verified from a primary source.

---

## 7. Ranked catalogue: which finishing changes give the biggest perceived lift per render-second

### Takeaway
Rank by expected lift, on brand, at negligible CPU cost:
1. global light rig with two-layer tinted contact and cast shadows plus AO pools;
2. a cached lit-paper relief and cut-paper edge treatment;
3. a self-authored day/noir LUT with highlight shoulder and split-tone;
4. a post vignette with dither, plus lossless frame capture;
5. a 2 px additive luma grain as the last step;
6. a higher master bitrate cap, BT.709 tags, and "highest quality" upload;
7. noir-only halation;
8. depth blur on dressing and a rack-focus wit beat;
9. ink spread and misregistration on stamps and headlines.

Skip: bloom, gate weave, exposure flicker, chromatic aberration, halftone in daylight, scanned grain plates, physically based grain.

### Cited Findings
- Costs come from the local tests above, in ms/frame over decode at 1080×1920:
  - ffmpeg: LUT +13.5, half-res grain plate +7.5, `noise` +0.9, vignette +2.1, halation +13.6, deband +4.
  - Playwright: paper relief per frame +35, two-layer shadow +16 per large prop, boiling paper +68.
  — [Local test, this session]
- Filter capabilities: [FFmpeg filters.texi](https://github.com/FFmpeg/FFmpeg/blob/master/doc/filters.texi). Encoder tune values: [x264 base.c](https://github.com/mirror/x264/blob/master/common/base.c).

### Inferences
- Proposed final ffmpeg graph, replacing line 160 of `engine/render.js`:
  ```
  -filter_complex "
   [0:v]format=gbrp,
     lut3d=file=assets/grade/day.cube:interp=tetrahedral:enable='not(between(t,N1,N2))',
     lut3d=file=assets/grade/noir.cube:interp=tetrahedral:enable='between(t,N1,N2)',
     vignette=angle=PI/5:x0=w/2:y0=h*0.46:dither=1,
     format=yuv420p[g0];
   [g0]split[a][b];
   [b]lutyuv=y='if(gt(val,200),(val-200)*3,0)':u=128:v=128,gblur=sigma=14,
      colorchannelmixer=rr=1:gr=.35:br=.12:rg=0:gg=0:gb=0:rb=0:bg=0:bb=0[h];
   [a][h]blend=all_mode=screen:all_opacity=0.15:enable='between(t,N1,N2)'[g1];
   color=c=0x808080:s=540x960:r=30,format=gray,noise=alls=12:allf=t:all_seed=2026,
     gblur=sigma=0.5,scale=1080:1920:flags=bicubic,format=yuv420p[grain];
   [g1][grain]blend=c0_mode=grainmerge:c0_opacity=0.6:c1_mode=normal:c1_opacity=1:c2_mode=normal:c2_opacity=1:shortest=1[v]"
  ```
  **[Local test]** This graph runs end to end in ffmpeg 6.1.1 at **59.5 ms/frame including decode** (decode alone ≈ 7 ms). That is ≈ 80 s for 1,350 frames on 4 vCPU, inside the budget. `N1`/`N2` come from the timeline's noir act. The halation threshold of 200 is in 8-bit luma and must be tuned against the noir palette (gold #F2C56B ≈ luma 200).
- **Blend gotcha [Local test].** In ffmpeg's `blend`, `cN_mode=normal:cN_opacity=0` does **not** pass input A through: chroma came out flat 128 (grey), so the picture is desaturated. `cN_mode=normal:cN_opacity=1` and `cN_expr=A` both preserve A (U average 124.83 = source). The expression form is much slower (36.8 versus ≈14 ms/frame for the grain plate), so use `normal:opacity=1` for passthrough planes. (The overlay-grain survival test in section 1 was hit by this. Its luma metric is unaffected.)
- **Halation colour space.** `colorchannelmixer` works in RGB, but `blend` in a yuv420p graph screens Y, U and V separately, which is not an RGB screen and can shift hue. For a correct tint, run the halation branch and its blend in `gbrp` (`format=gbrp` on both inputs) and convert to yuv420p after.
- Before rolling out, run a phone-side check: an A/B of the current master versus the finished master, uploaded privately (close friends or archive) and screen-recorded on a phone. That is the only way to verify the ">10% perceived lift" bar, since compression erases part of every effect.
- Most of the "computer-sharp / pasted-on / flat" complaint is answered by items 1–3. They live in the HTML/CSS layer and survive any transcode because they are low-frequency. Grain and halation are seasoning.

### Gaps
- No controlled perception study links any single finishing technique to a measured "% perceived quality" lift. The ranking is reasoned from compositing principles and compression behaviour, not measured audience data.
- 2025–2026 repos specific to "film look for code-rendered motion graphics" (as opposed to photo film simulation) were not found. Spectral Film LUT (2026 copyright) and spektrafilm (darktable 5.8) were the most recent active projects seen.
