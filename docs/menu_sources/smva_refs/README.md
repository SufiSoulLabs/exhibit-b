# Reference docs from the retired social-media-video-agent (copied 13.12.26)

Kept for the variation menu and script craft; not rules. brand.md and the runbook win on any conflict (these assume a different, stage-less look).
- shot_cards.md: 18 shot recipes. script_craft_bible.md: hook families, But/Therefore spine. motion_craft_bible.md, growth_playbook.md.

## Squint test (from gauntlet_critic.py)

Shrink a frame to 90x160 greyscale; the hero should still read as the strongest tonal mass (figure-ground spread p95-p05).

```python
    return bg


def _check_frame_pixel_integrity(img_p: Path) -> dict:
    """Independent pixel check on extracted frame: non-blank std, right-rail deadzone clarity, & squint-test hierarchy."""
    try:
        im = Image.open(img_p).convert("RGB")
        arr = np.asarray(im, dtype=np.float32)
        h_im, w_im = arr.shape[:2]
        full_std = round(float(arr.std()), 2)
        right_std = round(float(arr[int(h_im * 0.14):int(h_im * 0.72), int(w_im * 0.87):int(w_im * 0.99)].std()), 2)
        # Squint test (90x160 mobile-thumb grayscale): figure-ground tonal spread (p95 - p05)
        squint = np.asarray(im.convert("L").resize((90, 160), Image.Resampling.BILINEAR), dtype=np.float32)
        stage_sq = squint[16:124, 5:82]
        squint_spread = round(float(np.percentile(stage_sq, 95) - np.percentile(stage_sq, 5)), 1)
        return {
            "full_std": full_std,
            "right_rail_std": right_std,
            "squint_contrast_spread": squint_spread,
        }
    except Exception:
        return {"full_std": 0.0, "right_rail_std": 0.0, "squint_contrast_spread": 0.0}


def build_visual_audit_sheet(out_dir: Path, qa: dict) -> tuple[Path | None, dict]:
    """Build 4-panel (2x2) visual_audit_sheet.png of Frame 0, Twist/Climax, 4:5 Profile Cover & Slide-2 Resurface."""
```
