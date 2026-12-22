#!/bin/bash
# Rebuild experiment 2 (ep019, 46 s): bash docs/experiments/exp2_real_bust_printed_world/build.sh   (~5 min, 4 vCPU)
# -> episodes/ep019/build/exp2/ep019_indie.mp4 (never committed). Needs: pip install opencv-python-headless
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../.." && pwd); W=$ROOT/episodes/ep019/build/exp2; X=$W/xb
export OMP_NUM_THREADS=1
mkdir -p "$W/txt" "$X/episodes/ep019/build"; cd "$W"
node "$HERE/text.cjs"
# the real opening portrait, the end card and the sound mix come from the engine, run in a patched copy (engine/ untouched)
cp -r "$ROOT/engine" "$X/"; cp -r "$ROOT/docs" "$X/"; cp -r "$ROOT/assets" "$X/"; ln -sfn "$ROOT/node_modules" "$X/node_modules"
for f in episode.json props.json props vo; do cp -r "$ROOT/episodes/ep019/$f" "$X/episodes/ep019/"; done
# the licensed match + burn (rules S10; reference.md R7c): made per delivered version by make_burn.py, never committed
if [ -d "$ROOT/episodes/ep019/build/sfx" ]; then cp -r "$ROOT/episodes/ep019/build/sfx" "$X/episodes/ep019/build/"; else echo "WARNING: no licensed flare/burn: run engine/make_burn.py first"; fi
python3 - "$X/engine/render.js" <<'P'
import sys
s = open(sys.argv[1]).read()
for a, b in (("    let todo = [...Array(n).keys()];", "\n    if (process.env.FR) { const q=process.env.FR.split(',').map(r=>r.split('-').map(Number)); todo = todo.filter(f=>q.some(([a,b])=>f>=a&&f<=b)); }"),):
    assert s.count(a) == 1, a; s = s.replace(a, a+b)
for a, b in (("    const mix = mixAudio(cues);", "    if (process.env.CUES) cues.splice(0, cues.length, ...JSON.parse(fs.readFileSync(process.env.CUES,'utf8')));\n"), ("    if (!until) await auditSweep(browser, port);", "    if (process.env.FR) return;\n")):
    assert s.count(a) == 1, a; s = s.replace(a, b+a)
open(sys.argv[1], 'w').write(s)
P
(cd "$X" && python3 engine/build_timeline.py episodes/ep019 >/dev/null && FR=0-131,1299-1376 CUES=$HERE/cues.json node engine/render.js episodes/ep019 | tail -1)
B=$X/episodes/ep019/build
FILM="lut3d=file=$ROOT/assets/lut/day.cube:interp=tetrahedral,split[gx][gy];[gy]format=gbrp,curves=all='0/0 0.72/0 1/1',gblur=sigma=26,colorchannelmixer=rr=1:gg=0.78:bb=0.5[gh];[gx]format=gbrp[gr];[gr][gh]blend=all_mode=screen:all_opacity=0.2,curves=master='0/0.015 0.25/0.235 0.75/0.775 1/0.985',format=yuv420p,noise=c0s=7:c0f=t"
part() { ffmpeg -v error -y -framerate 30 -start_number "$1" -i "$B/frames/%05d.jpg" -frames:v "$2" -filter_complex "[0:v]$FILM[v]" -map "[v]" -c:v libx264 -preset veryfast -crf 6 -pix_fmt yuv420p "$3"; }
part 0 132 open.mp4; part 1299 78 end.mp4
pids=(); i=0; for q in "132 420" "420 720" "720 1010" "1010 1299"; do set -- $q; python3 "$HERE/reel.py" go "$1" "$2" p$i.mp4 & pids+=($!); i=$((i+1)); done; for p in "${pids[@]}"; do wait "$p"; done
S="scale=in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p"
ffmpeg -v error -y -i open.mp4 -i p0.mp4 -i p1.mp4 -i p2.mp4 -i p3.mp4 -i end.mp4 -i "$B/mix.wav" -filter_complex "[1:v]$S[a];[2:v]$S[b];[3:v]$S[c];[4:v]$S[d];[0:v][a][b][c][d][5:v]concat=n=6:v=1:a=0[v]" -map "[v]" -map 6:a \
  -c:v libx264 -preset fast -crf 20 -x264-params aq-mode=3 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 192k -shortest -movflags +faststart ep019_indie.mp4
echo "$W/ep019_indie.mp4"
