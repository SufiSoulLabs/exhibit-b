# Exhibit B — visual upgrade notes from GitHub (2026-12-05)

Sources read (cloned to scratchpad, read in full where relevant):
- heygen-com/hyperframes (96k★) — skills: motion-doctrine, cut-the-curve, seam-craft
- feitangyuan/onetake (4.8k★) — rhythm.md, composition.md, motion-library.md, sound.md
- echris6/motion-video-kit (1.5k★) — quality-bar.md, critic-prompts.md, audio.md
- kmilo93sd/agent-video-editor — 133 recorded CC0 sounds/music, licences verified (Kenney, OpenGameArt)
- vincentsch/explainroo — Whisper word timing
- bangtutorial/bang-motion — anti-PPT rules
- Index: zhuyansen/awesome-claude-video-skills (611 repos; 16 tested end to end)
- Same-genre references worth a look: 0xS4N4TG/papercut-explainer, Alisa0808/vox-director,
  SerenaMugua/news-documentary-video-skill (newspaper cutouts)

Our engine already matches the best practice on the core: one HTML page, every frame a pure
function of t (onetake's "seek must be pure" contract), Playwright frame capture, ffmpeg mux.
No framework switch needed (Remotion/HyperFrames would be a rewrite for no visual gain).

## Measured on ep001 v3
- Near-still stretches (freezedetect n=.002, d≥.6 s): 22 holds, ~21 s of 41 s.
  motion-video-kit bar: no hold >0.6 s except the end card. onetake: ≥25% still is fine, but
  shot lengths must vary (CV ≥ 0.25) and there must be ≥1 burst.
- Loudness −15.6 LUFS, LRA 1.9 LU, peak −1.7 dBFS (ok; calm-piece target ≈ −16).
- Scene seams: almost all are "bare" (scene A fades, scene B enters from rest).

## Ranked upgrades
1. **Carry every seam** (onetake/hyperframes). The next beat grows out of the last: the
   envelope's window zooms into the pay stub; the struck "$1,050" flies into the vault shelf;
   the vault shrinks into the "NOT A BONUS" card. Tools: morphRect, zoomThrough (log-space),
   hop + impact. onetake: carry score <0.5 = rejected as "PPT", whatever the rhythm.
2. **One current** (hyperframes). One default direction for ordinary transitions (we pick
   LEFT, like a file being slid across a desk). Upward = a reveal. Z-pull = the payoff
   ($99,000). Never ping-pong. Cut mid-motion with mirrored power4 in/out over ~12% of the frame.
3. **Kill dead holds; perform instead of wobble.** Each held second gets staged reveals,
   ledger UI life (counts tick, highlights step) or a slow camera push. The 12 fps boil
   counts as texture, not motion.
4. **Stillness before climax**: a 0.3–0.75 s pause between action and result (we have it
   only before the noir act). Add it before "≈$99,000" and before "YOUR SALARY".
5. **Motion blur**: render sub-frames and average them (180° shutter) on fast moves
   (drops, slams, tears). It is pure-function friendly; onetake does exactly this.
6. **Landing physics**: squash on impact (letterDrop, impact) for stamps and props;
   reactions start on the same frame as the cause; heavier things ring out slower.
7. **Rhythm shape**: vary shot lengths, add one burst (≥3 big changes in 1.5 s, e.g. three
   ledger rows slamming) and one rest. No idle sine drift.
8. **Recorded Foley, not synthesized** (onetake and motion-video-kit both had synth sounds
   rejected). The kmilo93sd library has CC0 paper-rip, pencil-write, page-turn, coin clinks,
   book-close (a stamp thud), soft impacts and short whooshes. Shared "room" reverb on all Foley;
   high-pass the Foley at ~200 Hz; ≤1 sub hit per film; Foley ~+3–4 dB in its own band over music.
9. **Real word timing** (explainroo: Whisper). Needs huggingface.co allowed for model
   download; it would make the caption highlights and c.at('word') land exactly.
10. **Independent critic pass** (motion-video-kit): a fresh agent judges only rendered
   frames + audio against the quality bar, with verdict KEEP/REVISE. Add it to the daily
   agent's QC step.

## Quality bar for the daily agent (adapted)
- Frame 0 is a finished composition; no number appears before it's spoken.
- No text collisions on ANY frame, including mid-transition.
- Lead subject fills 60–85% of the frame.
- Equal row spacing; shared left edges.
- No near-still hold >1.2 s except the vacuum and the end of the loop.
- Loudness −16 ±1 LUFS, true peak ≤ −1 dBFS, hero moments audible on a phone speaker.
