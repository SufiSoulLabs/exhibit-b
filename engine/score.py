#!/usr/bin/env python3
"""Exhibit B score: an original felt-piano + contrabass score per episode, composed to the episode's timeline.

Ported from the owner's earlier studio (SufiSoulLabs/editorial-dossier-studio, scripts/score_engine.py: the engine that
scored the ep002 reference reel). Instruments: VSCO 2 CE upright piano + contrabass pizzicato (CC0), a procedural dark-
room IR (CC0). No noise bed, so nothing reads as static.

  python3 engine/score.py episodes/epNNN     -> episodes/epNNN/build/score.wav
Timing comes from build/timeline.json + episode.json: the hard silence is the vacuum before the slash into noir (the
twist), Act 2 (the clockwork pulse) starts with act 1, the coda (bass drops out) starts on the coda line.
"""
from __future__ import annotations
import json, math, sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve, resample_poly
sys.path.insert(0, str(Path(__file__).resolve().parent))
from scoring.voice_dsp import apply_felt_voicing, apply_vocal_pocket_eq, get_score_arc_profile, pitch_shift_resample, synthesize_act2_pulse

ROOT = Path(__file__).resolve().parent.parent
SR = 48000

PIANO_SAMPLES = {
    45: "upright_piano_dyn1_012.wav",  # A2
    53: "upright_piano_dyn1_016.wav",  # F3
    57: "upright_piano_dyn1_018.wav",  # A3
    61: "upright_piano_dyn1_020.wav",  # C#4
    65: "upright_piano_dyn1_022.wav",  # F4
    69: "upright_piano_dyn1_024.wav",  # A4
}
BASS_SAMPLES = {
    33: "contrabass_pizz_A1.wav",  # A1
    36: "contrabass_pizz_C1.wav",  # C2
    38: "contrabass_pizz_D1.wav",  # D2
}


def _load_48k_stereo(path: Path) -> np.ndarray:
    data, sr = sf.read(path, dtype="float32")
    if data.ndim == 1:
        data = np.stack([data, data], axis=1)
    if sr != SR:
        g = math.gcd(sr, SR)
        data = resample_poly(data, SR // g, sr // g, axis=0).astype(np.float32)
    return data


def _place(buf: np.ndarray, clip: np.ndarray, start_s: float, gain: float = 1.0, max_dur_s: float | None = None) -> None:
    idx = int(round(start_s * SR))
    if idx < 0 or idx >= len(buf):
        return
    if max_dur_s is not None:
        clip = clip[: int(round(max_dur_s * SR))].copy()
        fade = min(len(clip), int(SR * 0.06))
        clip[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)[:, None]
    end = min(len(buf), idx + len(clip))
    buf[idx:end] += clip[: end - idx] * gain


def synthesize_3act_score(
    total_samples: int,
    silence_window_ms: tuple[float, float] | None,
    bpm: float = 68.0,
    *,
    arc: str = "noir_investigative",
    key: str = "Dm",
    coda_start_s: float | None = None,
    ir: np.ndarray | None = None,
) -> np.ndarray:
    """Render 3-Act CC0 Felt-Voiced Piano + Contrabass Pizzicato bed with real arc variation & coda drop-out."""
    profile = get_score_arc_profile(arc, key)
    shift = int(profile["semitone_shift"])
    inst_dir = ROOT / "assets/instruments"
    piano_bank = {m: _load_48k_stereo(inst_dir / fn) for m, fn in PIANO_SAMPLES.items()}
    bass_bank = {m: _load_48k_stereo(inst_dir / fn) for m, fn in BASS_SAMPLES.items()}
    ir = _load_48k_stereo(inst_dir / "dark_room_ir.wav") if ir is None else ir
    ir = (ir / (np.linalg.norm(ir, axis=0, keepdims=True) + 1e-9)).astype(np.float32)  # unit-L2 IR avoids +25-36 dB reverb wash

    p_cache: dict[int, np.ndarray] = {}
    b_cache: dict[int, np.ndarray] = {}

    def _note(bank: dict[int, np.ndarray], cache: dict[int, np.ndarray], midi: int) -> np.ndarray:
        if midi not in cache:
            target = midi + shift
            nearest = min(bank, key=lambda k: abs(k - target))
            cache[midi] = pitch_shift_resample(bank[nearest], target - nearest)
        return cache[midi]

    piano_note = lambda midi: _note(piano_bank, p_cache, midi)
    bass_note = lambda midi: _note(bass_bank, b_cache, midi)

    dur_s = total_samples / float(SR)
    beat_s = 60.0 / max(48.0, bpm)
    piano_bus = np.zeros((total_samples, 2), dtype=np.float32)
    bass_bus = np.zeros((total_samples, 2), dtype=np.float32)

    twist_s = (silence_window_ms[0] / 1000.0) if silence_window_ms else dur_s * 0.62
    twist_end_s = (silence_window_ms[1] / 1000.0) if silence_window_ms else twist_s + 0.26
    coda_s = coda_start_s if coda_start_s is not None else max(twist_end_s + 1.8, dur_s * 0.78)

    for midi, vel in profile["open_chord"]:
        _place(piano_bus, piano_note(midi), 0.01, gain=vel, max_dur_s=3.4)

    motif, bass_seq, reprise = profile["motif"], profile["bass_seq"], profile["reprise"]
    p_stride, b_stride = int(profile["piano_stride"]), int(profile["bass_stride"])
    coda_chords = profile["coda_chords"]
    t, step, resolved = beat_s * 2.0, 0, False
    while t < dur_s - 0.65:
        if silence_window_ms and (twist_s - 0.15) <= t <= (twist_end_s + 0.02):
            t += beat_s
            continue
        if t < twist_s:
            act2 = t >= dur_s * 0.24
            if step % p_stride == 0:
                _place(piano_bus, piano_note(motif[step % len(motif)]), t, gain=0.18 if act2 else 0.14, max_dur_s=beat_s * 2.4)
            if step % b_stride == 0:
                b_midi = bass_seq[(step // b_stride) % len(bass_seq)]
                _place(bass_bus, bass_note(b_midi), t, gain=0.34 if act2 else 0.26, max_dur_s=beat_s * 1.9)
        elif not resolved and abs(t - (twist_end_s + 0.05)) < beat_s:
            resolved = True
            for midi, vel in profile["resolve_chord"]:
                _place(piano_bus, piano_note(midi), twist_end_s + 0.03, gain=vel, max_dur_s=3.8)
            _place(bass_bus, bass_note(bass_seq[0]), twist_end_s + 0.03, gain=0.40, max_dur_s=2.0)
        elif t >= coda_s:
            # Act-3 Coda Drop-Out: silence contrabass & thin to solo felt-piano chords for intimate sting
            if step % 2 == 0:
                chord = coda_chords[(step // 2) % len(coda_chords)]
                for ci, midi in enumerate(chord):
                    _place(piano_bus, piano_note(midi), t, gain=0.14 - 0.015 * ci, max_dur_s=beat_s * 2.8)
        else:
            if step % p_stride == 0:
                _place(piano_bus, piano_note(reprise[step % len(reprise)]), t, gain=0.15, max_dur_s=beat_s * 2.2)
            if step % b_stride == 0 and (t + beat_s * 1.6) < coda_s:
                b_midi = bass_seq[0] if (step // b_stride) % 2 == 0 else bass_seq[-1]
                _place(bass_bus, bass_note(b_midi), t, gain=0.25, max_dur_s=beat_s * 1.6)
        t += beat_s
        step += 1

    if dur_s > 4.0:
        _place(piano_bus, piano_note(int(profile["pickup_midi"])), max(0.0, dur_s - 0.55), gain=0.14, max_dur_s=0.52)

    coda_idx = int(round(coda_s * SR))
    if 0 < coda_idx < total_samples:
        fade_n = min(coda_idx, int(SR * 0.18))
        bass_bus[coda_idx - fade_n : coda_idx] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)[:, None]
        bass_bus[coda_idx:] = 0.0

    piano_felt = apply_felt_voicing(piano_bus, cutoff_hz=float(profile["felt_cutoff_hz"]), sr=SR) * 6.0  # dyn1 piano makeup vs bass
    wet = np.empty_like(piano_felt)
    for ch in range(2):
        wet[:, ch] = fftconvolve(piano_felt[:, ch], ir[:, ch], mode="full")[:total_samples]
    w_mix = float(profile["reverb_wet"])
    return ((1.0 - w_mix) * piano_felt + w_mix * wet + bass_bus).astype(np.float32)




def main(ep_dir: str) -> None:
    ep = Path(ep_dir); E = json.loads((ep / 'episode.json').read_text()); TL = json.loads((ep / 'build/timeline.json').read_text())
    S = E.get('score', {}); L = TL['lines']; dur = float(TL['duration']); n = int(round(dur * SR))
    # the twist: the vacuum before the slash into noir
    win = None
    for i, (l, el) in enumerate(zip(L, E['lines'])):
        if el.get('vacuum_after') and i + 1 < len(L) and E['lines'][i + 1].get('noir'):
            b = L[i + 1]['start']; win = ((b - el['vacuum_after'] - .08) * 1000, b * 1000); break
    act2 = next((l['start'] for l, el in zip(L, E['lines']) if el.get('act') == 1), dur * .24)
    coda = next((l['start'] for l, el in zip(L, E['lines']) if el.get('coda')), None)
    arc, key, bpm = S.get('arc', 'noir_investigative'), S.get('key', 'Dm'), float(S.get('bpm', 68))
    mus = synthesize_3act_score(n, win, bpm, arc=arc, key=key, coda_start_s=coda)
    prof = get_score_arc_profile(arc, key)
    mus += synthesize_act2_pulse(n, act2, (win[0] / 1000) if win else dur * .62, bpm, SR, float(prof.get('pulse_gain', 1.0)) * float(S.get('pulse', 1.0)))
    vo, vsr = sf.read(ep / 'build/vo.wav', dtype='float32')
    vo = vo.mean(axis=1) if vo.ndim > 1 else vo
    if vsr != SR: g = math.gcd(vsr, SR); vo = resample_poly(vo, SR // g, vsr // g).astype(np.float32)
    vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
    mus = apply_vocal_pocket_eq(mus, vo, SR)          # a -4 dB pocket around the voice's presence band, a gentle duck
    if win:                                            # the twist: hard silence
        a, b = int(win[0] / 1000 * SR), int(win[1] / 1000 * SR); mus[a:b] = 0
    mus = mus / (np.abs(mus).max() + 1e-9) * 10 ** (-3 / 20)
    out = ep / 'build/score.wav'; sf.write(out, mus, SR); print(out, f'twist={win} act2={act2:.2f} coda={coda}')


if __name__ == '__main__':
    main(sys.argv[1])
