# Exhibit B reel factory

Daily faceless US-finance Instagram reels rendered from code. To make an episode, use the
`exhibit-b-reel` skill (`.claude/skills/exhibit-b-reel/SKILL.md`); it is the runbook.

- Rules ledger: `docs/rules.yaml` indexes every rule (id, why, who enforces it, status). Change a rule there first, then
  the prose; retire, never delete. Rules checked only by `owner` are the next to turn into code.
- How a rule is written (owner, 14.12.26): it solves the whole class of problem, not the one incident. State the
  general principle; the incident is its example. Before adding a rule, extend an existing one if it covers the class.
  This is the ratchet: each mistake tightens the system once, for its whole class, and the rule count stays small.
  Applied 14.12.26: number truth (F5), register (W4), spoken text (W5), seen on a phone (X1), desk physics (P10),
  motivated light (L3), one truth in two places (R3), licences (A5). Exact thresholds stay inside the rule.
- Ground truth: `docs/reference/ep002_v5_master.mp4`, then `docs/brand.md` (one current version), then `episodes/ep005/` (the champion's kit).
- The two champions (owner, 12.07.26): the reference reel ep002 v5 (`docs/reference/ep002_v5_master.mp4`) and
  ep005 v17 (`episodes/ep005`, commit `ecc0176`; replaced v16 on 12.07.26). They are the bar. Never ship below them; aim for 10.
  ep016 v1 (commit `69e30d5`; owner 14.12.26: "the new alternative champion, the floor", 7.5–8/10) is the floor and the
  first reel on the 13.12.26 colour. It is also clean test run 1 of 2 (owner's verdict given); ep017 is run 2.
- Stay inside that universe. Artist-classy, noir, a dab of bohemian, an anti-hero's dry wit. Never an ad.
- Voice and props come from the Modal studio (`engine/modal_app.py`, deployed by GitHub Actions) via `engine/studio.py`.
  Its key is injected by the cloud environment's network proxy: never ask for it, print it, or commit it.
- Do not commit MP4s or `episodes/*/build/` (except `timeline.json`).
- Facts: every number needs a primary source that was actually read. No source, no number.
- Outside Claude Code: `docs/portability.md` lists every external dependency.
- Standing decisions (owner, 12.07.26): the voice is parked: the owner has a plan; keep the current voice, and do not
  propose paid voices, recording or voice cloning unless asked. Changes that clear the "high ROI, >10% lift" bar
  (docs/brand.md) are applied without asking. Open idea, not yet approved: one hero shot per act break (the
  opening's craft: one colour, one motivated light, macro, depth; ~1.5 s; never the oxblood velvet), prototyped
  first at ep005's odometer reveal as stills for the owner to judge.
- Next (owner, 12.07.26; the test runs it waited on finished 14.12.26): the variation system: locked spine + one new signature move per episode, from a menu the owner picks from
  10-15 candidates shown as stills on a rating page; sum up the owner's taste from the ratings before
  building (method: zahT3/china general-workflow.md, step 2) (sources: reports/, brand.md audit, gaps in docs/devices.json, the declassify reveal
  (a black bar wipes OFF the hidden figure; code in docs/menu_sources/declassify_reveal.md) and the video-shotcraft shot cards; a stronger ease-out, cubic-bezier(.23,1,.32,1) in place of lib.js's cubic, shown as a motion clip, from emilkowalski/skills).
- To do (owner, 12.12.26), after the test runs: (1) a speech-recognition check of the voice (catches
  misspoken numbers, gives exact word timings): candidate, local CPU Parakeet TDT 0.6B int8 via sherpa-onnx (as in
  `engine/voice_align.py`, copied from the retired social-media-video-agent; model from github.com releases, no GPU, no Modal change); (2) an A/B of the music dipping under the voice, for the owner's ears (starting recipe, Moh4696/cinematic-skill
  references/sound.md: sidechain duck ratio 3, a ~4 dB dip at 2.4 kHz in the music, the music stem near −30 LUFS under
  a −15 mix, "felt, not followed");
  (3) decide the `review-frames` branch for apps that can't download GitHub artifacts (13.12.26: `engine/review_page.py` now makes a phone review page; may settle it); (4) done 13.12.26: brand.md is one current version (owner-approved); (5) rotate EXHIBIT_KEY when needed (docs/portability.md has the steps).
- Evaluated, not adopted (13.12.26): automatic aesthetic scorers. DOVER (video aesthetic score, CPU, 26 s a reel) rose
  with ep004's versions (Spearman 0.77) and ranked the repo's text-slide render below ours, but missed ep005's
  refinements (-0.11) and ranked the reference reel ep002 v5 last of its versions: coarse only. pyiqa/LAION weights sit
  on Hugging Face (blocked here). Where the look lacks is measured by the critic's score card and the owner's eye.
- Cleanup session done 13.12.26: the runbook is SKILL.md (steps, 207 lines) + reference.md beside it (look-up detail);
  three sentences became plan_check warnings; ep004p/s/t moved to episodes/_archive/. Taste pass: the owner's
  corrections across all sessions were checked against brand.md and the runbook; all but four were already written.
  Test runs from here count toward the stop rule (2 clean runs on this runbook).
- Decided 14.12.26 (owner): build a wow-first opening as a variant (rules.yaml O3): 0-4 s Blender + Wan shot of the
  evidence under line 1, then the bust/match ritual, then the reel; A/B vs today's ritual-first via Trial Reels. Blender
  moves (orbit, slow time, dive, pull-back) are also variation-menu candidates. Plates start from our own gouache stills;
  no AI text in plates (type is composited by the engine). Render cost: per-episode shots run on Modal GPUs.
- Script strategy (owner 14.12.26) is in the runbook (SKILL.md step 2, rules W9-W13, F4) with plan_check's
  spoken-number and figures checks and the audit's 19 px figure flag. Gripping rules W14-W16 (betrayal, one open question, a fix that empowers)
  and W4's register (never alarmist, never a coach; critic-checked) added the same day. Test run 2 is the first run on both.
- RUNBOOK FROZEN 14.12.26 (at commit `3428ac2`): the stop rule is met. ep016 v1 = clean run 1, ep017 v1 = clean run 2
  (owner: "I like the video"). ep017 taught F5 number truth (every number is stated by a source, or calculated from sourced
  inputs and assumptions; the smaller honest number wins) and needs its $1,550-a-year fix before posting. From here, runbook changes come only from production
  episodes' gaps, logged in the ledger first. Next: the variation menu (10-15 candidates as stills, the owner rates).
  ep017's 12 gaps were folded in the same day (reference.md R3, R7, R7b, R8; the layout audit now measures typed
  figures and flags a prop painted over text); ep006_w4_test and ep007_bnpl_test moved to episodes/_archive/;
  ep002 and ep004 are marked `legacy` so plan_check is clean on every live episode.
- Later, topic choice by demand (mvanhorn/last30days-skill): rank the next topics by what people asked in the last
  30 days (r/personalfinance upvotes, YouTube and TikTok questions); needs reddit.com reachable (not in this cloud's list).
- Later, in daily production (not before the test runs end): a post-release loop per reel (snapshots at 24 h, 72 h, 7 d;
  sends per 1,000 plays; one observation → one change tested in the next episode). Method: EH-bitcoin/true-story-video
  references/audience.md. Also from the retired social-media-video-agent: Trial Reel hook variants (two openings,
  same body; each changes both the frame-0 picture and the spoken hook), posted as Trial Reels to pick the winner.
