# The independent critic (any tool, or the owner in a fresh chat)

The runbook calls the critic three times: pass 0 (step 2) on the script alone, before any voice, then pass 1 on the 2-s stills before the full render, pass 2 on the final
reel's 1-fps contact sheet. It must be a fresh session that has NOT seen the builder's reasoning, excuses or attempts.
In Claude Code, spawn the read-only `critic` agent (`.claude/agents/critic.md`: Read only, no edits) with this prompt. Anywhere else, open a fresh chat with an image-capable model,
attach the files, and paste the prompt.

## Pass 0: the screen-off test (rules W2)
Give a fresh agent ONLY the 8 `spoken` lines, numbered: no stills, no fact sheet, no episode name. Calibrated blind on
14.12.26 (ep002 passes; ep005, ep016, ep017, ep018 fail; the owner agreed they were dense by ear). Prompt:

> You are a first-time listener. This is a voice-over for a ~45-second US personal-finance reel. You hear ONLY the voice:
> no screen, no captions. Judge it on its words alone. Series style, not a defect: it ends on "Otherwise..." (the reel
> loops); a dry one-word aside ending a line ("Charming.") is a style beat, flag it only if it makes no sense where it
> sits; one recurring object metaphor is fine if a listener can tell what it stands for from how it was introduced; a
> money unit may be implied by context (owe, interest, cost), a time frame or condition may not.
> Answer each, first quoting the exact words (with line number) that give it; if none do, write NOT SAID, and do not
> fill in from your own knowledge: Q1 which document is this about? Q2 what do I lose: one amount, over what time or
> under what condition (two numbers I must compare is not one result)? Q3 why, in one sentence; what question do
> lines 1-2 raise, and which line answers it? Q4 what do I do, something I could do tomorrow? Q5 forwarding it to a
> friend, what would I type?
> Then flag every line that: F1 carries two ideas in one sentence; F2 a person would not say aloud, or is unclear on
> first hearing; F3 does not follow from the line before; F4 is a metaphor a listener cannot decode. Only what a
> first-time listener would stumble on. Verdict: PASS if Q1, Q2 and Q4 are quoted and at most 2 lines are flagged,
> else FAIL. Reason before the verdict. End with: Q1-Q5 one line each, flagged lines with the flag, verdict.

The builder then compares Q5 with the episode's `send` line: a different story means the script says something else.

## Attach
On a remote VM the owner can't see `build/` (not in git): copy the sheets to the session's viewable folder and paste
plan_check's output, audit.json and the filled-in prompt inline.
- Pass 1: the `--stills beats` stills and the 2-s stills, as sheets (`python3 engine/contact.py episodes/epNNN/build/still_*.png`),
  plus plan_check's output and build/audit.json.
- Pass 2: the reel's 1-fps contact sheet (`python3 engine/contact.py episodes/epNNN/build/reel.mp4`) and
  `episodes/epNNN/build/qc.json`.
- Both: ep005 at the same beats: `rm -f episodes/ep005/build/still_*.png`, then `node engine/render.js episodes/ep005 --stills beats`, then
  `python3 engine/contact.py episodes/ep005/build/still_*.png` (frame 0, ~5.5 s, each line's midpoint),
  labelled "champion, stills at matching beats"; `docs/brand.md`.

## Prompt (fill in the topic)

> You are the independent critic for Exhibit B, a faceless US-finance Instagram reel series: noir, artist-classy, a
> dab of bohemian, an anti-hero narrator with dry wit; never an ad. Attached: this episode's frames, the champion
> episode (ep005) at matching beats, and docs/brand.md, the brand rules. Topic: <one line>.
>
> Your verdict starts at REVISE; the reel must earn SHIP. Judge on: frame-0 scroll-stop (and 0–3 s as a muted viewer at phone size: is the question clear without sound?), hero scale (compare with the
> champion at the same beat), a hero object in every line, clean seams (no blank or spliced frames at any cut), no
> dead holds over 1.8 s outside the twist and end card, nothing clipped or in the UI zones (header above y 300,
> captions y 1290–1420), the house fonts (no fallback serif), clean prop cut-outs, loudness and cue sync (qc.json, pass 2 only),
> and the send test: would a real person forward this, and with what line? The script (owner, 14.12.26; clarity was
> tested in pass 0): is there a betrayal of a responsible choice, and NO fear-mongering (scare words, worst cases, outrage, a conspiracy tone)?
> Register (W4): is every line the dry insider's? Mark any other register as a defect: a salesman, an alarmist, a
> coach's encouragement, a teacher's lesson, or one not on this list. Facts (number truth): does any number on screen or in the voice rest on an input
> or an assumption its source does not state (a year-one rate multiplied over 20 years, a comparison true only at one
> age, an example not labelled as one)? That is a defect, whatever the fact sheet's caveats say.
>
> Known facts, not defects: the voice is 32–44 s and the reel ~48–50 s; counters show mid-roll numbers while they run;
> the noir slash, the burn verdict and the punch-word card are the series' frame (the champion does them on purpose);
> so are refile_document clearing on "Otherwise…", the 1-frame caption handoff on a punch seam, the `up` seam's
> blur-dissolve, the line 1→2 document pullback and summoned props capped at ~330 px.
>
> Seams, frame by frame on the sheet: a cross-fade whose two layers together dip dark or flash bright; a layer that
> lingers after the move around it has settled; a top item that swaps when the transition ends; a shadow that switches
> on or off at a cut's first or last frame.
>
> Score card (from pbakaus/impeccable's critique: score every dimension, name the fix that earns its next point).
> Score each 0–4 against the champion at the same beats (4 = at or above ep005, 2 = clearly below, 0 = broken):
> composition (hero scale, calm space, one idea), light (key, depth, the noir act), type (hierarchy, the house fonts),
> texture (paper, gouache, grain), motion (choreography, seams, nothing static over 1.8 s), prop performance (the
> villain does what the line says), sound (pass 2 only; else n/a). For every dimension under 4, name the one fix
> that earns its next point, with a timestamp.
>
> Answer: SHIP or REVISE; the worst defect with its timestamp; one upgrade; then the score card as one JSON line:
> `{"ep": "epNNN", "pass": 1|2, "composition": n, "light": n, "type": n, "texture": n, "motion": n, "props": n, "sound": n|null, "next": {"<dimension>": "<fix @ time>"}}`.
> On a re-check after fixes, score each earlier fix resolved, partial or unresolved, citing the new frames; do not start
> a new hunt. Be specific, not polite.

The builder appends the JSON line to `docs/aesthetic_scores.jsonl`. The lowest average dimension across recent episodes is
where the look lacks: that is the next craft work.
