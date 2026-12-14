#!/usr/bin/env python3
"""Turn per-line voiceover files into one narration track + a word-level timeline.

Usage: python3 engine/build_timeline.py episodes/ep001

Reads  <ep>/episode.json  and  <ep>/vo/line<N>.mp3
Writes <ep>/build/vo.wav  and  <ep>/build/timeline.json

Word timing: there is no speech-recognition model in this environment, so each
line's caption words are spread over that line's *voiced* time (pauses found
with ffmpeg silencedetect are skipped), weighted by how long each word takes to
say. Lines are short (3-8 s), so the error stays around 0.1-0.2 s.
"""
import json, re, subprocess, sys
from pathlib import Path

SR = 44100
LEAD_IN = 0.25      # silence before first line
GAP = 0.30          # default pause between lines
TAIL = 1.6          # hold on the end card after the last line
KEEP_EDGE = 0.05    # silence kept at each trimmed edge



def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, check=True)


def duration(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
               "-of", "csv=p=0", str(path)]).stdout
    return float(out.strip())


def silences(path, noise="-38dB", d=0.12):
    err = run(["ffmpeg", "-i", str(path), "-af", f"silencedetect=noise={noise}:d={d}",
               "-f", "null", "-"]).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", err)]
    total = duration(path)
    if len(ends) < len(starts):
        ends.append(total)
    return list(zip(starts, ends)), total


def voiced_segments(path):
    sil, total = silences(path)
    segs, cur = [], 0.0
    for s, e in sil:
        if s > cur + 0.03:
            segs.append([cur, s])
        cur = max(cur, e)
    if total > cur + 0.03:
        segs.append([cur, total])
    return segs, total


def word_weight(tok):
    core = re.sub(r"[^\w$%.,']", "", tok)
    digits = sum(c.isdigit() for c in core)
    letters = sum(c.isalpha() for c in core)
    # "$70,000" is said "seventy thousand dollars": digits are slow to say.
    w = letters + digits * 3.2 + (4 if "$" in core else 0) + (5 if "%" in core else 0)
    return max(w, 2.5)


def tokens(caption):
    """words with their highlight: *one* or *several words* (a span shares one "span" id, so it counts once)"""
    out, span, k = [], None, 0
    for raw in caption.split():
        if raw.startswith("*") and span is None:
            k += 1; span = k
        hl = span is not None
        out.append({"text": raw.replace("*", ""), "hl": hl, **({"span": span} if hl else {})})
        if hl and raw.rstrip(".,:;!?…").endswith("*"):
            span = None
    return out


def chunk(words, max_words=3):
    chunks, cur = [], []
    for w in words:
        cur.append(w)
        end_punct = w["text"][-1] in ".,:;!?"
        if end_punct or len(cur) >= max_words:
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    # No one-word chunks: fold them into a neighbour (max 4 words on screen), unless folding across a sentence end makes the line too wide for IG buttons.
    merged = []
    for c in chunks:
        if len(c) == 1 and merged and len(merged[-1]) <= max_words and not (
            merged[-1][-1]["text"][-1] in ".!?" and len(" ".join(w["text"] for w in merged[-1] + c)) > 24
        ):
            merged[-1] = merged[-1] + c
        else:
            merged.append(c)
    if len(merged) > 1 and len(merged[0]) == 1:
        merged[1] = merged[0] + merged[1]
        merged.pop(0)
    return merged


def held(path, line, build):
    """`"hold": {"after": "<word>", "sec": .8}`: open a silent beat in the line at the pause after that word
    (owner 12.07.26: let the flash-forward breathe). Writes build/line<N>_held.wav and returns it."""
    h = line["hold"]
    segs, total = voiced_segments(path)
    words = tokens(line["caption"])
    ws = [word_weight(w["text"]) for w in words]
    k = next(i for i, w in enumerate(words) if w["text"].lower().startswith(h["after"].lower()))
    voiced = sum(e - s for s, e in segs)
    target, acc = sum(ws[:k + 1]) / sum(ws) * voiced, 0.0
    for s, e in segs:   # the word's end in file time
        if acc + (e - s) >= target:
            t_end = s + target - acc
            break
        acc += e - s
    gaps = [(segs[i][1], segs[i + 1][0]) for i in range(len(segs) - 1)]
    g = min(gaps, key=lambda g: abs((g[0] + g[1]) / 2 - t_end))
    cut = (g[0] + g[1]) / 2
    out = build / f"line{line['id']}_held.wav"
    run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-filter_complex",
         f"[0:a]atrim=0:{cut:.3f},asetpts=N/SR/TB,apad=pad_dur={h['sec']}[x];"
         f"[0:a]atrim={cut:.3f},asetpts=N/SR/TB[y];[x][y]concat=n=2:v=0:a=1[o]",
         "-map", "[o]", "-ar", str(SR), str(out)])
    print(f"  hold: line{line['id']} +{h['sec']}s at {cut:.2f}s (after '{words[k]['text']}')")
    return out, cut, k


def main(ep):
    ep = Path(ep)
    spec = json.loads((ep / "episode.json").read_text())
    build = ep / "build"
    build.mkdir(exist_ok=True)

    # premium reels open on the portrait ident: the first word waits for the match (brand.md, "The portrait")
    lead_in, tail = spec.get("lead_in", 1.0 if spec.get("premium") else LEAD_IN), spec.get("tail", TAIL)
    parts, lines, t = [], [], lead_in
    filter_in = []
    for i, line in enumerate(spec["lines"]):
        path = ep / "vo" / f"line{line['id']}.mp3"
        hold = None
        if line.get("hold"):
            path, cut, hk = held(path, line, build)
            hold = (cut, hk, float(line["hold"]["sec"]))
        segs, total = voiced_segments(path)
        a = max(segs[0][0] - KEEP_EDGE, 0)
        b = min(segs[-1][1] + KEEP_EDGE, total)
        segs = [[max(s - a, 0), e - a] for s, e in segs]
        length = b - a
        start = t

        words = tokens(line["caption"])
        weights = [word_weight(w["text"]) for w in words]
        total_w = sum(weights)
        voiced = sum(e - s for s, e in segs)

        def at(frac):  # fraction of voiced time -> seconds into the line
            target, acc = frac * voiced, 0.0
            for s, e in segs:
                if acc + (e - s) >= target - 1e-9:
                    return s + (target - acc)
                acc += e - s
            return segs[-1][1]

        def spread(ws, wts, segs_, ):
            vt = sum(e - s for s, e in segs_)
            def at2(frac):
                target, acc2 = frac * vt, 0.0
                for s, e in segs_:
                    if acc2 + (e - s) >= target - 1e-9:
                        return s + (target - acc2)
                    acc2 += e - s
                return segs_[-1][1]
            tw, acc = sum(wts), 0.0
            for w, wt in zip(ws, wts):
                w["start"] = round(start + at2(acc / tw), 3)
                acc += wt
                w["end"] = round(start + at2(acc / tw), 3)

        if hold:
            # a held line is timed in two parts (12.12.26, ep009): the words up to the hold word over the voice before
            # the cut, the rest over the voice after the silence, so the hold word ends at the cut (the weight estimate
            # alone smeared "$219." across the 1.1 s silence and the flash-forward fired late)
            c0 = hold[0] - a
            pre = [[s, min(e, c0)] for s, e in segs if s < c0]
            post = [[max(s, c0 + hold[2]), e] for s, e in segs if e > c0 + hold[2]]
            spread(words[:hold[1] + 1], weights[:hold[1] + 1], pre)
            spread(words[hold[1] + 1:], weights[hold[1] + 1:], post)
            line_hold = {"at": round(start + c0, 3), "sec": hold[2]}
        else:
            spread(words, weights, segs)
            line_hold = None

        gap = line.get("gap_after", GAP)
        end = start + length
        chs = []
        for c in chunk(words, line.get("chunk", 3)):
            chs.append({"start": c[0]["start"], "words": c})
        for j, c in enumerate(chs):
            c["end"] = chs[j + 1]["start"] if j + 1 < len(chs) else round(end + gap, 3)

        lines.append({**({"hold": line_hold} if line_hold else {}), "id": line["id"], "start": round(start, 3), "end": round(end, 3),
                      "next": round(end + gap, 3), "words": words, "chunks": chs,
                      "noir": bool(line.get("noir")), "coda": bool(line.get("coda")),
                      "vacuum_after": line.get("vacuum_after", 0)})
        parts.append((path, a, length))
        t = end + gap

    dur = lines[-1]["end"] + tail
    lines[-1]["next"] = round(dur, 3)
    lines[-1]["chunks"][-1]["end"] = round(min(lines[-1]["end"] + 0.4, dur), 3)

    # Build the narration track: each trimmed line placed at its start time.
    cmd = ["ffmpeg", "-y", "-v", "error"]
    for p, a, length in parts:
        cmd += ["-ss", f"{a:.3f}", "-t", f"{length:.3f}", "-i", str(p)]
    fl = []
    for i, ln in enumerate(lines):
        ms = int(ln["start"] * 1000)
        fl.append(f"[{i}:a]aresample={SR},adelay={ms}|{ms}[a{i}]")
    fl.append("".join(f"[a{i}]" for i in range(len(lines))) +
              f"amix=inputs={len(lines)}:normalize=0,apad,atrim=0:{dur:.3f}[out]")
    cmd += ["-filter_complex", ";".join(fl), "-map", "[out]", "-ac", "2",
            "-ar", str(SR), str(build / "vo.wav")]
    run(cmd)

    timeline = {"fps": spec.get("fps", 30), "duration": round(dur, 3), "lines": lines}
    (build / "timeline.json").write_text(json.dumps(timeline, indent=1))
    print(f"duration {dur:.2f}s, {len(lines)} lines")
    for ln in lines:
        print(f"  line{ln['id']}: {ln['start']:6.2f} -> {ln['end']:6.2f}  "
              + " | ".join(" ".join(w["text"] for w in c["words"]) for c in ln["chunks"]))
    # slash cuts (page.html slashTimes: a slash seam cuts at the line's "next"); strip times for the 15-fps check
    sl = [lines[i]["next"] for i in range(len(lines) - 1) if spec["lines"][i].get("seam") == "slash"]
    if sl:
        print("  slashes at: " + ", ".join(f"{t:.2f}s" for t in sl) + "  (plus the hook's in/out; strip each ±0.5 s)")
    cuts = [(lines[i]["next"], spec["lines"][i].get("seam", "left")) for i in range(len(lines) - 1)
            if spec["lines"][i].get("seam", "left") != "carry"]
    if cuts:
        print("  scene changes at: " + ", ".join(f"{t:.2f}s ({k})" for t, k in cuts) + "  (strip each ±0.5 s at 15 fps)")


if __name__ == "__main__":
    main(sys.argv[1])
