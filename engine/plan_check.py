#!/usr/bin/env python3
"""Check an episode's plan against the device library before rendering, and record it in the ledger.

    python3 engine/plan_check.py episodes/ep003            # check (exit 1 on a failure)
    python3 engine/plan_check.py episodes/ep003 --record   # check, then add it to docs/device_ledger.json

Checks: every device exists in engine/devices.js and docs/devices.json; every cue word is spoken in its line
(needs build/timeline.json); every number shown on screen is in a caption, a source quote or the episode's checked "math" formulas;
every "math" formula evaluates to its expected value; rotating devices
respect their cooldown; the episode's fingerprint is not too similar to the last episodes (Jaccard over features:
device per line, props, documents, numbers, stamp text, layout constants that were overridden).
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAT = json.loads((ROOT / "docs/devices.json").read_text())
LEDGER = ROOT / "docs/device_ledger.json"
GRANDFATHERED = 16                       # last case number made before the 14.12.26 checks
LEGACY = {"ep001", "ep002", "ep004"}     # pre-premium-kit episodes kept as history
SPINE = {"hook_document", "summon_prop", "refile_document", "verdict_card"}   # the series frame (line 7 is always the verdict card)
WORD_KEYS = {"word", "tagWord", "punch", "close", "spend", "strike", "xray", "strikeWord", "afterWord", "clear", "statusWord", "until"}


import ast, operator
_OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv,
        ast.Pow: operator.pow, ast.USub: operator.neg, ast.UAdd: operator.pos}


def calc(expr):
    """Arithmetic only (numbers, + - * / **, round, min, max): no names, no calls beyond those three."""
    def go(n):
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)):
            return n.value
        if isinstance(n, ast.BinOp) and type(n.op) in _OPS:
            return _OPS[type(n.op)](go(n.left), go(n.right))
        if isinstance(n, ast.UnaryOp) and type(n.op) in _OPS:
            return _OPS[type(n.op)](go(n.operand))
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in ("round", "min", "max") and not n.keywords:
            return {"round": round, "min": min, "max": max}[n.func.id](*[go(a) for a in n.args])
        raise ValueError(f"not allowed: {ast.dump(n)[:40]}")
    return float(go(ast.parse(expr, mode="eval").body))


def walk(o, path=""):
    if isinstance(o, dict):
        for k, v in o.items():
            yield from walk(v, f"{path}.{k}" if path else k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from walk(v, f"{path}[{i}]")
    else:
        yield path, o


def features(ep):
    f = set()
    for e in ep["plan"]:
        f.add(f"line{e['line']}:{e['device']}")
        f.add(f"device:{e['device']}")
        for k, v in walk(e["p"]):
            leaf = k.split(".")[-1].split("[")[0]
            if leaf in ("name", "prop", "ghost") and isinstance(v, str) and ".bank." not in f".{k}":
                f.add(f"prop:{v}")
            elif leaf == "title" and isinstance(v, str):
                f.add(f"doc:{v}")
            elif leaf in ("x", "y", "w") or k.endswith("variant"):
                f.add(f"{e['device']}:{k}={v}")
            elif leaf == "text" and "stamp" in k:
                f.add(f"stamp:{v}")
    return f


NUMW = set("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen "
           "eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion "
           "percent quarter-million half-million".split())
GLUE = {"and", "a", "half", "point", "oh"}
UNITS = ["percent", "year", "years", "month", "months", "dollar", "dollars", "day", "days", "point"]


def spoken_numbers(text):
    """distinct numbers said aloud: runs of number words (or digits), 'and a half' / 'point' kept inside a run"""
    ws, runs, cur = re.findall(r"[A-Za-z0-9'%.,-]+", text.lower()), [], []
    for raw in ws:
        w = raw.strip(".,")
        isn = w in NUMW or w.split("-")[0] in NUMW or re.fullmatch(r"\d[\d,.]*%?", w) is not None
        if isn or (cur and w in GLUE):
            cur.append(w)
            if raw[-1] in ".," and not re.fullmatch(r"\d[\d,.]*%?", raw):   # a comma or full stop ends the number
                runs.append(cur); cur = []
        elif cur:
            runs.append(cur); cur = []
    if cur:
        runs.append(cur)
    runs = [" ".join(r[:-1] if r[-1] in GLUE else r) for r in runs]
    # a lone "one" is a pronoun or an article ("the one that hurts", "one tier down") unless a unit follows it
    out, text_l = [], " " + " ".join(w.strip(".,") for w in ws) + " "
    for r in runs:
        if r == "one" and not re.search(r" one (" + "|".join(UNITS) + r") ", text_l):
            continue
        out.append(r)
    return list(dict.fromkeys(r for r in out if r not in GLUE))


SMALL = {w: i for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen "
                                     "fifteen sixteen seventeen eighteen nineteen".split())}
TENS = {w: 10 * i for i, w in enumerate("_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()) if w != "_"}


def word_value(run):
    """'forty-one thousand seven hundred' -> 41700; 'six thirty-three' (a price said the short way) -> 633;
    'seven percent' -> 7; 'two and a half' -> 2.5; digits pass through. None if it can't be read."""
    ws = [w for w in re.split(r"[\s-]+", run.replace("percent", "").replace("%", "")) if w and w not in ("and", "a")]
    if len(ws) == 1 and re.fullmatch(r"\d[\d,.]*", ws[0]):
        return float(ws[0].replace(",", ""))
    total, cur, groups, frac = 0.0, 0.0, [], None
    for w in ws:
        if w == "half":
            frac = .5
        elif w in ("point", "oh"):
            return None
        elif w in SMALL:
            cur += SMALL[w]
        elif w in TENS:
            if 1 <= cur < 20:                          # "six thirty", "fifteen fifty": a price said the short way
                groups.append(cur); cur = TENS[w]
            else:
                cur += TENS[w]
        elif w == "hundred":
            cur = (cur or 1) * 100
        elif w in ("thousand", "million", "billion"):
            total += (cur or 1) * {"thousand": 1e3, "million": 1e6, "billion": 1e9}[w]; cur = 0
        elif w in ("quarter-million", "half-million"):
            total += 250000 if w.startswith("quarter") else 500000
        else:
            return None
    if groups:   # short-form price: "six thirty-three" = 6 * 100 + 33
        if len(groups) == 1 and groups[0] < 100 and cur < 100 and not total:
            return groups[0] * 100 + cur
        return None
    v = total + cur
    return v + (frac or 0) if v or frac else 0.0


def norm(x):
    return re.sub(r"\s+", "", str(x)).lower()


def script_checks(ep, epdir, fails, warns):
    """the script strategy (owner 14.12.26): one headline number, at most 3 spoken, do the math, two ideas, the loss
    within 3 s; and the figures cut from the voice stay on screen (episode.json "figures")"""
    said = spoken_numbers(" ".join(l["spoken"] for l in ep["lines"]))
    if len(said) > 3:
        fails.append(f"{len(said)} spoken numbers ({', '.join(said[:6])}{'...' if len(said) > 6 else ''}); max 3, rounded: "
                     "say the one that hurts, do the math for the viewer, leave the rest on the document")
    words = sum(len(l["spoken"].split()) for l in ep["lines"])
    if words > 115:   # W3
        warns.append(f"{words} spoken words (W3: ≤ ~110; cut a clause, not a beat)")
    punches = sum(len(l.get("punch") or []) for l in ep["lines"])
    if punches != 2:   # W6
        warns.append(f"{punches} punch words (W6: two dry-wit beats per episode)")
    # W4 (register: a dry insider; never alarmist, never a coach): phrases that give the tone away; the critic judges the rest
    TONE = {"W4 alarmist": ["robbed", "robbing", "scam", "scammed", "stealing", "steal from you", "nightmare",
                                   "terrifying", "shocking", "disaster", "they don't want you to know", "wake up",
                                   "destroy your", "ruin your", "trap you"],
            "W4 coach/teacher": ["you've got this", "you got this", "don't worry", "remember to", "make sure to",
                                        "it's important to", "the good news", "you can do it", "the key is",
                                        "take control of your", "here's how", "let me explain", "simply put"]}
    for l in ep["lines"]:
        txt = l["spoken"].lower().replace("’", "'")
        for rule, phrases in TONE.items():
            for p in phrases:
                if re.search(r"\b" + re.escape(p) + r"\b", txt):
                    warns.append(f"line {l['id']}: '{p}' ({rule}; say it dry, as an insider)")
    fig = ep.get("figures")
    if not fig or not fig.get("headline"):
        fails.append('no "figures": {"headline": "<the number that hurts>", "screen": [...the figures shown, not said]}')
        return
    head, screen = norm(fig["headline"]), [norm(x) for x in fig.get("screen", [])]
    placed = " ".join(norm(v) for e in ep["plan"] for _, v in walk(e["p"]) if isinstance(v, str))
    for f in [head] + screen:
        if f not in placed:
            fails.append(f"figure {f} is in figures but never on screen (put it on a document row or a counter)")
    if not any(head in norm(m) for l in ep["lines"] for m in re.findall(r"\*([^*]+)\*", l.get("caption", ""))):
        fails.append(f"headline {fig['headline']} is not a caption highlight (*{fig['headline']}*)")
    rows = set()
    for e in ep["plan"]:
        for k, v in walk(e["p"]):
            if k.endswith("rows") and isinstance(v, list):
                rows |= {i for i, r in enumerate(v) if isinstance(r, list) and any(head in norm(c) for c in r)}
    boxed = any(isinstance(v, int) and k.split(".")[-1] == "row" and v in rows and ("box" in k or "marks" in k or "newRow" in k)
                for e in ep["plan"] for k, v in walk(e["p"])) or any(head in norm(v) for e in ep["plan"]
                for k, v in walk(e["p"]) if isinstance(v, str) and k.split(".")[-1] in ("tag", "label", "word"))
    if not boxed:
        fails.append(f"headline {fig['headline']} gets no crimson ruled box (a box/marks on its row, or a tag/counter)")
    tlp = epdir / "build/timeline.json"
    if tlp.exists():
        l1 = json.loads(tlp.read_text())["lines"][0]
        hit = [w for w in l1["words"] if spoken_numbers(w["text"])]
        if not hit or hit[0]["start"] - l1["start"] > 3.0:
            warns.append("line 1: no number spoken in its first 3 s (the loss within 3 s, carried by the metaphor object)")


def kit_checks(ep, epdir, js, fails, warns):
    """the runbook's mechanical rules as checks (12.12.26): a rule the agent must remember is a rule it can forget"""
    lines = ep["lines"]
    # premium kit (runbook step 4)
    for k, want in (("premium", True), ("lead_in", 1.0), ("tail", 2.7)):
        if ep.get(k) != want:
            fails.append(f"{k} is {ep.get(k)!r}, the premium kit needs {want!r} (runbook step 4)")
    case = int(ep.get("case") or 0)
    for k in ("villain", "mascot", "hook", "kinetic", "opening", "oneTake", "math", "sources"):
        if k == "hook" and case > 18:   # the cold open is retired from ep019 (S4, 21.12.26): see the check below
            continue
        if not ep.get(k):
            fails.append(f"episode.json has no '{k}' (runbook step 4: copy ep005's and rewrite it)")
    miss = [l["id"] for l in lines if "shot" not in l]
    if miss:
        fails.append(f"lines {miss} have no 'shot' (copy ep005's matching line; without it text sits on the header tabs)")
    if any(isinstance(x, dict) and x.get("device") not in (None,) and "doc" in json.dumps(x.get("p", {})) for x in ep.get("plan", [])) \
            and not ep.get("bank") and not any("bank" in json.dumps(x.get("p", {})) for x in ep["plan"]):
        warns.append("no 'bank': documents print VANE & HALLOWAY TRUST CO. (right for a bank, wrong for a shop or a bill)")
    # summoned props: hero-sized but small enough that the camera can frame the document too (ep011: a 440 px cask
    # zoomed the shot out and cost a render), and clear of the right edge once parallax moves them (ep011)
    for x in ep.get("plan", []):
        if x["device"] in ("summon_prop", "refile_document"):
            pr = x["p"].get("prop") or {}
            if isinstance(pr, dict) and "w" in pr:
                if pr["w"] > 340:
                    fails.append(f"line {x['line']}: summoned prop is {pr['w']} px wide (max ~330 with a document in shot)")
                if pr.get("x", 0) + pr["w"] > 960:
                    fails.append(f"line {x['line']}: prop reaches x {pr.get('x', 0) + pr['w']} (keep x + w ≤ 960: parallax adds ~30, and Instagram's buttons start ~975)")
    # sources (runbook step 3)
    for i, src in enumerate(ep.get("sources", [])):
        for k in ("claim", "url", "quote"):
            if not str(src.get(k, "")).strip():
                fails.append(f"sources[{i}] has no '{k}' (read the page, quote the line)")
    # the beat of silence before the slash into noir (runbook step 4)
    for a, b in zip(lines, lines[1:]):
        if a.get("seam") == "slash" and b.get("noir") and not a.get("vacuum_after"):
            warns.append(f"line {a['id']}: slash into noir without vacuum_after (.26)")
    # kinetic cards (runbook step 8, Opening)
    kin = ep.get("kinetic") or []
    for ci, card in enumerate(kin, 1):
        rows = 1 + sum(1 for sg in card[:-1] if len(sg) > 2 and sg[2])
        if rows > 3:
            fails.append(f"kinetic card {ci}: {rows} rows (max 3: a 4th runs into the bust)")
        for sg in card:
            if sg[1] in ("big", "hit") and len(sg[0]) > 14:
                (fails if len(sg[0]) > 16 else warns).append(f"kinetic card {ci}: '{sg[0]}' is {len(sg[0])} characters ({sg[1]} max ~14)")
        if sum(sg[1] == "hit" for sg in card) != 1 or sum(sg[1] == "big" for sg in card) > 1:
            warns.append(f"kinetic card {ci}: wants one 'hit' and at most one 'big'")
    hold = (lines[0].get("hold") or {}).get("after") if lines else None
    if kin and hold and not kin[0][-1][0].lower().rstrip(".,").endswith(hold.lower().rstrip(".,")):
        fails.append(f"kinetic card 1 must end on the hold word '{hold}' (a segment after it never shows)")
    # props: recorded, and where the renderer reads them (runbook step 6)
    pj = epdir / "props.json"
    names = {v for x in ep.get("plan", []) for k, v in walk(x.get("p", {}))
             if isinstance(v, str) and re.match(r"^ep\d+_\w+$", v) and k.split(".")[-1].split("[")[0] in ("name", "prop", "ghost", "img")}
    if names and not pj.exists():
        fails.append("no props.json: record every prop {name, prompt, seed} (runbook step 6)")
    elif names:
        rec = {p["name"] for p in json.loads(pj.read_text())}
        for n in sorted(names - rec):
            warns.append(f"prop {n} is not in props.json")
    AT = (ep.get("oneTake") or {}).get("at") or {}
    for l in ep.get("lines", []):   # ep015: a carry/whip after a punch card reads a bust-only frame and the prop vanishes
        n = l["id"]; here, nxt = AT.get(str(n)), AT.get(str(n + 1))
        if l.get("punch") and here is not None and nxt is not None and here != nxt:
            fails.append(f"line {n}: ends on a punch card but oneTake travels to line {n + 1} (the carry fails silently: drop the punch or move the pan)")
    for n in sorted(names):
        if not (ROOT / "assets/props" / f"{n}.png").exists():
            fails.append(f"prop {n}: assets/props/{n}.png is missing (copy it there; the renderer only reads there)")
    # device code: data-URI images in double quotes break the style attribute (ep008: blank cards)
    if re.search(r"url\(\s*\"data:", js):
        fails.append("engine/devices.js has url(\"data:...\"): use single quotes inside url('...')")
    # W1 (owner 14.12.26): fit the length by cutting words, never by speeding the voice past the champions' 1.06
    case = int(re.sub(r"\D", "", str(ep.get("case", ""))) or 0)
    if case > 18 and float(ep.get("tts_tempo", 1.0)) > 1.06:
        fails.append(f"tts_tempo {ep['tts_tempo']} is faster than the champions' 1.06 (W1): cut words instead")
    # S4 retired (owner 21.12.26): no cold open, so no `hook` and no line-1 `hold` (its silent beat) in new episodes
    if case > 18 and ep.get("hook"):
        fails.append("`hook` is the cold open, retired 21.12.26 (rules S4): remove it")
    if case > 18 and lines and lines[0].get("hold"):
        fails.append("line 1 `hold` was the cold open's silent beat (S4 retired 21.12.26): remove it")
    # the voice, by numbers (runbook step 5), once build_timeline has run
    tlp = epdir / "build/timeline.json"
    if tlp.exists():
        T = json.loads(tlp.read_text())["lines"]
        held = sum((x.get("hold") or {}).get("sec", 0) for x in lines)
        voice = sum(l["end"] - l["start"] for l in T) - held   # speech only: no gaps, vacuums or the line-1 hold
        if not 32 <= voice <= 44.5:   # floor 32 (14.12.26): fewer spoken numbers make shorter scripts
            warns.append(f"voice is {voice:.1f} s of speech (32–44)")
        for l, spec in zip(T, lines):
            d = l["end"] - l["start"] - ((spec.get("hold") or {}).get("sec", 0))
            n = len(re.findall(r"[A-Za-z0-9']+", spec["spoken"]))
            wps = n / max(d, .1)
            if d > 7:
                fails.append(f"line {l['id']}: {d:.1f} s (over 7: re-roll --only {l['id']} --seed 11)")
            elif wps < 1.7 or (wps < 2.0 and n > 8):
                fails.append(f"line {l['id']}: {wps:.2f} words/s (floor 2.0; a short punch line 1.7)")
            elif wps < 2.0:
                warns.append(f"line {l['id']}: {wps:.2f} words/s (short punch line: fine if deliberate)")


def main():
    epdir = Path(sys.argv[1]).resolve()
    ep = json.loads((epdir / "episode.json").read_text())
    if "plan" not in ep:   # ep001: hand-written scenes.js from before the device library; nothing to check
        print(f"{epdir.name}: no plan (legacy scenes.js episode), not checked")
        sys.exit(0 if ep["id"] in LEGACY else 1)
    fails, warns = [], []
    js = (ROOT / "engine/devices.js").read_text()
    lib = set(re.findall(r"^  (\w+): \{\n    family:", js, re.M))
    for e in ep["plan"]:
        if e["device"] not in lib or e["device"] not in CAT["devices"]:
            fails.append(f"line {e['line']}: unknown device {e['device']}")
    # words are spoken in their line
    tlp = epdir / "build/timeline.json"
    if tlp.exists():
        tl = {l["id"]: [w["text"].lower() for w in l["words"]] for l in json.loads(tlp.read_text())["lines"]}
        for e in ep["plan"]:
            for k, v in walk(e["p"]):
                key = k.split(".")[-1].split("[")[0]
                if key == "strike" and e["device"] == "verdict_card":
                    continue   # verdict_card's strike is a style (burn, ink, type), not a word
                if (key in WORD_KEYS or key.endswith("Word")) and isinstance(v, str):   # ep016: custom *Word keys are cue words too
                    if not any(v.lower() in w for w in tl.get(e["line"], [])):
                        fails.append(f"line {e['line']}: cue word '{v}' ({k}) is not spoken in the line")
        # episode-level cue words (ep006 run 2: a bad one passed here and crashed the render)
        L1 = ep["lines"][0]["id"]
        cues = [(L1, (ep.get("hook") or {}).get(k), "hook." + k) for k in ("after_word", "until_word")]
        cues += [(l["id"], (l.get("hold") or {}).get("after"), f"line {l['id']} hold.after") for l in ep["lines"]]
        cues += [(l["id"], (l.get("light") or {}).get("word"), f"line {l['id']} light.word") for l in ep["lines"]]
        le = ep.get("light_event") or {}
        cues.append((le.get("line"), le.get("word"), "light_event.word"))
        for ln, v, k in cues:
            if v and not any(v.lower() in w for w in tl.get(ln, [])):
                fails.append(f"{k} '{v}' is not spoken in line {ln}")
        # refile_document (ep014): the camera holds tight on the document until newRow.word, so the prop must be summoned
        # after it (or it lands off frame: cost a render); and not so close to 'clear' that it only flashes (ep005: 0.4 s)
        TLW = {l["id"]: l["words"] for l in json.loads(tlp.read_text())["lines"]}
        for e in ep["plan"]:
            if e["device"] != "refile_document":
                continue
            ws, p = TLW.get(e["line"], []), e["p"]
            at = lambda v: next((w["start"] for w in ws if v and v.lower() in w["text"].lower()), None)
            tr, tp, tc = at((p.get("newRow") or {}).get("word")), at((p.get("prop") or {}).get("word")), at(p.get("clear"))
            if tr is not None and tp is not None and tp < tr:
                fails.append(f"line {e['line']}: refile prop word '{p['prop']['word']}' comes before newRow word '{p['newRow']['word']}' (the camera is still tight on the document: the prop lands off frame)")
            if tp is not None and tc is not None and tc - tp < .4:
                warns.append(f"line {e['line']}: refile prop gets {tc - tp:.1f} s before '{p['clear']}' clears it (ep005: 0.4 s; less reads as a flash)")
        for e in ep["plan"]:   # ep015: a hot row after the number word runs box_reveal's camera keys backwards
            if e["device"] != "box_reveal":
                continue
            ws, p = TLW.get(e["line"], []), e["p"]
            at = lambda v: next((w["start"] for w in ws if v and v.lower() in w["text"].lower()), None)
            tn = at((p.get("number") or {}).get("word"))
            for r in p.get("rows") or []:
                th = at(r.get("word")) if r.get("hot") else None
                if tn is not None and th is not None and th > tn + .01:
                    fails.append(f"line {e['line']}: box_reveal hot row '{r['word']}' comes after the number word (the camera runs backwards: put it at or before)")
        # one highlight per caption chunk (runbook step 2)
        # (the punch word and the closing "Otherwise…" are signature beats, exempt; a breach warns: ep005 has one)
        punch = {p.lower() for l in ep["lines"] for p in (l.get("punch") or [])}
        for l in json.loads(tlp.read_text())["lines"]:
            for c in l["chunks"]:
                n = len({w.get("span", id(w)) for w in c["words"] if w.get("hl") and re.sub(r"[^\w]", "", w["text"].lower()) not in punch | {"otherwise"}})
                if n > 1:
                    warns.append(f"line {l['id']}: chunk '{' '.join(w['text'] for w in c['words'])}' has {n} highlights (max 1)")
    else:
        warns.append("no build/timeline.json yet: cue words not checked")
    # AI-giveaway words and engagement bait never ship (adapted from social-media-video-agent's ban list, 12.12.26)
    SLOP = ["delve", "tapestry", "landscape", "testament", "paramount", "multifaceted", "intricate", "realm", "nuanced",
            "game-changer", "unlock", "elevate", "here's the truth", "dark truth", "most people don't realize",
            "nobody talks about", "let's break it down", "buckle up", "you won't believe", "wait until the end",
            "in a world where", "what if i told you", "did you know", "follow for more", "like and subscribe",
            "save this", "link in bio", "comment"]
    # runbook sentences made checks (cleanup 13.12.26)
    for l in ep.get("lines", []):
        bad = sorted(set(re.findall(r"[0-9:$%/&()@#+=]", l["spoken"])))
        if bad:   # W5: spoken is exactly what the voice reads; Ryan stalls on colons and misreads digits and symbols
            warns.append(f"line {l['id']}: {' '.join(bad)} in 'spoken' (W5: words only; write it as it is said)")
    form = str((ep.get("bank") or {}).get("form", ""))
    if len(form) > 6:
        warns.append(f"bank.form '{form}' is {len(form)} characters (≤ 6, or it wraps the exhibit code)")
    LS = ep.get("lines", [])
    for i in range(len(LS) - 1):
        if LS[i + 1].get("noir") and not LS[i].get("noir") and not LS[i].get("vacuum_after"):
            warns.append(f"line {LS[i]['id']}: no vacuum_after before the slash into noir (ep005: .26, a beat of silence)")
    hw = len(ep["lines"][0]["spoken"].split()) if ep.get("lines") else 0
    if hw > 14:   # social-media-video-agent's hook-length lint, set at the champion's own length (ep005: 13 words)
        warns.append(f"line 1: hook is {hw} words (ep005: 13; past 14 it runs ~6 s before the first turn: cut words)")
    for l in ep["lines"]:
        txt = (l["spoken"] + " " + l["caption"]).lower()
        for w in SLOP:
            if re.search(r"\b" + re.escape(w) + r"\b", txt):
                fails.append(f"line {l['id']}: banned phrase '{w}' (AI giveaway or bait; runbook step 2)")
    if not ep.get("send"):
        warns.append('no "send" in episode.json: who forwards this, and the one line they type (runbook step 2)')
    # a prop appears only on a line that names it (owner's ruling, 12.06.26): ep003_card needs "card" in that line
    spoken = {l["id"]: re.sub(r"[^a-z ]", " ", l["spoken"].lower()) for l in ep["lines"]}
    # the villain, once named, may ride into later lines unnamed (owner, 13.12.26: "trap" 9 times read as a tic);
    # it is still named wherever it performs, because a device's summon/cue word must be spoken (checked above)
    vil, vil_named = ep.get("villain"), None
    for e in sorted(ep["plan"], key=lambda e: e["line"]):

        for k, v in walk(e["p"]):
            if ".bank." in f".{k}" or k.startswith("bank."):
                continue   # a document's issuer (doc.bank.name) is printed text, not a prop (ep007)
            if k.split(".")[-1].split("[")[0] in ("name", "prop", "ghost") and isinstance(v, str):
                noun = re.sub(r"^ep\d+_", "", v).replace("_", " ").lower()
                words = spoken.get(e["line"], "").split()
                forms = {noun, noun + "s", noun + "es", noun[:-1] + "ies" if noun.endswith("y") else noun}   # glass -> glasses
                named = any(w in forms or w + "s" == noun for w in words)
                if v == vil:
                    if named and vil_named is None:
                        vil_named = e["line"]
                    if vil_named is not None and e["line"] > vil_named:
                        continue
                if not named:
                    fails.append(f"line {e['line']}: prop '{v}' is on screen but the line never says '{noun}'")
    # story, not spreadsheet (owner, 12.06.26): at most one table device per act
    act = {l["id"]: l["act"] for l in ep["lines"]}
    tables = {}
    for e in ep["plan"]:
        if CAT["devices"].get(e["device"], {}).get("table"):
            tables.setdefault(act.get(e["line"]), []).append(e["line"])
    for a, ls in tables.items():
        if len(ls) > 1:
            fails.append(f"act {a}: {len(ls)} table devices (lines {ls}); keep one, put the other numbers on objects")
    # the villain object's arc: set up in act 0, performs in a middle act, put away in the last line
    vil = ep.get("villain")
    if not vil:
        warns.append("no villain object named (episode.json \"villain\")")
    else:
        on = {e["line"] for e in ep["plan"] if any(v == vil for _, v in walk(e["p"]))}
        last = max(l["id"] for l in ep["lines"])
        if not any(act.get(n) == 0 for n in on):
            fails.append(f"villain {vil} is not set up in act 0")
        if not any(act.get(n) in (1, 2) for n in on):
            fails.append(f"villain {vil} never performs in the middle acts")
        if last not in on:
            fails.append(f"villain {vil} is not put away in the last line")
    # math: every derived number is a formula with its expected result (episode.json "math")
    mvals, own_only = [], []
    for k, m in (ep.get("math") or {}).items():
        try:
            got = calc(m["expr"])
        except Exception as x:
            fails.append(f"math {k}: bad formula ({x})"); continue
        if abs(got - float(m["expected"])) > float(m.get("tol", 0.01)):
            fails.append(f"math {k}: {m['expr']} = {got:.4f}, not {m['expected']}")
        mvals.append(float(m["expected"]))
    if "math" not in ep:
        warns.append('no "math" block: derived numbers are unchecked (legacy episodes warn; new ones fail)')
    # numbers on screen are said, sourced or computed (owner: no source, no number). Every string and every
    # drum/number value in the plan is scanned, not just a few keys.
    nums = lambda txt: {n.rstrip(".") for n in re.findall(r"\d[\d.]*", txt.replace(",", "")) if n.rstrip(".").replace(".", "", 1).isdigit()}
    quoted = nums(" ".join(s.get("quote", "") + " " + s.get("url", "") for s in ep.get("sources", [])))   # a URL's number names the document (Model 808)
    own = nums(" ".join(l["caption"] for l in ep["lines"]) + " " + " ".join(s.get("claim", "") for s in ep.get("sources", [])))
    # illustrative numbers (a made-up example card: ep016's $10,000 limit) are allowed only when declared in
    # episode.json "examples": {"10,000": "why it is an example"}; the screen or caption must say it is an example
    examples = {}
    for kx, why in (ep.get("examples") or {}).items():
        try:
            examples[float(str(kx).replace(",", "").replace("$", "").replace("%", ""))] = why
        except ValueError:
            own_only.append(f'examples key {kx!r} is not a number')
    if examples:
        warns.append("illustrative numbers (examples): " + ", ".join(f"{k:g}" for k in examples) + ": the fact sheet and the screen or caption must say 'example' (F5)")
    # a math formula grounds its result only if its own inputs are sourced (red team: "expr": "9999" sourced anything)
    # grounded results build up from real sources only (no formula vouches for itself or for a twin)
    M = ep.get("math") or {}
    ins = {kx: [float(c) for c in re.findall(r"\d+(?:\.\d+)?", str(m.get("expr", ""))) if float(c) > 100] for kx, m in M.items()}
    base = [float(n) for n in quoted] + list(examples)
    near = lambda v, gs: any(abs(v - g) <= max(.006, abs(g) * 1e-6) for g in gs)
    good, grew = set(), True
    while grew:
        grew = False
        known = base + [float(M[kk]["expected"]) for kk in good]
        for kx in M:
            if kx not in good and "expected" in M[kx] and all(near(v, known) for v in ins[kx]):
                good.add(kx); grew = True
    for kx in M:
        if kx not in good:
            bad = [f"{v:g}" for v in ins[kx] if not near(v, base + [float(M[kk]["expected"]) for kk in good])]
            own_only.append(f"math {kx}: input {', '.join(bad) or '?'} is in no source quote, example or sourced math result")
    good_vals = [float(M[kk]["expected"]) for kk in good]
    pool = [float(n) for n in quoted] + good_vals + list(examples)
    def sourced(x, rounded=False):
        """x is in a source quote or a checked math result; rounded=True also takes x as a rounding of one (2-3 figures)"""
        x = float(x)
        if any(abs(x - g) <= max(.006, abs(g) * 1e-6) for g in pool):
            return True
        sig = len(re.sub(r"^0+|\.|0+$", "", f"{x:g}"))
        return rounded and sig <= 3 and any(g and abs(x - g) <= abs(g) * .05 for g in pool)
    def grounded(x):   # legacy grounding (episodes made before 14.12.26): a caption, a claim or any math result counted
        return sourced(x) or any(abs(float(x) - float(n)) < 1e-9 for n in own) or any(abs(float(x) - m) <= max(.006, abs(m) * 1e-6) for m in mvals)
    # a number grounded only by our own words (a caption, a claim) is not sourced (red team 14.12.26: a made-up
    # $9,999 in a caption and on a document passed). Captions mirror the voice, so they are checked too.
    for e in ep["plan"]:
        for k, v in walk(e["p"]):
            leaf = k.split(".")[-1].split("[")[0]
            if isinstance(v, str) and leaf not in WORD_KEYS and not leaf.endswith("Word") and leaf not in ("file", "seed", "name", "prop"):
                for n in nums(v):
                    if len(n.replace(".", "")) > 1 and not re.fullmatch(r"0\d+", n) and grounded(n) and not sourced(n):
                        own_only.append(f"line {e['line']}: on-screen {n} is only in our own words (a caption or a claim): quote the source or put it in math")
    for l in ep["lines"]:   # the voice too: a spoken number is a rounding of something sourced (misspoken or made up fails)
        for run in spoken_numbers(l["spoken"]):
            v = word_value(run)
            if v is not None and v >= 10 and not sourced(v, rounded=True):
                own_only.append(f"line {l['id']}: spoken '{run}' ({v:g}) is in no source quote, example or sourced math")
    for l in ep["lines"]:
        for n in nums(l.get("caption", "")):
            if len(n.replace(".", "")) > 1 and not sourced(n, rounded=True):
                own_only.append(f"line {l['id']}: caption number {n} is in no source quote or math (the voice says it too)")
    for e in ep["plan"]:
        for k, v in walk(e["p"]):
            leaf = k.split(".")[-1].split("[")[0]
            if leaf in WORD_KEYS or leaf.endswith("Word") or leaf in ("file", "seed", "name", "prop"):
                continue
            nums = []
            if isinstance(v, str):
                nums = [n.rstrip(".") for n in re.findall(r"\d[\d,.]*", v.replace(",", ""))]
            elif leaf in ("value", "from") and isinstance(v, (int, float)) and not isinstance(v, bool):
                nums = [str(v)]
            for n in nums:
                if n and n.replace(".", "", 1).isdigit() and len(n.replace(".", "")) > 1 and not re.fullmatch(r"0\d+", n) and not grounded(n):
                    (fails if "math" in ep else warns).append(f"line {e['line']}: on-screen number {n} ({k}) is not in a caption, a source quote or the math")
    # cooldowns and similarity against the ledger
    led = json.loads(LEDGER.read_text()) if LEDGER.exists() else {"episodes": []}
    eps = led["episodes"]   # compare with the episodes recorded BEFORE this one, so re-checking an old episode
    cut = next((i for i, x in enumerate(eps) if x["id"] == ep["id"]), len(eps))   # doesn't judge it by newer ones
    prev = eps[:cut][-CAT["window"]:]
    for e in ep["plan"]:
        d = CAT["devices"].get(e["device"], {})
        if e["device"] in SPINE:
            continue   # the premium spine is the series' frame: exempt from cooldowns (runbook step 7)
        if all(e["device"] in x["devices"] for x in prev[-2:]) and len(prev) >= 2:
            fails.append(f"line {e['line']}: {e['device']} would be a 3rd episode in a row (runbook: max 2); swap it or write a new device")
            continue
        if d.get("layer") == "rotating" and d.get("cooldown"):
            recent = prev[-d["cooldown"]:]
            if any(e["device"] in x["devices"] for x in recent):
                warns.append(f"line {e['line']}: {e['device']} was used in the last {d['cooldown']} episode(s); vary it (variant/params) or swap the device")
    mine = features(ep)
    for x in prev:
        other = set(x["features"])
        j = len(mine & other) / max(1, len(mine | other))
        (fails if j > CAT["similarity_max"] else warns if j > CAT["similarity_max"] * .8 else []).append(
            f"similarity to {x['id']}: {j:.2f} (max {CAT['similarity_max']})")
    kf = own_only
    kit_checks(ep, epdir, js, kf, warns)
    script_checks(ep, epdir, kf, warns)
    # grandfathered: episodes made before these checks (case numbers up to 016, 14.12.26) warn; from 017 on they fail,
    # re-edits included. Not by "recorded in the ledger": that let any recorded episode skip them (red team 14.12.26).
    num = int(re.sub(r"\D", "", ep["id"]) or 0)
    old = 0 < num <= GRANDFATHERED
    (warns if old else fails).extend(("(made before this check) " if old else "") + f for f in kf)
    if ep.get("legacy"):   # pre-premium episodes kept as history, never copied; the flag works only for these
        if ep["id"] in LEGACY:
            warns.extend(f"(legacy: {ep['legacy']}) " + f for f in fails)
            fails = []
        else:
            fails.append(f'"legacy" is reserved for {", ".join(sorted(LEGACY))}: remove it')
    for w in warns:
        print("WARN ", w)
    for f in fails:
        print("FAIL ", f)
    print(f"{ep['id']}: {len(ep['plan'])} lines, {len(mine)} features, {'FAIL' if fails else 'OK'}")
    if "--record" in sys.argv and not fails:
        led["episodes"] = [x for x in led["episodes"] if x["id"] != ep["id"]] + [
            {"id": ep["id"], "devices": [e["device"] for e in ep["plan"]], "features": sorted(mine)}]
        LEDGER.write_text(json.dumps(led, indent=1, ensure_ascii=False) + "\n")
        print("recorded in", LEDGER.relative_to(ROOT))
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
