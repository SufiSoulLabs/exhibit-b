#!/bin/bash
# Rebuild experiment 4 (ep019 embroidered, 46 s): bash docs/experiments/exp4_embroidery/build.sh   (~5 min, 4 vCPU)
# -> episodes/ep019/build/exp4/ep019_embroidery.mp4 (never committed). Needs: pip install opencv-python-headless
# The match and the burn are licensed per delivered version (reference.md R7c): put burn.wav + flare.wav in build/exp4/licensed/build/sfx.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../.." && pwd); W=$ROOT/episodes/ep019/build/exp4; X=$W/xb; B=$X/episodes/ep019/build
export OMP_NUM_THREADS=1; mkdir -p "$W/txt" "$W/sfx" "$B/sfx"; cd "$W"
node "$HERE/text.cjs"; python3 "$HERE/sounds.py" "$W/sfx"
# the voice, beds and mix come from the engine, run in a patched copy (engine/ untouched)
cp -r "$ROOT/engine" "$X/"; mkdir -p "$X/assets"; cp -r "$ROOT/assets/music" "$ROOT/assets/sfx" "$X/assets/"; cp -r "$ROOT/docs" "$X/"; ln -sfn "$ROOT/node_modules" "$X/node_modules"
for f in fonts props tex lut mascot; do [ -e "$ROOT/assets/$f" ] && ln -sfn "$ROOT/assets/$f" "$X/assets/$f"; done
for f in episode.json props.json props vo; do cp -r "$ROOT/episodes/ep019/$f" "$X/episodes/ep019/"; done
cp "$W"/sfx/*.wav "$B/sfx/"; cp "$W"/licensed/build/sfx/{flare,burn}.wav "$B/sfx/" || echo "WARNING: no licensed flare/burn"
python3 - "$X/engine/render.js" <<'P'
import sys
s = open(sys.argv[1]).read(); a = "    const mix = mixAudio(cues);"; assert s.count(a) == 1
open(sys.argv[1], 'w').write(s.replace(a, "    if (process.env.CUES) cues.splice(0, cues.length, ...JSON.parse(fs.readFileSync(process.env.CUES,'utf8')));\n"+a))
P
(cd "$X" && python3 engine/build_timeline.py episodes/ep019 >/dev/null && CUES=$HERE/cues.json node engine/render.js episodes/ep019 --audio-only | tail -2) > audio.log 2>&1 &
apid=$!; pids=(); i=0
for q in "0 350" "350 700" "700 1030" "1030 1376"; do set -- $q; python3 "$HERE/reel.py" go "$1" "$2" p$i.mp4 & pids+=($!); i=$((i+1)); done
for p in "$apid" "${pids[@]}"; do wait "$p"; done; cat audio.log
printf "file p%d.mp4\n" 0 1 2 3 > parts.txt
ffmpeg -v error -y -f concat -i parts.txt -i "$B/mix.wav" -map 0:v -map 1:a -c:v libx264 -preset medium -crf 19 -x264-params aq-mode=3 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 192k -shortest -movflags +faststart ep019_embroidery.mp4
echo "$W/ep019_embroidery.mp4"
