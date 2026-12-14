#!/usr/bin/env python3
# Copied 13.12.26 from SufiSoulLabs/social-media-video-agent scripts/voice_align.py (owner's repo, retired).
# Issue #5 (speech-recognition check): local CPU Parakeet word alignment. Not wired into the pipeline yet.
"""Local $0/mo Neural TTS (Kokoro-82M ONNX) & Forced Word Alignment (Parakeet TDT int8).

Runs in-process when kokoro_onnx/sherpa_onnx are importable in the current interpreter,
or delegates automatically to <repo>/.venv-voice/bin/python created by:
    bash scripts/setup_hyperstudio.sh

Can also be invoked standalone:
    python3 scripts/voice_align.py tts --text "Hello world" --voice am_michael --out vo.wav
    python3 scripts/voice_align.py align --wav vo.wav --script "Hello world"
"""

from __future__ import annotations

import argparse
import difflib
import glob
import importlib.util
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent
VENDOR_MODELS = REPO_ROOT / ".studio_vendor" / "models"
VOICE_VENV_PY = REPO_ROOT / ".venv-voice" / "bin" / "python"
ASR_SR = 16000

KOKORO_VOICE_ALIASES = {
    "documentary_male": "am_michael",
    "authority_male": "am_fenrir",
    "narrator_british": "bm_george",
    "warm_male": "am_adam",
    "documentary_female": "af_heart",
    "analytical_female": "bf_emma",
    "warm_female": "af_bella",
    "studio_male": "am_michael",
    "studio_female": "af_heart",
}
DEFAULT_KOKORO_VOICE = "am_michael"
_KOKORO_ID_RE = re.compile(r"^[abefhijpz][mf]_[a-z0-9_]+$")


def resolve_kokoro_voice(voice_spec: str | None) -> str:
    """Resolve a persona alias or explicit Kokoro voice ID (default: am_michael)."""
    raw = str(voice_spec or "").strip()
    if not raw:
        return DEFAULT_KOKORO_VOICE
    if raw.lower() in KOKORO_VOICE_ALIASES:
        return KOKORO_VOICE_ALIASES[raw.lower()]
    if _KOKORO_ID_RE.match(raw):
        return raw
    # Map known Azure voice hints gracefully to matching Kokoro voice timbre
    low = raw.lower()
    if "sonia" in low or "emma" in low or "en-gb" in low:
        return "bf_emma" if ("sonia" in low or "libby" in low or "emma" in low) else "bm_george"
    if "ava" in low or "jenny" in low or "aria" in low:
        return "af_heart"
    return DEFAULT_KOKORO_VOICE


def _find_voice_python(module_name: str) -> str | None:
    """Return python executable that has module_name installed (current interpreter or .venv-voice)."""
    if importlib.util.find_spec(module_name) is not None:
        return sys.executable
    if VOICE_VENV_PY.exists() and os.access(VOICE_VENV_PY, os.X_OK):
        p = subprocess.run(
            [str(VOICE_VENV_PY), "-c", f"import importlib.util, sys; sys.exit(0 if importlib.util.find_spec({module_name!r}) else 1)"],
            capture_output=True, timeout=15,
        )
        if p.returncode == 0:
            return str(VOICE_VENV_PY)
    return None


def _kokoro_model_paths() -> tuple[Path, Path]:
    return VENDOR_MODELS / "kokoro-v1.0.onnx", VENDOR_MODELS / "voices-v1.0.bin"


def _parakeet_model_dir() -> Path | None:
    hits = sorted(glob.glob(str(VENDOR_MODELS / "sherpa-onnx-nemo-parakeet*")))
    for h in hits:
        p = Path(h)
        if (p / "tokens.txt").exists():
            return p
    return None


def is_kokoro_available() -> tuple[bool, str]:
    py = _find_voice_python("kokoro_onnx")
    model_p, voices_p = _kokoro_model_paths()
    if not py:
        return False, "kokoro-onnx not installed (run: bash scripts/setup_hyperstudio.sh)"
    if not (model_p.exists() and voices_p.exists()):
        return False, f"Kokoro model files missing in {VENDOR_MODELS}"
    return True, f"{py} ({model_p.name})"


def is_parakeet_available() -> tuple[bool, str]:
    py = _find_voice_python("sherpa_onnx")
    mdir = _parakeet_model_dir()
    if not py:
        return False, "sherpa-onnx not installed (run: bash scripts/setup_hyperstudio.sh)"
    if mdir is None:
        return False, f"Parakeet ONNX model missing in {VENDOR_MODELS}"
    return True, f"{py} ({mdir.name})"


def follow_script(heard: list[tuple[str, float]], script: str) -> list[tuple[str, float]]:
    """Respell ASR-heard words to match script exactly while preserving acoustic start timestamps."""
    norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())  # noqa: E731
    sw = script.split()
    if not sw:
        return []
    if not heard:
        return [(w, round(i * 0.28, 3)) for i, w in enumerate(sw)]

    sm = difflib.SequenceMatcher(a=[norm(w) for w in sw], b=[norm(w[0]) for w in heard], autojunk=False)
    starts: list[float | None] = [None] * len(sw)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            starts[blk.a + k] = float(heard[blk.b + k][1])

    for i in range(len(sw)):
        if starts[i] is None:
            lo = next((j for j in range(i - 1, -1, -1) if starts[j] is not None), None)
            hi = next((j for j in range(i + 1, len(sw)) if starts[j] is not None), None)
            if lo is not None and hi is not None:
                starts[i] = starts[lo] + (starts[hi] - starts[lo]) * (i - lo) / (hi - lo)
            elif lo is not None:
                starts[i] = starts[lo] + 0.25 * (i - lo)
            elif hi is not None:
                starts[i] = max(0.0, starts[hi] - 0.25 * (hi - i))
            else:
                starts[i] = i * 0.25
    return [(w, round(max(0.0, float(t)), 3)) for w, t in zip(sw, starts)]


def _inproc_kokoro_tts(text: str, voice: str, speed: float, out_wav: Path) -> Path:
    import soundfile as sf
    from kokoro_onnx import Kokoro

    model_p, voices_p = _kokoro_model_paths()
    kokoro = Kokoro(str(model_p), str(voices_p))
    lang = "en-gb" if voice.startswith("b") else "en-us"
    samples, sr = kokoro.create(text, voice=voice, speed=max(0.65, min(1.45, float(speed))), lang=lang)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_wav), samples, sr, subtype="PCM_16")
    return out_wav


def _inproc_parakeet_align(wav_path: Path, script_text: str | None = None) -> list[dict]:
    import sherpa_onnx

    mdir = _parakeet_model_dir()
    if mdir is None:
        raise FileNotFoundError(f"Parakeet model not found under {VENDOR_MODELS}")

    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(wav_path), "-f", "f32le", "-ac", "1", "-ar", str(ASR_SR), "-"],
        capture_output=True, check=True, timeout=60,
    ).stdout
    audio = np.frombuffer(raw, dtype=np.float32)
    dur = len(audio) / float(ASR_SR)

    rec = sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=str(mdir / "encoder.int8.onnx"),
        decoder=str(mdir / "decoder.int8.onnx"),
        joiner=str(mdir / "joiner.int8.onnx"),
        tokens=str(mdir / "tokens.txt"),
        model_type="nemo_transducer",
    )
    stream = rec.create_stream()
    stream.accept_waveform(ASR_SR, audio)
    rec.decode_stream(stream)
    res = stream.result

    heard: list[tuple[str, float]] = []
    for tok, ts in zip(res.tokens, res.timestamps):
        if tok.startswith((" ", "\u2581")) or not heard:
            cleaned = tok.strip(" \u2581")
            if cleaned:
                heard.append((cleaned, float(ts)))
        else:
            prev_w, prev_t = heard[-1]
            heard[-1] = (prev_w + tok, prev_t)
    heard = [(w, t) for w, t in heard if w]

    aligned = follow_script(heard, script_text) if script_text else heard
    out: list[dict] = []
    for i, (w, s) in enumerate(aligned):
        nxt = aligned[i + 1][1] if i + 1 < len(aligned) else dur
        e = min(dur, max(s + 0.04, min(nxt, s + 1.25)))
        out.append({"word": w, "start": round(s, 3), "end": round(e, 3)})
    return out


def synthesize_kokoro_wav(text: str, voice: str | None, speed: float, out_wav: Path) -> Path:
    """Synthesize speech locally using Kokoro-82M ONNX (auto-delegates to .venv-voice if needed)."""
    v_id = resolve_kokoro_voice(voice)
    if importlib.util.find_spec("kokoro_onnx") is not None:
        return _inproc_kokoro_tts(text, v_id, speed, out_wav)
    py = _find_voice_python("kokoro_onnx")
    if not py:
        raise RuntimeError("kokoro-onnx unavailable; run: bash scripts/setup_hyperstudio.sh")
    subprocess.run(
        [py, str(Path(__file__).resolve()), "tts", "--text", text, "--voice", v_id, "--speed", f"{speed:.3f}", "--out", str(out_wav)],
        check=True, capture_output=True, text=True, timeout=120,
    )
    return out_wav


def align_words_parakeet(wav_path: Path, script_text: str | None = None) -> list[dict]:
    """Extract millisecond word timings using local Parakeet TDT int8 (auto-delegates to .venv-voice)."""
    if importlib.util.find_spec("sherpa_onnx") is not None:
        return _inproc_parakeet_align(wav_path, script_text)
    py = _find_voice_python("sherpa_onnx")
    if not py:
        raise RuntimeError("sherpa-onnx unavailable; run: bash scripts/setup_hyperstudio.sh")
    cmd = [py, str(Path(__file__).resolve()), "align", "--wav", str(wav_path)]
    if script_text:
        cmd.extend(["--script", script_text])
    res = subprocess.run(cmd, check=True, capture_output=True, text=True, timeout=120)
    return json.loads(res.stdout)


def _inproc_batch(jobs: list[dict], align: bool = True) -> list[dict]:
    """Synthesize and optionally align multiple segments while loading Kokoro & Parakeet ONNX models ONCE."""
    import soundfile as sf
    from kokoro_onnx import Kokoro

    model_p, voices_p = _kokoro_model_paths()
    kokoro = Kokoro(str(model_p), str(voices_p))
    rec = None
    if align:
        mdir = _parakeet_model_dir()
        if mdir is not None:
            import sherpa_onnx
            rec = sherpa_onnx.OfflineRecognizer.from_transducer(
                encoder=str(mdir / "encoder.int8.onnx"),
                decoder=str(mdir / "decoder.int8.onnx"),
                joiner=str(mdir / "joiner.int8.onnx"),
                tokens=str(mdir / "tokens.txt"),
                model_type="nemo_transducer",
            )

    results: list[dict] = []
    for job in jobs:
        v_id = resolve_kokoro_voice(job.get("voice"))
        lang = "en-gb" if v_id.startswith("b") else "en-us"
        spd = max(0.65, min(1.45, float(job.get("speed", 1.0))))
        text = str(job["text"])
        out_wav = Path(job["out_wav"])
        out_wav.parent.mkdir(parents=True, exist_ok=True)
        samples, sr = kokoro.create(text, voice=v_id, speed=spd, lang=lang)
        sf.write(str(out_wav), samples, sr, subtype="PCM_16")

        words: list[dict] | None = None
        if rec is not None:
            raw = subprocess.run(
                ["ffmpeg", "-v", "error", "-i", str(out_wav), "-f", "f32le", "-ac", "1", "-ar", str(ASR_SR), "-"],
                capture_output=True, check=True, timeout=60,
            ).stdout
            audio = np.frombuffer(raw, dtype=np.float32)
            dur = len(audio) / float(ASR_SR)
            stream = rec.create_stream()
            stream.accept_waveform(ASR_SR, audio)
            rec.decode_stream(stream)
            res = stream.result
            heard: list[tuple[str, float]] = []
            for tok, ts in zip(res.tokens, res.timestamps):
                if tok.startswith((" ", "\u2581")) or not heard:
                    cleaned = tok.strip(" \u2581")
                    if cleaned:
                        heard.append((cleaned, float(ts)))
                else:
                    prev_w, prev_t = heard[-1]
                    heard[-1] = (prev_w + tok, prev_t)
            heard = [(w, t) for w, t in heard if w]
            aligned = follow_script(heard, text)
            words = []
            for i, (w, s) in enumerate(aligned):
                nxt = aligned[i + 1][1] if i + 1 < len(aligned) else dur
                e = min(dur, max(s + 0.04, min(nxt, s + 1.25)))
                words.append({"word": w, "start": round(s, 3), "end": round(e, 3)})
        results.append({"id": job.get("id"), "out_wav": str(out_wav), "words": words})
    return results


def synthesize_and_align_kokoro_batch(jobs: list[dict], align: bool = True) -> list[dict]:
    """Run batch Kokoro TTS + Parakeet alignment in a single Python process (avoids N cold ONNX reloads)."""
    if not jobs:
        return []
    if importlib.util.find_spec("kokoro_onnx") is not None:
        return _inproc_batch(jobs, align=align)
    py = _find_voice_python("kokoro_onnx")
    if not py:
        raise RuntimeError("kokoro-onnx unavailable; run: bash scripts/setup_hyperstudio.sh")
    cmd = [py, str(Path(__file__).resolve()), "batch"]
    if not align:
        cmd.append("--no-align")
    res = subprocess.run(cmd, input=json.dumps(jobs), check=True, capture_output=True, text=True, timeout=300)
    return json.loads(res.stdout)


def main() -> int:
    ap = argparse.ArgumentParser(description="Local Kokoro-82M TTS + Parakeet forced word alignment.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p_tts = sub.add_parser("tts")
    p_tts.add_argument("--text", required=True)
    p_tts.add_argument("--voice", default=DEFAULT_KOKORO_VOICE)
    p_tts.add_argument("--speed", type=float, default=1.0)
    p_tts.add_argument("--out", type=Path, required=True)

    p_al = sub.add_parser("align")
    p_al.add_argument("--wav", type=Path, required=True)
    p_al.add_argument("--script", default=None)

    p_bat = sub.add_parser("batch")
    p_bat.add_argument("--no-align", action="store_true")

    sub.add_parser("check")
    args = ap.parse_args()

    if args.cmd == "check":
        k_ok, k_msg = is_kokoro_available()
        p_ok, p_msg = is_parakeet_available()
        print(json.dumps({"kokoro": {"ok": k_ok, "detail": k_msg}, "parakeet": {"ok": p_ok, "detail": p_msg}}, indent=2))
        return 0 if (k_ok and p_ok) else 1
    if args.cmd == "tts":
        _inproc_kokoro_tts(args.text, resolve_kokoro_voice(args.voice), args.speed, args.out)
        print(str(args.out))
        return 0
    if args.cmd == "align":
        ws = _inproc_parakeet_align(args.wav, args.script)
        print(json.dumps(ws))
        return 0
    if args.cmd == "batch":
        jobs = json.loads(sys.stdin.read())
        print(json.dumps(_inproc_batch(jobs, align=not args.no_align)))
        return 0
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
