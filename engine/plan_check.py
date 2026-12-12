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


def main():
    epdir = Path(sys.argv[1]).resolve()
    ep = json.loads((epdir / "episode.json").read_text())
    if "plan" not in ep:
        sys.exit(f"{epdir.name}: no plan (legacy scenes.js episode)")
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
                if key in WORD_KEYS and isinstance(v, str):
                    if not any(v.lower() in w for w in tl.get(e["line"], [])):
                        fails.append(f"line {e['line']}: cue word '{v}' ({k}) is not spoken in the line")
        # episode-level cue words (ep006 run 2: a bad one passed here and crashed the render)
        L1 = ep["lines"][0]["id"]
        cues = [(L1, (ep.get("hook") or {}).get(k), "hook." + k) for k in ("after_word", "until_word")]
        cues += [(l["id"], (l.get("hold") or {}).get("after"), f"line {l['id']} hold.after") for l in ep["lines"]]
        le = ep.get("light_event") or {}
        cues.append((le.get("line"), le.get("word"), "light_event.word"))
        for ln, v, k in cues:
            if v and not any(v.lower() in w for w in tl.get(ln, [])):
                fails.append(f"{k} '{v}' is not spoken in line {ln}")
        # one highlight per caption chunk (runbook step 2)
        # (the punch word and the closing "Otherwise…" are signature beats, exempt; a breach warns: ep005 has one)
        punch = {p.lower() for l in ep["lines"] for p in (l.get("punch") or [])}
        for l in json.loads(tlp.read_text())["lines"]:
            for c in l["chunks"]:
                n = sum(1 for w in c["words"] if w.get("hl") and re.sub(r"[^\w]", "", w["text"].lower()) not in punch | {"otherwise"})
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
    for l in ep["lines"]:
        txt = (l["spoken"] + " " + l["caption"]).lower()
        for w in SLOP:
            if re.search(r"\b" + re.escape(w) + r"\b", txt):
                fails.append(f"line {l['id']}: banned phrase '{w}' (AI giveaway or bait; runbook step 2)")
    if not ep.get("send"):
        warns.append('no "send" in episode.json: who forwards this, and the one line they type (runbook step 2)')
    # a prop appears only on a line that names it (owner's ruling, 12.06.26): ep003_card needs "card" in that line
    spoken = {l["id"]: re.sub(r"[^a-z ]", " ", l["spoken"].lower()) for l in ep["lines"]}
    for e in ep["plan"]:
        for k, v in walk(e["p"]):
            if ".bank." in f".{k}" or k.startswith("bank."):
                continue   # a document's issuer (doc.bank.name) is printed text, not a prop (ep007)
            if k.split(".")[-1].split("[")[0] in ("name", "prop", "ghost") and isinstance(v, str):
                noun = re.sub(r"^ep\d+_", "", v).replace("_", " ").lower()
                words = spoken.get(e["line"], "").split()
                forms = {noun, noun + "s", noun + "es", noun[:-1] + "ies" if noun.endswith("y") else noun}   # glass -> glasses
                if not any(w in forms or w + "s" == noun for w in words):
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
    mvals = []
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
    said = " ".join(l["caption"] for l in ep["lines"]) + " " + " ".join(s.get("quote", "") + " " + s.get("claim", "") + " " + s.get("url", "") for s in ep.get("sources", []))
    said_n = {n.rstrip(".") for n in re.findall(r"\d[\d.]*", said.replace(",", ""))}
    def grounded(x):
        x = float(x)
        return any(abs(x - float(n)) < 1e-9 for n in said_n if n.replace(".", "", 1).isdigit()) or any(abs(x - m) <= max(.006, abs(m) * 1e-6) for m in mvals)
    for e in ep["plan"]:
        for k, v in walk(e["p"]):
            leaf = k.split(".")[-1].split("[")[0]
            if leaf in WORD_KEYS or leaf in ("file", "seed", "name", "prop"):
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
    prev = [x for x in led["episodes"] if x["id"] != ep["id"]][-CAT["window"]:]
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
