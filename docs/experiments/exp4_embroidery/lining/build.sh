#!/bin/bash
# The lining test (11.6 s) -> episodes/ep019/build/exp4/lining.mp4. Run ../build.sh once first; the licensed match goes in build/exp4/licensed_lining/build/sfx/flare.wav.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd); W=$ROOT/episodes/ep019/build/exp4; X=$W/xb; B=$X/episodes/ep019/build
export OMP_NUM_THREADS=1; cd "$W"; node "$HERE/text.cjs"; python3 "$HERE/sounds.py" "$W/sfx"; cp "$W"/sfx/*.wav "$B/sfx/"; cp "$W/licensed_lining/build/sfx/flare.wav" "$B/sfx/"
(cd "$X" && CUES=$HERE/cues.json node engine/render.js episodes/ep019 --audio-only) > audio.log 2>&1 &
pids=($!); i=0; for q in "0 87" "87 174" "174 261" "261 348"; do set -- $q; python3 "$HERE/lining.py" go "$1" "$2" l$i.mp4 & pids+=($!); i=$((i+1)); done; for p in "${pids[@]}"; do wait "$p"; done; tail -1 audio.log
printf "file l%d.mp4\n" 0 1 2 3 > lparts.txt
ffmpeg -v error -y -f concat -i lparts.txt -i "$B/mix.wav" -map 0:v -map 1:a -af "afade=t=out:st=11.2:d=0.4" -t 11.6 -c:v libx264 -preset medium -crf 19 -x264-params aq-mode=3 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 192k -movflags +faststart lining.mp4; echo "$W/lining.mp4"
