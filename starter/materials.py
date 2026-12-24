"""Handmade materials, baked once to PNG and animated in the page. Every function returns a float RGBA array (0..1);
save(a, 'assets/x.png') writes it. Same seed, same picture.

    cloth('E4D7BA')                       woven cloth, whole frame          satin('A62A2B')   smooth folds, a lining
    torn(700, 400, 'F3F1E8', seed=1)      a torn sheet of paper             flat('F3F1E8')    paper ground, whole frame
    plates('prop.png', 600, ['1E2F5C', 'D8432F'])   an image printed in inks: the first takes the darks, the second the reds
    halftone(mask, 'D8432F')              one ink through dots, for a shape or a word (see word_mask)
    sew(word_mask('HELLO', font, 200), 'CF3128')    a shape or word in satin stitch
    sew_image('prop.png', 500)            a picture in thread
    steps(sew_order, ...)                 see sew(..., frames=12): the same patch, more sewn in each frame
"""
import math
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, f32 = 1080, 1920, np.float32
hx = lambda s: np.array([int(s[i:i+2], 16) for i in (0, 2, 4)], f32) / 255
blur = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)


def save(a, path):
    Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(path)


def load(path, w=None):
    """a cut-out picture, cropped to what is visible, w pixels wide"""
    i = Image.open(path).convert('RGBA')
    i = i.crop(i.getchannel('A').point(lambda p: 255 * (p > 20)).getbbox())
    if w: i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
    return np.asarray(i, f32) / 255


def _noise(h, w, s, r):
    return cv2.resize(r.random((h // s + 2, w // s + 2)).astype(f32), (w, h), interpolation=cv2.INTER_CUBIC)


# ---------------------------------------------------------------- grounds
def _opaque(rgb): return np.dstack([rgb, np.ones(rgb.shape[:2], f32)])


def flat(col, w=W, h=H, seed=0):
    r = np.random.default_rng(seed)
    return _opaque(hx(col) * (.97 + .03 * _noise(h, w, 60, r) + .03 * (_noise(h, w, 3, r) - .5))[..., None])


def cloth(col, amp=.45, w=W, h=H, seed=5):
    """amp is how strong the weave is: above ~.6 a pale cloth fails the Instagram re-encode"""
    r = np.random.default_rng(seed); n = r.normal(0, 1, (h, w)).astype(f32); yy, xx = np.mgrid[0:h, 0:w].astype(f32)
    warp, weft = cv2.GaussianBlur(n, (1, 61), 14), cv2.GaussianBlur(n[::-1], (61, 1), 14)
    k = 1 + amp * (.030 * np.sin(xx * 2 * np.pi / 5) * np.sin(yy * 2 * np.pi / 5) + .035 * warp / warp.std() + .035 * weft / weft.std())
    return _opaque(hx(col) * (k + .10 * (blur(_noise(h, w, 240, r), 60) - .5))[..., None])


def satin(col, w=W, h=H):
    yy, xx = np.mgrid[0:h, 0:w].astype(f32)
    f = np.sin(xx / 74 + 1.5 * np.sin(yy / 520) + .6) * .5 + np.sin(xx / 31 + yy / 600) * .18
    return _opaque(hx(col) * (.89 + .20 * f)[..., None] + (.10 * np.clip(f, 0, 1) ** 3)[..., None])


# ---------------------------------------------------------------- paper
def torn(w, h, col='F3F1E8', edge='FFFDF6', seed=0, rough=1.):
    """a torn sheet w x h with a 24 px margin; the pale rim is the paper's core showing"""
    M = 24; r = np.random.default_rng(seed); hh, ww = h + 2 * M, w + 2 * M; Q = []
    c = [(M, M), (M + w, M), (M + w, M + h), (M, M + h)]; c = [(a + r.uniform(-6, 6) * rough, b + r.uniform(-6, 6) * rough) for a, b in c]
    for (a, b), (c2, d) in zip(c, c[1:] + c[:1]):
        L = math.hypot(c2 - a, d - b); n = max(4, int(L / 9)); wob = np.cumsum(r.normal(0, 1.2 * rough, n))
        wob = np.clip(wob - np.linspace(0, wob[-1], n), -9, 9) + r.normal(0, 1, n)
        for q, v in zip(np.linspace(0, 1, n, endpoint=False), wob): Q.append((a + (c2 - a) * q + (d - b) / L * v, b + (d - b) * q - (c2 - a) / L * v))
    m = Image.new('L', (ww * 2, hh * 2)); ImageDraw.Draw(m).polygon([(a * 2, b * 2) for a, b in Q], fill=255)
    m = np.asarray(m.resize((ww, hh), Image.LANCZOS), f32) / 255; n1, n7 = _noise(hh, ww, 3, r), _noise(hh, ww, 7, r)
    inn = ((blur(m, 4 if min(w, h) > 150 else 2.6) + (n7 - .5) * .28) > .80)[..., None]
    return np.dstack([np.where(inn, hx(col), hx(edge)) * (.955 + .05 * n1)[..., None], m])


# ---------------------------------------------------------------- print: each ink is its own plate
def _screen(tone, ang, pitch):
    h, w = tone.shape; a = math.radians(ang); k = 2 * np.pi / pitch; y, x = np.mgrid[0:h, 0:w].astype(f32)
    d = .5 + .25 * (np.cos((x * math.cos(a) + y * math.sin(a)) * k) + np.cos((-x * math.sin(a) + y * math.cos(a)) * k))
    return np.clip((tone - d) * pitch * .55 + .5, 0, 1)


def halftone(mask, col, tone=.9, stock='F8F5EE', ang=45, pitch=9):
    """one ink on pale stock, cut to the mask. tone 0..1 or an array. pitch under 8 turns to mush on Instagram"""
    c = _screen(np.broadcast_to(np.asarray(tone, f32), mask.shape), ang, pitch)[..., None]
    return np.dstack([hx(stock) * (1 - c * (1 - hx(col))), mask])


def plates(path, w, inks=('1E2F5C', 'D8432F'), stock='F8F5EE', pitch=9, halo=9):
    """a picture reprinted: ink 0 carries the darks, ink 1 the warm areas, on pale stock, with a scissored white rim.
    The dark plate is held back where the warm one prints, or bright objects go muddy."""
    a = cv2.copyMakeBorder(load(path, w), 24, 24, 24, 24, cv2.BORDER_CONSTANT); c = a[..., :3]; g = c @ np.array([.3, .59, .11], f32)
    warm = np.clip((c[..., 0] - c[..., 2]) * 2.6, 0, 1); dark = np.clip((.70 - g) * 1.75, 0, 1) * (1 - .35 * warm); o = np.ones_like(c) * hx(stock)
    for tone, col, ang in ((np.roll(warm, (3, 3), (0, 1)), inks[1], 45), (dark, inks[0], 75)): o = o * (1 - _screen(tone, ang, pitch)[..., None] * (1 - hx(col)))
    big = (a[..., 3] > .43).astype(f32); b = blur(big, .7)[..., None]; rim = blur((blur(big, halo * .66) > .11).astype(f32), .8)
    return np.dstack([o * b + hx('FFFDF6') * (1 - b), rim])


# ---------------------------------------------------------------- thread
def word_mask(s, font, size, pad=14, bold=2):
    """font: a .ttf, .otf or .woff path. Heavy letters sew well; hairlines vanish"""
    f = ImageFont.truetype(font, size); x0, y0, x1, y1 = f.getbbox(s, stroke_width=bold)
    m = Image.new('L', (x1 - x0 + 2 * pad, y1 - y0 + 2 * pad)); ImageDraw.Draw(m).text((pad - x0, pad - y0), s, font=f, fill=255, stroke_width=bold)
    return np.asarray(m, f32) / 255


def _rows(mask, ang, gap, lmax, r, jit=.5):
    """satin rows: every run of the mask along `ang` becomes stitches ending exactly on its edge"""
    h, w = mask.shape; d = int(math.hypot(h, w)) + 4; A = cv2.getRotationMatrix2D((w / 2, h / 2), ang, 1); A[:, 2] += (d / 2 - w / 2, d / 2 - h / 2)
    I = cv2.invertAffineTransform(A); R = cv2.warpAffine((mask * 255).astype(np.uint8), A, (d, d)) > 127; out = []
    for j, y in enumerate(np.arange(gap / 2, d - 1, gap)):
        q = np.flatnonzero(np.diff(np.r_[0, R[int(y)].astype(np.int8), 0]))
        for a, b in zip(q[::2], q[1::2]):
            if b - a < 2: continue
            n = max(1, math.ceil((b - a) / lmax)); L = (b - a) / n; cuts = [a] + [a + L * (k + (j % 3) / 3 - .33) for k in range(1, n)] + [b]
            for u, v in zip(cuts, cuts[1:]):
                e = r.normal(0, jit, 3); p = I @ np.array([[u + e[0], v + e[1]], [y + e[2]] * 2, [1, 1]]); out.append((p[0, 0], p[1, 0], p[0, 1], p[1, 1]))
    return out


def _draw(S, w, h, tk, seed):
    c, a = np.zeros((h, w, 3), f32), np.zeros((h, w), f32); r = np.random.default_rng(seed)
    for q, col in S:
        dx, dy = q[2] - q[0], q[3] - q[1]; l = math.hypot(dx, dy) + 1e-6; nx, ny = -dy / l, dx / l
        if ny > 0: nx, ny = -nx, -ny                                  # lit from above
        col = col * r.uniform(.90, 1.08); tone = lambda k, o=0.: tuple(float(min(1, v * k + o)) for v in col)
        ln = lambda d, t0=0., t1=1.: [tuple(int(v * 8) for v in (q[0] + dx * t + nx * d, q[1] + dy * t + ny * d)) for t in (t0, t1)]
        cv2.line(c, *ln(-.9), tone(.45), tk + 1, cv2.LINE_AA, 3); cv2.line(c, *ln(0), tone(.86), max(1, tk - 1), cv2.LINE_AA, 3)
        cv2.line(c, *ln(tk * .22, .12, .88), tone(1.06, .10), 1, cv2.LINE_AA, 3); cv2.line(a, *ln(0), 1., tk + 1, cv2.LINE_AA, 3)
    a = np.clip(a, 0, 1); return np.dstack([c / np.maximum(a, .35)[..., None], a])


def sew(mask, col, ang=16, tk=4, frames=0, seed=3):
    """satin stitch. frames=12 returns 12 pictures with more sewn in each (play with K.seq): stitches appear, no needle needed"""
    h, w = mask.shape; r = np.random.default_rng(seed); S = [(q, hx(col)) for q in _rows(mask, ang, tk * .8, max(34, h * .16), r)]
    if not frames: return _draw(S, w, h, tk, seed)
    S.sort(key=lambda s: s[0][0]); return [_draw(S[:round(len(S) * (k + 1) / frames)], w, h, tk, seed) for k in range(frames)]


def sew_image(path, w, colours=5, tk=4, seed=3):
    """a picture in thread: its tones become `colours` flat areas, each sewn in its own direction. Simple shapes only"""
    a = cv2.copyMakeBorder(load(path, w), 12, 12, 12, 12, cv2.BORDER_CONSTANT); al = a[..., 3] > .45
    sm = cv2.medianBlur((a[..., :3] * 255).astype(np.uint8), 7); g = sm.astype(f32) @ np.array([.3, .59, .11], f32)
    q = np.digitize(g, np.quantile(g[al], np.linspace(0, 1, colours + 1)[1:-1])).astype(np.uint8); q = cv2.medianBlur(q, 9); r = np.random.default_rng(seed); S = []
    for k in range(colours):
        m = (q == k) & al
        if m.sum() > 60: S += [(s, np.clip(np.median(sm[m], 0) / 255 * 1.05, 0, 1).astype(f32)) for s in _rows(m.astype(f32), (70, 62, -28, 34, 8)[k % 5], tk * .8, 22, r, .6)]
    return _draw(S, *a.shape[1::-1], tk, seed)
