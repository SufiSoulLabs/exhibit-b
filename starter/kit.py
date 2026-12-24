#!/usr/bin/env python3
"""The whole pipeline for one reel folder (see README.md).

  kit.py voice  P [--only 2,3] [--seed 7]    reel.json lines -> vo/<n>.wav, from your studio (STUDIO_URL, STUDIO_KEY)
  kit.py prop   P name "one object, ..."     a cut-out picture -> assets/name.png, from the same studio
  kit.py time   P                            -> build/timeline.json: when every word is said (no voice yet: an estimate)
  kit.py still  P 0,1.5,3                    pictures + one sheet to look at: build/sheet.png
  kit.py render P [--workers 3]              -> build/reel.mp4, then check
  kit.py check  P                            loudness, Instagram re-encode, layout, size. Exit 1 on a failure
  kit.py sheet  P [--fps 1] [--from 0] [--to 9]   frames of the finished reel on one sheet
"""
import argparse, base64, json, os, re, subprocess, sys, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent; SR = 44100
DSP = ("silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:"
       "start_silence=0.12,areverse,silenceremove=stop_periods=-1:stop_duration=0.28:stop_silence=0.28:stop_threshold=-42dB,"   # trims ends, caps pauses
       "highpass=f=75,equalizer=f=160:t=q:w=1:g=2,equalizer=f=3400:t=q:w=1.4:g=1.5,equalizer=f=7200:t=q:w=2:g=-2,deesser=i=0.35,"
       "acompressor=threshold=-21dB:ratio=3:attack=6:release=90:makeup=2,loudnorm=I=-18:TP=-2:LRA=7")
VOICE = ("A dry, deadpan narrator, slightly amused. Brisk and clipped, about 160 words per minute, never excited, never salesy. Clean consonants. "
         "No dramatic pauses; keep the lines moving.")
PROP_STYLE = ("Hand-painted illustration of a single object, three-quarter view, centred with generous margin, isolated on a plain flat off-white "
              "background. Opaque gouache, visible brush strokes, charcoal ink linework, soft low side light. Muted palette. Blank surfaces. "
              "No text, no letters, no numbers, no logos, no photo, no 3D render, no table, no floor, no cast shadow, no hands.")


def ff(*a, tool="ffmpeg"):
    r = subprocess.run([tool, "-hide_banner", *(["-nostats", "-y"] if tool == "ffmpeg" else []), *map(str, a)], capture_output=True, text=True)
    if r.returncode: sys.exit(f"{tool} failed:\n{r.stderr[-1500:]}")
    return r.stderr if tool == "ffmpeg" else r.stdout


def secs(p): return float(ff("-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p, tool="ffprobe"))


def studio(path, body):
    url = os.environ.get("STUDIO_URL", "").rstrip("/")
    if not url: sys.exit("No studio: set STUDIO_URL (and STUDIO_KEY), or put your own files in vo/1.wav, vo/2.wav… and assets/*.png")
    q = urllib.request.Request(url + path, json.dumps(body).encode(), {"Content-Type": "application/json", "Authorization": f"Bearer {os.environ.get('STUDIO_KEY', 'set-by-proxy')}"})
    return json.load(urllib.request.urlopen(q, timeout=1800))


def voice(P, R, only, seed):
    ids = [i for i in range(1, len(R["lines"]) + 1) if not only or i in only]; v = R.get("voice", {}); (P / "vo/raw").mkdir(parents=True, exist_ok=True)
    out = studio("/tts", {"lines": [R["lines"][i - 1]["spoken"] for i in ids], "speaker": v.get("speaker", "Ryan"), "instruct": v.get("instruct") or VOICE, "seed": seed})
    for i, b in zip(ids, out["wavs"]):
        raw, dst = P / f"vo/raw/{i}.wav", P / f"vo/{i}.wav"; raw.write_bytes(base64.b64decode(b)); ff("-i", raw, "-af", DSP, "-ar", SR, "-ac", 1, dst)
        (P / "vo/takes").mkdir(exist_ok=True); (P / f"vo/takes/{i}_seed{seed}.wav").write_bytes(dst.read_bytes())   # every take is kept: copy one back to vo/<n>.wav to use it
        w = len(R["lines"][i - 1]["spoken"].split()) / secs(dst); print(f"line {i}: {secs(dst):.2f} s, {w:.1f} words/s" + ("  SLOW: another seed, or join it to the next line" if w < 1.9 else "  FAST: another seed, or fewer words" if w > 3 else ""))


def prop(P, R, name, desc, seed):
    from PIL import Image
    out = studio("/props", {"prompt": f"{desc}. {R.get('prop_style') or PROP_STYLE}", "seed": seed}); (P / "assets").mkdir(exist_ok=True); dst = P / f"assets/{name}.png"
    dst.write_bytes(base64.b64decode(out["cutout"])); im = Image.open(dst).convert("RGBA"); a = im.getchannel("A").point(lambda v: 0 if v < 12 else v); im.putalpha(a)
    im.crop(a.getbbox()).save(dst); print(dst, Image.open(dst).size, "- look at it before using it")


def weight(w):
    c = re.sub(r"[^\w$%.,']", "", w); d = sum(x.isdigit() for x in c); return max(2.5, sum(x.isalpha() for x in c) + 3.2 * d + 4 * ("$" in c) + 5 * ("%" in c))


def timeline(P, R):
    t = R.get("lead_in", .3); lines = []; B = P / "build"; B.mkdir(exist_ok=True); est = []
    for i, l in enumerate(R["lines"], 1):
        words, on = [], False
        for w in l["caption"].split():   # *one* or *several words* are marked
            on = on or w.startswith("*"); words.append({"text": w.replace("*", ""), "hl": on}); on = on and not re.search(r"\S\*\W*$", w)
        f = next((P / f"vo/{i}{e}" for e in (".wav", ".mp3") if (P / f"vo/{i}{e}").exists()), None)
        if f:   # caption words share out the voiced time (pauses skipped), by how long each takes to say: right to ~0.15 s
            L = secs(f); e = ff("-i", f, "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"); s0 = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", e)]; s1 = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", e)] + [L]
            segs, c = [], 0.
            for a, b in zip(s0, s1):
                if a > c + .03: segs.append((c, a))
                c = max(c, b)
            if L > c + .03: segs.append((c, L))
        else: L = len(l["spoken"].split()) / 2.4; segs = [(0, L)]; est.append(i)
        ws = [weight(w["text"]) for w in words]; tot, voiced, acc = sum(ws), sum(b - a for a, b in segs), 0.
        for w, k in zip(words, ws):
            g = acc / tot * voiced; acc += k
            for a, b in segs:
                if g <= b - a + 1e-9: break
                g -= b - a
            w["start"] = round(t + a + g, 3)
        chunks, cur, n = [], [], l.get("chunk", 4)
        for w in words:   # break at punctuation; a longer phrase is split evenly, so no word is left alone
            cur.append(w)
            if w["text"][-1] in ".,:;!?…" or w is words[-1]: k = -(-len(cur) // n); chunks += [cur[len(cur) * j // k:len(cur) * (j + 1) // k] for j in range(k)]; cur = []
        gap = l.get("gap", .3); end = t + L; cs = [{"start": c[0]["start"], "words": c} for c in chunks]
        for a, b in zip(cs, cs[1:] + [{"start": end + min(gap, .4)}]): a["end"] = round(b["start"], 3)
        lines.append({"start": round(t, 3), "end": round(end, 3), "words": words, "chunks": cs, "file": f and str(f.relative_to(P))}); t = end + gap
    dur = round(lines[-1]["end"] + R.get("tail", 1.2), 2); (B / "timeline.json").write_text(json.dumps({"duration": dur, "lines": lines}, indent=1)); print(f"{dur} s" + (f"  (lines {est}: no voice yet, timing is an estimate and silent)" if est else ""))
    for i, l in enumerate(lines, 1): print(f"  {i}: {l['start']:.2f}-{l['end']:.2f}  " + " | ".join(" ".join(w["text"] for w in c["words"]) for c in l["chunks"]))


def mix(P, R):
    """voice + music + sounds -> build/mix.wav at -16 LUFS. sounds: {"file", "at": seconds or [line, "word"], "gain": dB, "shift": s}"""
    T = json.loads((P / "build/timeline.json").read_text()); D = T["duration"]; inp, fl, lab = ["-f", "lavfi", "-t", D, "-i", f"anullsrc=r={SR}:cl=stereo"], [], ["[0:a]"]; n = 1
    def add(f, at, gain, extra="", pre=()):
        nonlocal n
        if not (P / f).exists(): sys.exit(f"sound not found: {P / f}")
        inp.extend([*pre, "-i", P / f]); ms = max(0, round(at * 1000)); fl.append(f"[{n}:a]aresample={SR},aformat=channel_layouts=stereo,{extra}volume={gain}dB,adelay={ms}|{ms}[a{n}]"); lab.append(f"[a{n}]"); n += 1
    for l in T["lines"]:
        if l["file"]: add(l["file"], l["start"], 0)
    m = R.get("music")
    if m: add(m["file"], 0, m.get("gain", -18), f"atrim={m.get('in', 0)},asetpts=N/SR/TB,atrim=0:{D},afade=t=in:d=0.4,afade=t=out:st={D - 1.2}:d=1.2," + "".join(f"volume=0:enable='between(t,{a},{b})'," for a, b in m.get("silence", [])), ("-stream_loop", -1))
    for s in R.get("sounds", []):
        at = s["at"]
        if isinstance(at, list): at = [w["start"] for w in T["lines"][at[0] - 1]["words"] if re.sub(r"^\W+", "", w["text"].lower()).startswith(at[1].lower())][0]
        add(s["file"], at + s.get("shift", 0), s.get("gain", -8))
    raw, out = P / "build/raw.wav", P / "build/mix.wav"; ff(*inp, "-filter_complex", ";".join(fl + ["".join(lab) + f"amix=inputs={len(lab)}:normalize=0,atrim=0:{D}[o]"]), "-map", "[o]", "-c:a", "pcm_f32le", raw)
    if len(lab) == 1: raw.replace(out); return
    g = -16 - loud(raw)[0]
    for _ in range(3):   # the limiter eats a little loudness: measure and correct
        ff("-i", raw, "-af", f"volume={g:.2f}dB,alimiter=limit=0.80:level=0:attack=3:release=60", "-ar", SR, "-c:a", "pcm_s16le", out); d = -16 - loud(out)[0]
        if abs(d) < .3: break
        g += d


def loud(p):
    e = ff("-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"); i = re.findall(r"I:\s+(-?[\d.]+|-inf) LUFS", e)[-1]; k = re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", e)[-1]; return float(i), float(k)


def node(P, *a):
    if subprocess.run(["node", HERE / "render.cjs", P, *map(str, a)]).returncode: sys.exit(1)


def check(P):
    B = P / "build"; v = B / "reel.mp4"; bad = []; i, tp = loud(v); wh = ff("-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", v, tool="ffprobe").strip()
    if i < -60: bad.append("silent: no voice, music or sounds yet")
    elif not -17 <= i <= -15: bad.append(f"loudness {i} LUFS (want -16 ±1)")
    if tp > -1: bad.append(f"true peak {tp} dB (want -1 or lower)")
    if wh != "1080,1920": bad.append(f"size {wh}")
    ff("-i", v, "-an", "-c:v", "libx264", "-preset", "veryfast", "-b:v", "3200k", "-maxrate", "3500k", "-bufsize", "6400k", B / "ig.mp4"); ff("-i", v, "-i", B / "ig.mp4", "-lavfi", f"ssim=stats_file={B / 'ssim.txt'}", "-f", "null", "-")
    s = [float(l.split("All:")[1].split()[0]) for l in (B / "ssim.txt").read_text().splitlines()]; k = min(range(len(s)), key=s.__getitem__)
    if s[k] < .90: bad.append(f"Instagram re-encode: SSIM {s[k]:.3f} at {k / 30:.1f} s (want .90): the texture there is too fine or moves too much")
    node(P, "audit"); bad += [f"layout: {m} at {t[0]} s" for m, t in json.loads((B / "layout.json").read_text())]
    print(f"{i} LUFS, peak {tp} dB, worst frame SSIM {s[k]:.3f}"); print("\n".join("FAIL " + b for b in bad) or "OK. Now look at the sheet, then watch it on a phone with sound."); return bad


def sheet(files, names, out, cols=8):
    from PIL import Image, ImageDraw
    w, h = 270, 480; cols = min(cols, len(files)); S = Image.new("RGB", (w * cols, (h + 20) * -(-len(files) // cols)), "white")
    for k, (f, n) in enumerate(zip(files, names)): x, y = k % cols * w, k // cols * (h + 20); S.paste(Image.open(f).convert("RGB").resize((w, h)), (x, y + 20)); ImageDraw.Draw(S).text((x + 5, y + 4), n, fill="black")
    S.save(out); print(out)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument("cmd", choices="voice prop time still render check sheet".split()); a.add_argument("project", type=Path); a.add_argument("rest", nargs="*")
    a.add_argument("--only", type=lambda s: [int(x) for x in s.split(",")]); a.add_argument("--seed", type=int, default=7); a.add_argument("--workers", type=int, default=3); a.add_argument("--fps", type=float, default=1); a.add_argument("--from", dest="t0", type=float, default=0); a.add_argument("--to", dest="t1", type=float)
    a = a.parse_args(); P = a.project.resolve(); R = json.loads((P / "reel.json").read_text()); B = P / "build"
    if a.cmd == "voice": voice(P, R, a.only, a.seed); timeline(P, R)
    elif a.cmd == "prop": prop(P, R, *a.rest[:2], a.seed)
    elif a.cmd == "time": timeline(P, R)
    elif a.cmd == "still": node(P, "still", a.rest[0]); t = a.rest[0].split(","); sheet([B / f"still_{float(x):g}.png" for x in t], [x + " s" for x in t], B / "sheet.png")
    elif a.cmd == "render":
        timeline(P, R); mix(P, R); node(P, "frames", a.workers); (B / "parts.txt").write_text("".join(f"file 'part{i}.mp4'\n" for i in range(a.workers)))
        ff("-f", "concat", "-i", B / "parts.txt", "-i", B / "mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", B / "reel.mp4"); print(B / "reel.mp4"); sys.exit(bool(check(P)))
    elif a.cmd == "check": sys.exit(bool(check(P)))
    else:
        d = B / "f"; d.mkdir(exist_ok=True); [f.unlink() for f in d.glob("*.jpg")]; t1 = a.t1 or secs(B / "reel.mp4"); ff("-ss", a.t0, "-t", t1 - a.t0, "-i", B / "reel.mp4", "-vf", f"fps={a.fps},scale=270:-1:out_color_matrix=bt601:out_range=pc", d / "%04d.jpg")
        fs = sorted(d.glob("*.jpg")); sheet(fs, [f"{a.t0 + i / a.fps:.2f} s" for i in range(len(fs))], B / "reel_sheet.png", 10)


if __name__ == "__main__": main()
