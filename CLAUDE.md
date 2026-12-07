# Exhibit B reel factory

Daily faceless US-finance Instagram reels rendered from code. To make an episode, use the
`exhibit-b-reel` skill (`.claude/skills/exhibit-b-reel/SKILL.md`); it is the runbook.

- Ground truth: `docs/reference/ep002_v5_master.mp4`, then `docs/brand.md` (Approved evolutions win), then `episodes/ep001/`.
- The two champions (owner, 12.07.26): the reference reel ep002 v5 (`docs/reference/ep002_v5_master.mp4`) and
  ep005 v13 (`episodes/ep005`, git tag `ep005-v13`; replaced v8 on 12.07.26). They are the bar. Never ship below them; aim for 10.
- Stay inside that universe. Artist-classy, noir, a dab of bohemian, an anti-hero's dry wit. Never an ad.
- Voice and props come from the Modal studio (`engine/modal_app.py`, deployed by GitHub Actions) via `engine/studio.py`.
  Its key is injected by the cloud environment's network proxy: never ask for it, print it, or commit it.
- Do not commit MP4s or `episodes/*/build/` (except `timeline.json`).
- Facts: every number needs a primary source that was actually read. No source, no number.
