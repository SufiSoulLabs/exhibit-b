#!/usr/bin/env bash
# Synthesize the tactile desktop Foley kit with ffmpeg (no samples, no licences).
# Output: assets/sfx/*.wav  (44.1 kHz stereo). Run once; reused by every episode.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=assets/sfx/synth; mkdir -p "$OUT"
F="ffmpeg -y -v error"
SR=44100

# paper flip / slide: short brown-noise swish, band-passed, fast attack, soft tail
$F -f lavfi -i "anoisesrc=c=pink:r=$SR:a=0.9:d=0.35" -af \
 "highpass=f=900,lowpass=f=7000,afade=t=in:d=0.04,afade=t=out:st=0.08:d=0.27:curve=exp,volume=0.9,aecho=0.6:0.3:12:0.2" \
 -ac 2 "$OUT/paper.wav"

# ink stamp: low thud + paper slap transient
$F -f lavfi -i "sine=f=70:r=$SR:d=0.30" -f lavfi -i "anoisesrc=c=white:r=$SR:a=1:d=0.06" -filter_complex \
 "[0]afade=t=out:st=0.0:d=0.30:curve=exp,volume=2.4[a];[1]highpass=f=600,lowpass=f=5000,afade=t=out:d=0.06,volume=1.1[b];[a][b]amix=inputs=2:normalize=0,alimiter=limit=0.9" \
 -ac 2 "$OUT/stamp.wav"

# grease-pencil scratch: band-passed noise with a jittery amplitude (stroke texture)
$F -f lavfi -i "anoisesrc=c=white:r=$SR:a=0.8:d=0.55" -af \
 "bandpass=f=3200:w=2400,volume='0.55+0.45*sin(2*PI*23*t)*sin(2*PI*7*t)':eval=frame,afade=t=in:d=0.05,afade=t=out:st=0.40:d=0.15,volume=0.7" \
 -ac 2 "$OUT/pencil.wav"

# mechanical click (typewriter / ledger tick)
$F -f lavfi -i "anoisesrc=c=white:r=$SR:a=1:d=0.025" -f lavfi -i "sine=f=2400:r=$SR:d=0.02" -filter_complex \
 "[0]highpass=f=2000,afade=t=out:d=0.025[a];[1]afade=t=out:d=0.02,volume=0.5[b];[a][b]amix=inputs=2:normalize=0,volume=0.9" \
 -ac 2 "$OUT/click.wav"

# sub boom for the noir reveal: 42 Hz sine with pitch drop + soft noise bloom
$F -f lavfi -i "aevalsrc='0.9*sin(2*PI*(42+30*exp(-6*t))*t)*exp(-1.6*t)':s=$SR:d=2.2" -f lavfi -i "anoisesrc=c=brown:r=$SR:a=0.5:d=1.2" -filter_complex \
 "[1]lowpass=f=300,afade=t=out:d=1.2,volume=0.5[n];[0][n]amix=inputs=2:normalize=0,alimiter=limit=0.95" \
 -ac 2 "$OUT/boom.wav"

# laser hum: thin coral buzz sweeping up, with a little shimmer
$F -f lavfi -i "aevalsrc='0.25*sin(2*PI*(900+700*t)*t)+0.12*sin(2*PI*(1802+1400*t)*t)':s=$SR:d=1.1" -af \
 "tremolo=f=38:d=0.4,afade=t=in:d=0.08,afade=t=out:st=0.8:d=0.3,highpass=f=500,volume=0.55" \
 -ac 2 "$OUT/laser.wav"

# paper tear (receipt ripped): rough noise bursts
$F -f lavfi -i "anoisesrc=c=white:r=$SR:a=0.9:d=0.5" -af \
 "bandpass=f=2500:w=3000,volume='0.4+0.6*gt(sin(2*PI*31*t),0.2)':eval=frame,afade=t=in:d=0.02,afade=t=out:st=0.3:d=0.2,volume=0.8" \
 -ac 2 "$OUT/tear.wav"

# peak-normalise every sound to -4 dBFS so the mix gains in cues are predictable
for f in "$OUT"/*.wav; do
  peak=$(ffmpeg -i "$f" -af volumedetect -f null - 2>&1 | sed -n "s/.*max_volume: \(-\?[0-9.]*\) dB/\1/p")
  g=$(python3 -c "print(-4-($peak))")
  ffmpeg -y -v error -i "$f" -af "volume=${g}dB" "$f.tmp.wav" && mv "$f.tmp.wav" "$f"
done
ls -1 "$OUT"
