# The independent critic (any tool, or the owner in a fresh chat)

The runbook (step 8) calls the critic twice: pass 1 on the 2-s stills before the full render, pass 2 on the final
reel's 1-fps contact sheet. It must be a fresh session that has NOT seen the builder's reasoning, excuses or attempts.
In Claude Code, spawn a subagent with this prompt. Anywhere else, open a fresh chat with an image-capable model,
attach the files, and paste the prompt.

## Attach
On a remote VM the owner can't see `build/` (not in git): copy the sheets to the session's viewable folder and paste
plan_check's output, audit.json and the filled-in prompt inline.
- Pass 1: the `--stills beats` stills and the 2-s stills, as sheets (`python3 engine/contact.py episodes/epNNN/build/still_*.png`),
  plus plan_check's output and build/audit.json.
- Pass 2: the reel's 1-fps contact sheet (`python3 engine/contact.py episodes/epNNN/build/reel.mp4`) and
  `episodes/epNNN/build/qc.json`.
- Both: ep005 at the same beats: `rm -f episodes/ep005/build/still_*.png`, then `node engine/render.js episodes/ep005 --stills beats`, then
  `python3 engine/contact.py episodes/ep005/build/still_*.png` (frame 0, the cold open, each line's midpoint),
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
> and the send test: would a real person forward this, and with what line? The script (owner, 14.12.26): is there a
> betrayal of a responsible choice, one open question answered at the noir, a fix that leaves the viewer smart and in
> control, at most 3 spoken numbers, and NO fear-mongering (scare words, worst cases, outrage, a conspiracy tone)?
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
