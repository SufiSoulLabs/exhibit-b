#!/usr/bin/env python3
"""Exhibit B studio client: voice and props from the Modal app (engine/modal_app.py), over HTTPS.

    python3 engine/studio.py voice episodes/ep002            # every line -> vo/line<N>.mp3 (TTS + local DSP)
    python3 engine/studio.py voice episodes/ep002 --only 3,5 # redo some lines
    python3 engine/studio.py prop  episodes/ep002 jar "a glass jar ..." [--seed 7]   # -> <ep>/props/jar.png
    python3 engine/studio.py design assets/voice --seeds 7,8,9    # candidate narrator voices from NARRATOR_DESIGN

The series narrator: if assets/voice/narrator.json exists ({"ref": "narrator.wav", "text": "<its transcript>"}), every
episode is voiced by cloning that frozen reference clip (Qwen3-TTS Base); otherwise by speaker Ryan (CustomVoice).

EXHIBIT_API is the deployed base URL (https://<workspace>--exhibit-b-api.modal.run).
The bearer key is injected by the session's network proxy; the placeholder below is overwritten in transit.
"""
import argparse
import base64
import json
import os
import subprocess
import sys
import urllib.request
from pathlib import Path

API = os.environ.get("EXHIBIT_API", "https://joestilllives--exhibit-b-api.us-east.modal.run").rstrip("/")
KEY = os.environ.get("EXHIBIT_KEY", "proxy-injected")

# Gideon's register, kept as the series voice: Qwen3-TTS speaker Ryan, steered by instruction
VOICE_INSTRUCT = ("A dry, deadpan male narrator with quiet menace and wit, like a noir detective reading evidence "
                  "aloud. Brisk and clipped, about 160 words per minute, slightly amused, never excited, never "
                  "salesy. Clean consonants. No dramatic pauses; keep the lines moving.")

# the narrator, designed once (Qwen3-TTS VoiceDesign) and then frozen as a reference clip
NARRATOR_DESIGN = ("Male, early forties, low warm baritone with a little smoke in it. American, close-miked, intimate. "
                   "Dry and deadpan, quietly amused, a hint of menace: a noir detective reading the evidence aloud to "
                   "one person across a desk. Unhurried but brisk, about 150 words per minute, clean consonants, "
                   "falling endings, never excited, never salesy, no upspeak.")
NARRATOR_SCRIPT = ("This line on your pay stub dodges the I.R.S. three times. Legally. Money goes in before tax, grows "
                   "without tax, and comes out tax-free. Spend it every year, and you've turned a shelter into a "
                   "wallet. Charming. So it was never a spending account. Otherwise...")
VOICE_DIR = Path(__file__).resolve().parent.parent / "assets/voice"

# the house prop style: one object, hand-painted gouache, muted palette, isolated on a flat ground (cut out after)
PROP_STYLE = ("Hand-painted artist's illustration of a single object, three-quarter view, centred with generous "
              "margin, isolated on a plain flat off-white background. Opaque gouache with visible brush strokes "
              "and dry-brush texture on cold-press paper grain, confident charcoal ink linework of varying weight, "
              "slightly imperfect hand-drawn edges, fine diagonal cross-hatching in the shadows, like a bohemian "
              "illustrator's spot art. Muted palette: tan, walnut brown, cream, charcoal, oxidised brass, one accent "
              "of muted crimson. Worn, used, collected, small hand-made details. Soft low side light. No text, no "
              "letters, no numbers, no logos, no photo, no 3D render, no table, no floor, no cast shadow.")

# the voice chain (ffmpeg, local, free): trim the ends, clean the lows, warmth and presence, de-ess,
# compress for a close-mic read, then level each line to the same loudness
DSP = ("silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,"
       "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.12,areverse,"
       "silenceremove=stop_periods=-1:stop_duration=0.28:stop_silence=0.28:stop_threshold=-42dB,"   # cap every pause
       "highpass=f=75,equalizer=f=160:t=q:w=1:g=2,equalizer=f=3400:t=q:w=1.4:g=1.5,"
       "equalizer=f=7200:t=q:w=2:g=-2,deesser=i=0.35,"
       "acompressor=threshold=-21dB:ratio=3:attack=6:release=90:makeup=2,"
       "loudnorm=I=-18:TP=-2:LRA=7")


def post(path, body, timeout=1800):
    if not API:
        sys.exit("EXHIBIT_API is not set (the deployed Modal URL)")
    req = urllib.request.Request(API + path, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "Authorization": f"Bearer {KEY}"})
    with urllib.request.urlopen(req, timeout=timeout) as r:   # Modal answers long jobs with a 303; urllib follows it
        return json.load(r)


def voice(ep: Path, only=None, seed=7):
    spec = json.loads((ep / "episode.json").read_text())
    lines = [l for l in spec["lines"] if not only or l["id"] in only]
    nar = VOICE_DIR / "narrator.json"
    if nar.exists() and not spec.get("tts_speaker"):          # the series narrator (cloned)
        n = json.loads(nar.read_text())
        ref = base64.b64encode((VOICE_DIR / n["ref"]).read_bytes()).decode()
        out = post("/voice_clone", {"lines": [l["spoken"] for l in lines], "ref_b64": ref, "ref_text": n["text"], "seed": seed})
    else:
        out = post("/tts", {"lines": [l["spoken"] for l in lines], "speaker": spec.get("tts_speaker", "Ryan"),
                            "instruct": spec.get("tts_instruct", VOICE_INSTRUCT), "seed": seed})
    (ep / "vo").mkdir(exist_ok=True)
    for l, b64 in zip(lines, out["wavs"]):
        (ep / "vo" / "raw").mkdir(exist_ok=True)
        rawp = ep / "vo" / "raw" / f"line{l['id']}.wav"        # kept, so the DSP can be re-run with no GPU call
        rawp.write_bytes(base64.b64decode(b64))
        process(ep, spec, l["id"])


def process(ep: Path, spec: dict, lid: int):
    """raw TTS wav -> vo/line<N>.mp3 through the local DSP chain (and the episode's optional tempo)"""
    raw = ep / "vo" / "raw" / f"line{lid}.wav"
    dst = ep / "vo" / f"line{lid}.mp3"
    tempo = float(spec.get("tts_tempo", 1.0))
    af = DSP + (f",atempo={tempo:.3f}" if abs(tempo - 1) > .005 else "")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(raw), "-af", af, "-ar", "44100",
                    "-c:a", "libmp3lame", "-q:a", "2", str(dst)], check=True)
    print(dst)


def design(dst: Path, seeds=(7, 8, 9), instruct=NARRATOR_DESIGN):
    """candidate narrators: one take of NARRATOR_SCRIPT per seed -> dst/design_<seed>.wav (pick one, freeze it)"""
    dst.mkdir(parents=True, exist_ok=True)
    for sd in seeds:
        out = post("/voice_design", {"lines": [NARRATOR_SCRIPT], "instruct": instruct, "seed": sd})
        p = dst / f"design_{sd}.wav"
        p.write_bytes(base64.b64decode(out["wavs"][0]))
        print(p)


def prop(ep: Path, name: str, desc: str, seed=7, reuse=False):
    """every seed's raw + cut-out is kept in props/raw/; reuse=True rebuilds props/<name>.png from that seed, no studio call"""
    from PIL import Image
    d = ep / "props"; (d / "raw").mkdir(parents=True, exist_ok=True)
    cut = d / "raw" / f"{name}_{seed}_cut.png"
    if reuse:
        if not cut.exists():
            sys.exit(f"no kept cut-out {cut}: that seed was never generated")
    else:
        out = post("/props", {"prompt": f"{desc}. {PROP_STYLE}", "seed": seed})
        (d / "raw" / f"{name}_{seed}.png").write_bytes(base64.b64decode(out["raw"]))
        cut.write_bytes(base64.b64decode(out["cutout"]))
    # same clean-up as the series props: drop near-transparent fringe, crop, pad square, bottom-aligned
    im = Image.open(cut).convert("RGBA")
    a = im.split()[3].point(lambda v: 0 if v < 12 else v); im.putalpha(a)
    im = im.crop(a.getbbox()); w, h = im.size; s = max(w, h)
    sq = Image.new("RGBA", (s, s), (0, 0, 0, 0)); sq.paste(im, ((s - w) // 2, s - h), im)
    sq.save(d / f"{name}.png")
    print(d / f"{name}.png")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["voice", "dsp", "prop", "design"])
    ap.add_argument("ep", type=Path)
    ap.add_argument("name", nargs="?")
    ap.add_argument("desc", nargs="?")
    ap.add_argument("--only", type=lambda s: [int(x) for x in s.split(",")])
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--use-seed", type=int, help="prop: rebuild props/<name>.png from an earlier seed's kept cut-out")
    ap.add_argument("--seeds", type=lambda s: [int(x) for x in s.split(",")], default=[7, 8, 9])
    a = ap.parse_args()
    if a.cmd == "design":
        design(a.ep, a.seeds)
        sys.exit()
    if a.cmd == "voice":
        voice(a.ep, a.only, a.seed)
    elif a.cmd == "dsp":
        spec = json.loads((a.ep / "episode.json").read_text())
        for l in spec["lines"]:
            if not a.only or l["id"] in a.only:
                process(a.ep, spec, l["id"])
    else:
        if a.use_seed is not None:
            if not a.name:
                sys.exit("prop --use-seed needs NAME")
            prop(a.ep, a.name, "", a.use_seed, reuse=True)
        else:
            if not (a.name and a.desc):
                sys.exit("prop needs NAME and DESCRIPTION")
            prop(a.ep, a.name, a.desc, a.seed)
