# Test: experiment 2 without a dark act (23.12.26)

**Test only (owner).** Experiment 2 and the house rules are unchanged. It tries the owner's direction that noir "should
influence the vibe but not the aesthetics" on the same script, voice, music and timings (ep019).

- 0-4.4 s: the opening portrait in paper and daylight; the match still flares on the first frame.
- 26.7 s: the page tears onto red paper, not night. The TV no longer lights the room.
- 34.3 s: the verdict in daylight; "A free loan." burns with a wider char, since a flame is pale by day.
- The end (owner chose the block print, 23.12.26): a blank card waits, the shadow of a block closes in, and the red B is
  pressed on as wet ink that dries. The tool is never shown, he never moves.

`patch.py` changes experiment 2's scripts and writes the result to a build folder:
`G=episodes/ep019/build/no_dark; python3 docs/experiments/exp2_no_dark_test/patch.py $G && bash $G/build.sh` (~5 min). The
licensed match and burn go in `$G/licensed` first (`engine/make_burn.py $G/licensed match.mp3 paper.mp3`), never committed.

Checks: -15.7 LUFS, true peak -2.6, lowest frame SSIM 0.902 (on the unchanged end card). Checked by eye on stills; no critic
pass, since it is a test. `reel_1fps.jpg` is the reel at 1 fps. Not judged by the owner yet.

**Another stamp at the end (owner, 23.12.26):** four mock-ups in `end_stamp_options.jpg`: ink seal, torn strip, block print, postage
stamp. No wooden stamper in any. The owner chose the block print. `ends.py` draws the
stills: copy it into `$G` after a build and run it there.
