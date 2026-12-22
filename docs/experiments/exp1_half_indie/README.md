# Experiment 1: half noir, half indie (22.12.26, owner: "store as experiment 1, to be visited again")

**Idea:** the daylight acts in a registered two-ink risograph look (Federal Blue + Bright Red on cream stock, ink
grain); the noir act unchanged. The world itself changes at the slash, not only the light.

**How it was made:** a post-process over the finished ep019 v1 master, no engine change:

    python3 docs/experiments/exp1_half_indie/halfindie.py exhibitb_019_v1.mp4 out.mp4 \
        episodes/ep019/build/timeline.json episodes/ep019/episode.json
    # then cap the bitrate (the grain makes it ~436 MB):
    ffmpeg -i out.mp4 -c:v libx264 -preset slow -crf 20 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a copy small.mp4

~8 min on 4 vCPU. The MP4 is not committed (rules R4); rebuild it from the master.

**Sheets:** `specimens.jpg` (three indie looks tried on stills: A indie film, B riso 2-ink, C print stock; B chosen
for the experiment), `halfindie_1fps.jpg` (the experiment reel at 1 fps).

**What worked:** the slash into noir hits much harder; the red TV on blue is the strongest image in the reel; the reel
no longer looks like any finance reel.

**What broke:**
1. The opening ident (0-4 s): the velvet becomes a red blob on blue, the match flame is lost (frame-0 scroll-stop).
2. Legibility: document rows (12-15 s) and caption words go pale blue on lavender.
3. The warm lamp pool is gone (owner 13.12.26: colour lives in the light).
4. Risk: two stitched shows instead of one universe (brand.md: get better inside the universe).

**If revisited, next version:** start the print look at the first desk shot (~4.4 s, the portrait stays as is), and
ink only the paper ground and props inside the engine so type keeps its navy and crimson. Judge it on a phone;
calibrate against ep005 before it becomes a rule.

**Status:** parked, no verdict from the owner yet.
