#!/bin/bash
# The coat (ep019 whole, 45.9 s) -> episodes/ep019/build/exp4/coat.mp4. Run ../build.sh once first; the licensed match and burn, fresh per
# delivered version, go in build/exp4/licensed_coat/build/sfx/{flare,burn}.wav (reference.md R7c).
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd); W=$ROOT/episodes/ep019/build/exp4; X=$W/xb; B=$X/episodes/ep019/build
export OMP_NUM_THREADS=1; cd "$W"; node "$HERE/text.cjs"; python3 "$HERE/../sounds.py" "$W/sfx"; python3 "$HERE/../lining/sounds.py" "$W/sfx"; cp "$W"/sfx/*.wav "$B/sfx/"; cp "$W"/licensed_coat/build/sfx/{flare,burn}.wav "$B/sfx/"
(cd "$X" && CUES=$HERE/cues.json node engine/render.js episodes/ep019 --audio-only) > audio.log 2>&1 &
pids=($!); i=0; for q in "0 330" "330 680" "680 1030" "1030 1376"; do set -- $q; python3 "$HERE/coat.py" go "$1" "$2" k$i.mp4 & pids+=($!); i=$((i+1)); done; for p in "${pids[@]}"; do wait "$p"; done; tail -2 audio.log
printf "file k%d.mp4\n" 0 1 2 3 > kparts.txt
ffmpeg -v error -y -f concat -i kparts.txt -i "$B/mix.wav" -map 0:v -map 1:a -c:v libx264 -preset medium -crf 19 -x264-params aq-mode=3 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 192k -shortest -movflags +faststart coat.mp4; echo "$W/coat.mp4"
