# Scaling Exhibit B to 200 premium, non-repetitive code-rendered reels

Research date: 2026-12-05. Network note: in this session huggingface.co, modal.com and remotion.dev could not be fetched directly (blocked by the session's network allowlist), and the GitHub API was blocked. GitHub pages were fetched via WebFetch; Hugging Face, Modal and Remotion facts come from search-result snippets of those pages and are flagged where only secondary sources were seen. INR figures use an assumed rate of about INR 90 per USD (not sourced; check the day's rate).

## 1. Style consistency for AI props at scale (LoRA, references, background removal, animatable props)

### Takeaway
The biggest per-hour lift is a one-time house-style LoRA on Z-Image (8-20 curated gouache props, about 2,000-3,000 steps, a few USD on Modal) trained with ostris/ai-toolkit (MIT), plus a versioned, tagged prop library that is reused before anything new is generated. Swap any RMBG-2.0 use for BiRefNet (MIT), and use only Depth-Anything-V2-Small (Apache-2.0) for 2.5D parallax, because Base/Large are non-commercial. Wan2.2 TI2V-5B (reported Apache-2.0) is the safe choice for subtle prop motion. LTX-2 is free only below USD 10M annual revenue, which Exhibit B is under.

### Cited Findings
- ostris/ai-toolkit is MIT-licensed and lists LoRA/LoKr training support for Z-Image Turbo, Z-Image (base), Z-Image De-Turbo, FLUX.1-dev, FLUX.2-dev, FLUX.2-klein-base 4B/9B, Qwen-Image (incl. Edit variants), SDXL, SD 1.5, and Wan 2.1/2.2. Datasets are images plus matching .txt captions, with an optional `[trigger]` word; webp has issues; no manual cropping needed. — [ostris/ai-toolkit](https://github.com/ostris/ai-toolkit)
- Community guidance for Z-Image-Turbo LoRAs: start with roughly 8-20 images; about 3,000 steps at LR 1e-4, 8-step sampling, guidance 0. One user reports about 2-3 s/step, so 2,000 steps took about 1-2 h. — [Prompting Pixels on DEV](https://dev.to/promptingpixels/train-a-custom-z-image-turbo-lora-with-the-ostris-ai-toolkit-runpod-edition-1n4h); [HF forum YAML thread](https://discuss.huggingface.co/t/i-need-help-configuring-the-yaml-file-for-lora-z-image-turbo/172963); [Z-Image issue #36](https://github.com/Tongyi-MAI/Z-Image/issues/36)
- "Turbo drift": training the distilled Turbo model normally can break the distillation, so you need more steps or higher CFG to recover. The recommended route is Z-Image Turbo with the training adapter, so the LoRA still runs at 8-step speed. For Z-Image Base, the suggested style LoRA range is 2,000-6,000 steps. — [RunComfy Z-Image Turbo guide](https://www.runcomfy.com/trainer/ai-toolkit/z-image-turbo-lora-training); [RunComfy Z-Image Base guide](https://www.runcomfy.com/trainer/ai-toolkit/z-image-base-lora-training); [HF blog: training strategies of Z-Image-Turbo](https://huggingface.co/blog/kelseye/training-strategies-of-z-image-turbo)
- Modal per-second GPU rates (secondary sources quoting Modal's page): L40S about USD 0.000542-0.000553/s (about USD 1.95-2.0/h), H100 about USD 0.001097-0.001192/s (about USD 3.95-4.3/h), A10 about USD 1.10/h, L4 about USD 0.80/h, T4 about USD 0.000150-0.000164/s. Modal reportedly raised high-end GPU rates and cut A10/L4/T4 rates around 2 Dec 2026. — [Spheron on Modal pricing 2026](https://www.spheron.network/blog/modal-gpu-pricing-2026-per-second-billing/); [PricingSaaS: Modal raised rates](https://pricingsaas.com/news/article/modal-raised-rates-on-its-top-tier-gpus); [Modal L40S article](https://modal.com/blog/nvidia-l40s-price-article)
- RMBG-2.0 (BRIA) weights are CC BY-NC 4.0 / BRIA model licence, gated for non-commercial use. Commercial use needs a BRIA agreement or the paid BRIA API, and no public price was found. — [RMBG-2.0 model card](https://huggingface.co/briaai/rmbg-2.0); [Bria-AI/RMBG-2.0 GitHub](https://github.com/Bria-AI/RMBG-2.0)
- BiRefNet is MIT-licensed. Its README itself warns that RMBG-2.0 weights trained with BiRefNet are non-commercial. Variants:
  - General Swin-L/Swin-T
  - BiRefNet_HR (2048x2048)
  - BiRefNet_dynamic (256-2304 px)
  - BiRefNet_HR-matting and general/portrait matting
  - BiRefNet_lite-2K
  - BiRefNet-V2 (DIS5K maxF 0.936 vs 0.896 for the original)

  FP16 inference is about 3.5 GB of VRAM and about 69 ms per 1024 px image on an A100. — [ZhengPeng7/BiRefNet](https://github.com/ZhengPeng7/BiRefNet)
- Depth Anything V2 licences: Small (24.8M parameters) is Apache-2.0. Base (97.5M), Large (335.3M) and Giant are CC-BY-NC-4.0, which is non-commercial. — [DepthAnything/Depth-Anything-V2](https://github.com/DepthAnything/Depth-Anything-V2)
- Wan2.2 TI2V-5B (text+image-to-video in one 5B model) is listed as Apache 2.0 by mirrors and third parties. The official Wan-AI card could not be opened here. — [Wan2.2-TI2V-5B card (search)](https://huggingface.co/Wan-AI/Wan2.2-TI2V-5B); [ApX model page](https://apxml.com/models/wan-2-2-ti2v-5b)
- LTX-2 Community License: commercial use is free for organisations under USD 10M total annual revenue, with affiliates counted together. Above that, or for reselling or building a competing product, a paid licence is required. — [LTX model license](https://ltx.io/model/license); [ScanCode LTX-2 licence record](https://scancode-licensedb.aboutcode.org/ltx-2-cla-2026.html); [LTX help: content ownership](https://help.ltx.io/hc/en-us/articles/37290270398610-Who-owns-the-content-I-create-with-LTX)

### Inferences
- **Recommended prop pipeline.**
  1. Curate 15-25 of the best existing gouache props from ep001/ep002. The house look is the asset, so choose varied subjects in one style.
  2. Caption them with a trigger token (for example `exb_gouache`).
  3. Train one style LoRA with ai-toolkit on Z-Image (Base or Turbo with the training adapter) on a Modal L40S. 2,000-3,000 steps at about 1-2 h is roughly USD 2-4 (about INR 180-360) per training run. Budget 3-4 runs for tuning, so under USD 20 (about INR 1,800) total.
  4. Freeze the LoRA version in the prop metadata so later props stay comparable.
- **Library before generation.** Store every prop as `assets/props/<slug>/` with PNG, BiRefNet alpha, depth map, tags (object, era, mood, palette), source seed and prompt, LoRA version, and a `uses` counter. The scene planner queries the library first and generates only on a miss. At 200 episodes, recurring "characters" (the ledger, the cigarette tray, the brass scale) become brand motifs. Cap each prop's reuse (for example at most 1 in any 7 consecutive episodes) so it reads as continuity rather than repetition.
- **Background removal.** BiRefNet_HR or BiRefNet_HR-matting with FP16 on a Modal T4/L4 costs well under USD 0.01 per prop at about 0.1 s per image. Matting variants preserve soft gouache edges and brush halos better than a hard mask. That is an inference from what the variants are for, not tested here.
- **Animatable props, cheapest first:**
  1. Depth-Anything-V2-Small depth map, then a displacement/parallax shader in the HTML page (2.5D dolly, tilt, "breathing"). This is commercial-safe and CPU-renderable once the depth PNG exists.
  2. Layered parts. Generate the prop and then inpaint or segment it into 2-4 layers (lid, body, shadow) for code-driven hinge and slide moves.
  3. Wan2.2 TI2V-5B image-to-video for a few hero props per episode (smoke curl, paper flutter, candle flicker), rendered as a short loop and composited as WebM/PNG sequence.

  Keep AI video to under about 10% of screen time so the hand-made code look dominates and "AI slop" motion artefacts stay rare.
- Avoid FLUX.1-dev for the house LoRA unless its licence is re-checked (see Gaps). Z-Image keeps the current stack and is reported permissive.

### Gaps
- Z-Image / Z-Image-Turbo licence (believed Apache-2.0) and FLUX.1-dev / FLUX.2 licences (FLUX.1-dev believed non-commercial for weights) could not be verified because huggingface.co was unreachable. Verify on the model cards before training.
- No primary figure was found for how many images a *style* (not character) LoRA needs on Z-Image. 8-20 images is community guidance.
- IP-Adapter / style-reference options for Z-Image were not researched in time. Whether a Z-Image IP-Adapter exists is unknown.
- Wan2.2 TI2V-5B VRAM and seconds per clip on Modal were not confirmed.
- The BRIA commercial licence price is unpublished.

## 2. Scene authoring at scale (scene grammar, templates, usage caps, lessons from faceless-video repos)

### Takeaway
Replace per-episode hand-written JS with a declarative shot list (JSON) over a curated "device library". Each device is a parameterised, seekable shot (stamp-slam, ledger-zoom, x-ray reveal, document-redaction) with a usage cap and cooldown, so the agent writes data rather than code. HeyGen's HyperFrames (Apache-2.0, HTML plus data attributes, about 450 blocks) is the closest off-the-shelf fit to the current HTML/Playwright stack. Remotion is free for teams of 3 or fewer. Typical faceless pipelines (MoneyPrinterTurbo, ShortGPT) are slop because visuals are chosen by keyword stock search and random assignment.

### Cited Findings
- **HyperFrames (heygen-com/hyperframes), Apache 2.0.** It turns HTML/CSS/JS plus seekable animations into deterministic MP4s.
  - Compositions are plain HTML with `data-start`, `data-duration` and `data-track-index` attributes.
  - Animation can come from GSAP, CSS, Lottie, Three.js, Anime.js, WAAPI or a custom adapter, with GSAP timelines registered on `window.__timelines`. No React is required.
  - The renderer seeks each frame in headless Chrome and encodes with FFmpeg, with local and AWS Lambda paths.
  - There are about 450 installable blocks (transitions, overlays, titles, captions, charts, maps, 3D, camera moves), installed with `npx hyperframes add <name>`.

  — [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)
- **Remotion licence.** Free for individuals and organisations of 3 or fewer people in total headcount. Otherwise:
  - "Creators" seat: USD 25/month.
  - "Automators": USD 0.01 per render, with a USD 100/month minimum.
  - Enterprise: from USD 500/month.
  - AI agents do not need seats.

  — [Remotion license pricing](https://www.remotion.dev/docs/license/pricing); [Remotion licence FAQ](https://www.remotion.dev/docs/license/faq)
- **MoneyPrinterTurbo (MIT).**
  - An LLM writes the script and then extracts keywords to search Pexels, Pixabay or Coverr stock.
  - Clips are assigned in random or sequential order and fitted by crop or letterbox.
  - Edge TTS is the default voice.
  - Subtitles come from TTS timestamps or faster-whisper.
  - BGM comes from a bundled folder that the README says came from YouTube videos and should be removed if infringing.

  — [harry0703/MoneyPrinterTurbo](https://github.com/harry0703/MoneyPrinterTurbo)

### Inferences
- **What to copy and what to avoid from faceless pipelines.** Copy the stage separation: script, then TTS with word timestamps, then visuals, then subtitles, then mix. Avoid keyword-to-stock matching, random clip order, generic TTS, unlicensed BGM, and uniform caption styling. These are the reasons such output reads as slop. Exhibit B's moat is authored art direction, so keep a human-grade "director" pass and automate only the mechanics.
- **Scene grammar.** Each voiced line maps to `{device, props[], camera, transition_in, ink_marks[], params}`. Devices live in `engine/devices/<name>.js` and export `render(t, params, ctx)` plus a `schema` with value ranges curated to brand, for example camera dolly 2-6%, never whip-pans.
- **Variety by construction.** A device registry records `max_per_episode`, `cooldown_episodes`, the last episodes used, and allowed pairings. A planner step (LLM plus validator) picks devices under these constraints and logs each episode's "fingerprint" (devices, props, palette accent, music cue, opening shot type). The validator rejects a plan whose fingerprint is too close, for example a Jaccard index above 0.5, to any of the last 10 episodes.
- **Effort split.** Writing about 25-40 strong devices once, at roughly 1-3 agent-hours each, is the main investment. After that an episode is a JSON plan plus a small amount of custom code for one signature moment. That should cut per-episode agent hours sharply. This is an estimate, not measured.
- **HyperFrames vs Remotion.** HyperFrames' HTML and data-attribute model is near the existing `page.html`/`render.js` approach, so its blocks could be mined for transitions/camera moves (Apache-2.0 allows reuse). Remotion is free for the owner at 3 or fewer people and adds mature parallel rendering, but requires a React rewrite. Motion Canvas was not researched in time.

### Gaps
- ShortGPT, short-video-maker and Motion Canvas READMEs and licences were not fetched in the time budget.
- No published data was found linking device or shot variety to Instagram retention.

## 3. Sound: licensed SFX/music libraries and AI audio

### Takeaway
Build the Foley library from Sonniss GDC bundles (royalty-free, commercial, no credit, but no AI training and no raw redistribution) plus Pixabay SFX/music (commercial OK, no ML training). Avoid the free BBC RemArc archive, which is non-commercial; a paid licence goes via Pro Sound Effects. For music, ACE-Step 1.5 (MIT) is reported to allow commercial use of outputs. Stable Audio Open 1.0 was released non-commercial, and newer Stable Audio community terms cap free use at USD 1M revenue.

### Cited Findings
- Sonniss GDC Game Audio Bundles are royalty-free for commercial use with no credit required. They may not be used for AI training or republished as-is, and terms vary by year (check sonniss.com/gdc-bundle-license). A 2026 bundle was released in March 2026. — [LicenseOrg Sonniss guide](https://licenseorg.com/guide/music-audio/sonniss); [Freesound forum on Sonniss licence](https://freesound.org/forum/legal-help-and-attribution-questions/42190); [Bedroom Producers Blog GDC 2026 bundle](https://bedroomproducersblog.com/2026/03/16/sonniss-gdc-2026-bundle/)
- The BBC Sound Effects archive (33,000+ files) is under the RemArc licence: personal, educational or research use only. An ad-funded or monetised use counts as commercial, and commercial licences are sold through Pro Sound Effects. — [CDM](https://cdm.link/bbc-gives-away-16k-wav-sound-effects-disallows-using/); [MusicRadar](https://www.musicradar.com/news/free-bbc-sound-effect-samples)
- Pixabay music and SFX are free for commercial use, including social media, with attribution optional. Standalone redistribution and ML training are prohibited. Some tracks can trigger YouTube Content ID claims, resolvable by showing the licence. — [Pixabay FAQ](https://pixabay.com/service/faq/); [Pixabay licence summary](https://pixabay.com/sv/service/license/); [Pixabay IP explained](https://pixabay.com/ko/blog/posts/intellectual-property-explained-441/)
- ACE-Step 1.5 is open-source music generation under MIT. Its model cards state generated music may be used commercially. — [ACE-Step-1.5 GitHub](https://github.com/ACE-Step/ACE-Step-1.5); [ACE-Step 1.5 paper](https://arxiv.org/abs/2602.00744)
- Stable Audio Open 1.0 (2024) was released under a non-commercial research licence. Stability's community licence allows commercial use below USD 1M annual revenue, and Stable Audio 3.0 (May 2026) has open weights. — [Stable Audio Open paper](https://arxiv.org/abs/2407.14358v2); [Stability explainer on licensing](https://stability.ai/explainers/stable-audio-vs-competitors-licensing-export-rights-and-self-hosting-compared); [The Decoder on Stable Audio 3.0](https://the-decoder.com/stability-ai-launches-stable-audio-3-0-with-up-to-six-minute-tracks-and-open-weights/)

### Inferences
- **Curation.** Index about 300-600 hand-picked SFX into `assets/sfx/<category>/` with loudness-normalised files and metadata tags:
  - Categories: paper, stamp, typewriter, pen scratch, lighter, ice-in-glass, vinyl crackle, room tone (noir office, rain window), cash register, ledger page, door, clock.
  - Tags: `mood`, `intensity`, `length`, `source`, `licence`.
  - Track per-episode use, with the same caps and cooldowns as visual devices.
- **Variation and licence hygiene.** Use 3-5 alternates per hit type and random pitch/gain jitter (±1-2 semitones, ±2 dB) to avoid audible repetition. Keep a `LICENSES.csv` per asset, and never put Sonniss or Pixabay files into any training set, since both forbid it.
- **Music.** Create a small library of about 20-30 noir/jazz beds (brushed drums, upright bass, muted trumpet, Rhodes) as stems so the mix can duck or remove layers under dense VO. ACE-Step 1.5 on Modal could generate candidates; a human then curates. Instagram Content ID behaviour for Pixabay music is unverified, so prefer original or generated beds for reels.
- **Adaptive mix.** Sidechain-duck the music under VO, using word timestamps already available from whisper, and align SFX hits to camera events from the timeline JSON. Keep the existing loudness QC.

### Gaps
- Freesound CC0 filtering terms and the exact current Sonniss licence text were not read directly.
- The ACE-Step 1.5 MIT licence was confirmed via model cards and secondary sources, not the LICENSE file itself.
- No source was found on Instagram's handling of Pixabay or royalty-free music claims.

## 4. Automated QC that correlates with perceived quality

### Takeaway
Add cheap, deterministic checks first: DOM-bounding-box safe-zone and collision checks during capture, OCR of key frames compared with the script's numbers, and perceptual-hash/embedding similarity of key frames against all past episodes. Learned scorers (DOVER-Mobile at about 1.4 s per video on CPU, LAION aesthetic MLP on CLIP, Q-Align aesthetic) should be used only as relative regression alarms against the ep002 reference, not as absolute gates. They are trained on UGC/photos, not stylised noir motion graphics, and DOVER's licence still needs confirming.

### Cited Findings
- DOVER (ICCV 2023) splits video quality into aesthetic and technical scores, each normalised to a standard normal distribution against reference datasets (LIVE_VQC, KoNViD-1k, LSVQ, YouTube_UGC). DOVER-Mobile (9.86M parameters) takes about 1.4 s per video on CPU versus 3.6 s for full DOVER. Licence files are `LICENSE` plus `S-Lab-LICENSE`, and their terms were not visible. — [VQAssessment/DOVER](https://github.com/VQAssessment/DOVER)
- The LAION aesthetic predictor is an MLP on CLIP embeddings that predicts an aesthetic score. A 2026 audit paper critiques its embedded taste biases. — [Audit of the LAION-Aesthetics Predictor (arXiv 2601.09896)](https://arxiv.org/pdf/2601.09896)
- The q-future/q-align-aesthetic model card metadata says MIT. The Q-Align arXiv page lists CC BY-NC-SA 4.0, which is likely the paper text, so the licence is conflicting. — [Q-Align aesthetic card](https://huggingface.co/q-future/q-align-aesthetic); [Q-Align paper](https://arxiv.org/abs/2312.17090)

### Inferences
- **Priority order by lift per hour:**
  1. Safe-zone/collision. In Playwright, after each line's render, call `getBoundingClientRect()` on all text and stamp nodes. Fail if any node overlaps the Instagram UI zones (top about 220 px, bottom about 420 px, right about 120 px for reel buttons, which should be calibrated on a screenshot) or another text node.
  2. Numbers check. Export every on-screen number from the DOM (exact), and also OCR 1 frame per line (EasyOCR/PaddleOCR) to catch canvas-drawn text. Diff against the script's sourced-facts table.
  3. Repetition. Compute pHash/dHash on one frame per second plus a CLIP or SigLIP embedding per shot, and store them in a small SQLite/FAISS index. Flag any shot with Hamming distance ≤ 8 or cosine ≥ 0.92 to a prior episode (thresholds need calibration), and a whole-episode mean similarity above the rolling baseline.
  4. Learned scorers. Run DOVER-Mobile and an aesthetic predictor per episode and alert if a score drops more than about 1 SD below the rolling mean of approved episodes.
- Keep the existing energy/cuts metric and add a check that the first 1.5 s contains motion and a legible hook, because retention is decided there. This is an inference, not sourced here.
- A short weekly human review of 3 random episodes remains the ground truth to recalibrate thresholds.

### Gaps
- No evidence was found that DOVER, LAION aesthetic or Q-Align scores correlate with engagement for stylised motion-graphics reels.
- The DOVER commercial-use status and the LAION improved-aesthetic-predictor licence were not confirmed.
- OCR tool licences were not fetched (PaddleOCR is believed Apache-2.0 and EasyOCR Apache-2.0; unverified here).

## 5. Voice: unique and consistent narrator

### Takeaway
Qwen3-TTS is Apache-2.0. The narrator can be made unique by using VoiceDesign to describe a bespoke "dry, low, noir anti-hero" timbre once, then freezing that voice as a reference clip and cloning it with the Base model for consistency. Base does not take `instruct`, so per-line prosody comes from CustomVoice/VoiceDesign `instruct` or from text and punctuation shaping. Ryan is a stock speaker shared with every Qwen3-TTS user, so it is not unique.

### Cited Findings
- Qwen3-TTS is Apache-2.0. Variants:
  - 1.7B-VoiceDesign: voice from a text description, with instruction control.
  - 1.7B-CustomVoice: 9 built-in speakers (incl. Ryan, "dynamic male voice with strong rhythmic drive", native English) with `instruct` style control.
  - 1.7B-Base and 0.6B-Base: "3-second rapid voice clone" from `ref_audio` plus `ref_text`, fine-tunable, but no instruction control.
  - 0.6B-CustomVoice.

  `instruct` controls timbre, emotion and prosody in natural language. — [QwenLM/Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)

### Inferences
- **Recommended narrator workflow.**
  1. Generate 10-20 VoiceDesign candidates from a brand prompt.
  2. The owner picks one.
  3. Render a clean 20-30 s "golden" reference.
  4. Use Base cloning, or a short Base fine-tune on 10-30 minutes of approved lines, for all episodes. This keeps the timbre stable across 200 episodes and makes it distinct from stock Ryan.
- **QC check.** A speaker-embedding cosine check against the golden reference flags drift. The tool (e.g. an ECAPA speaker model) is not researched here.
- **Prosody control on Base.** Line-level text shaping (commas, ellipses, sentence splits), per-line regeneration with best-of-N picked by whisper WER plus duration target, and post-hoc tempo/pitch nudges in ffmpeg (`atempo`, `rubberband`).

### Gaps
- VRAM and latency on Modal, minimum or ideal reference length, and fine-tuning data needs were not stated in the README.
- Alternatives (e.g. Chatterbox, Kokoro) and their licences were not verified in the time budget.

## 6. Render throughput and cost per episode

### Takeaway
At 30 fps × 45 s = 1,350 frames, rendering is embarrassingly parallel by frame range when `render(t)` is a pure function of time. Shard across N headless Chromium workers on the CPU box (or Modal CPU containers), then concat. GPU cost per episode is dominated by TTS and any new props, likely well under USD 1. Agent hours, not compute, dominate cost, which is why the device library (section 2) is the main lever.

### Cited Findings
- HyperFrames renders by seeking each frame in headless Chrome and encoding with FFmpeg (deterministic). It offers local and AWS Lambda render paths, and its page does not describe local frame-level parallelism. — [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)
- Remotion's Automators tier costs USD 0.01 per render (min USD 100/month) for orgs over 3 people. Free for 3 or fewer. — [Remotion pricing](https://www.remotion.dev/docs/license/pricing)
- Modal bills GPU per second only while functions run. L4 is about USD 0.80/h and T4 about USD 0.55-0.59/h, per secondary sources. — [Spheron on Modal pricing](https://www.spheron.network/blog/modal-gpu-pricing-2026-per-second-billing/); [PricingSaaS](https://pricingsaas.com/news/article/modal-raised-rates-on-its-top-tier-gpus)

### Inferences
- **Parallel capture.** Split frames into k contiguous ranges, with k equal to the number of CPU cores divided by about 1.5. Each worker launches its own Chromium page, captures PNG or JPEG-quality frames, and pipes them into an ffmpeg segment encoder. Concatenate the segments with the concat demuxer, then mux the audio once.
- **Caching.**
  - Hash each line's `(device, params, assets)` and reuse its frame segment when only audio or other lines change.
  - Pre-decode prop images once per worker.
  - Rasterise static paper textures into a single cached layer.
- **Cost per episode** (inference): TTS of about 45 s of audio on an L4, plus 2-5 new props, plus BiRefNet and depth, is likely a few GPU-minutes. That is under USD 0.25 (about INR 22). Optional one Wan2.2 hero-clip adds GPU-minutes on an L40S/H100 (unmeasured). For 200 episodes, GPU cost is probably under USD 50-100 (about INR 4,500-9,000) excluding AI video. The one-time LoRA is under USD 20.

### Gaps
- No measured Playwright frames-per-second figure exists for the current `engine/render.js`. Benchmark it on the CPU box before choosing k.
- Exact current Modal per-second rates should be read from modal.com/pricing, which was unreachable in this session. Secondary sources conflict after the 2 Dec 2026 rate change.
