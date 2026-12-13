#!/usr/bin/env python3
"""Write the series grade as two 33^3 .cube LUTs (assets/lut/day.cube, noir.cube). Applied by render.js with lut3d,
so every episode is graded identically by construction. Re-run after changing a number; commit the .cube files.

day:  the old eq (contrast 1.06, gamma .97, saturation 1.06: owner 12.13.26, more colour) + ink lifted to ~3% + a highlight shoulder (paper never
      clips) + warm highlights / cool shadows, all small.
noir: same base, shadows pushed toward navy, warm gold mids.
"""
from pathlib import Path
import numpy as np

N = 33


def base(rgb):
    x = np.clip((rgb - .5) * 1.06 + .5, 0, 1) ** (1 / .97)
    l = (x * [.2126, .7152, .0722]).sum(-1, keepdims=True)
    return l + (x - l) * 1.06, l


def shoulder(x, k=.86, top=.975):           # soft roll-off above k: 1.0 -> top, slope 1 at k
    y = x.copy(); hi = x > k
    u = (x[hi] - k) / (1 - k)                  # 0..1
    y[hi] = k + (top - k) * (1 - np.exp(-u * (1 - k) / (top - k))) / (1 - np.exp(-(1 - k) / (top - k)))
    return y


def grade(rgb, noir):
    x, l = base(rgb)
    x = .03 + .97 * x if not noir else .02 + .98 * x
    if noir:
        s = (1 - l) ** 2
        x = x + s * np.array([-.012, -.004, .022]) + 4 * l * (1 - l) * np.array([.016, .008, -.006])
    else:
        x = x + l ** 2 * np.array([.012, .004, -.010]) + (1 - l) ** 2 * np.array([-.004, 0, .010])
    return shoulder(np.clip(x, 0, 1))


def write(name, noir):
    g = np.linspace(0, 1, N)
    b, gg, r = np.meshgrid(g, g, g, indexing="ij")        # .cube order: red fastest
    rgb = np.stack([r, gg, b], -1).reshape(-1, 3)
    out = grade(rgb, noir)
    p = Path(__file__).resolve().parent.parent / "assets/lut" / f"{name}.cube"
    p.write_text(f'TITLE "exhibit-b {name}"\nLUT_3D_SIZE {N}\n' + "\n".join(f"{a:.6f} {b_:.6f} {c:.6f}" for a, b_, c in out) + "\n")
    print(p)


if __name__ == "__main__":
    write("day", False)
    write("noir", True)
