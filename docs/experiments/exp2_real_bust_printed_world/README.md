# Experiment 2: he is real, the evidence is printed (22.12.26)

**Owner's verdict (22.12.26):** "This is the best experiment so far. And is better than our previous floor" (the floor
was ep016 v1).

**Idea:** the bust is the one real thing in the reel (painted plaster, ember, smoke, real light). Everything he
investigates is printed: riso ink plates on cream stock, cut and torn paper. The red ruled box and the captions stay
crisp, as his marks on the evidence. The rule came from the owner's question whether the mascot or the prop should stay
out of the indie look (`bust_or_prop.jpg`: A all printed, B real bust, C real prop; B chosen).

**The reel:** ep019 whole (45.9 s), same script, voice, timings and figures. `reel_1fps.jpg` is the reel at 1 fps.
- 0-4.4 s: the engine's opening portrait, unchanged. 43.3 s on: the engine's end card, unchanged.
- Paper lands from nearer the lens, on twos, with its shadow closing under it.
- One page tear per episode, on the turn into noir (26.7-27.4 s, in the music's vacuum). He stays whole and still.
- He faces the evidence, as in the opening portrait.
- The TV is the noir light: on "sixty-five" it switches on, lights him and the evidence, and the lamp drops.

**Versions:** version 1 is the one the owner judged (`reel_1fps.jpg`). Version 2 answers the critic's pass 2 (REVISE):
the payoff $65 is as large as the hook's, the TV does the counting in line 5, the chart is labelled CFPB EXAMPLE, the
noir has a lamp pool with falloff, the noir page no longer repeats the day page (two TVs showed through the tear),
"A free loan." burns to ash (rules S10) and no red strike line is left.

**Watch version 2:** `docs/reference/ep019_exp2_v2.mp4` (22 MB copy, kept at the owner's request). Version 1's scripts are
at commit `6e55d83`.

**Rebuild:** `bash docs/experiments/exp2_real_bust_printed_world/build.sh` (~5 min; `pip install
opencv-python-headless` first). `reel.py` draws the paper world, `text.cjs` sets the lettering, `cues.json` is the
sound. `engine/` is not changed: the script patches a copy.

**Checks:** -15.7 LUFS, true peak -2.5 dB; IG re-encode SSIM of the paper scenes (4.4-43.3 s) mean 0.96-0.97, lowest frame
0.934 (gate 0.90).

**Not done:**
1. qc.py's layout sweep reads the engine's page, so it cannot see these frames: they were checked by eye on stills.
2. The licensed match and burning-paper takes are never committed: download them fresh and run `engine/make_burn.py`
   before `build.sh` (runbook R7c), or the reel lights and burns silently.
3. The critic went REVISE, REVISE, then SHIP on version 2 (`reel_v2_1fps.jpg`). Left as is: the stamper on the end card
   shows the card through it for a moment (the engine's own end card). Owner on version 2
   (22.12.26): "seems the same as version 1", nothing to add.
4. The scenes are placed by hand for ep019. To make episodes in this look, the paper kit has to move into the engine.
