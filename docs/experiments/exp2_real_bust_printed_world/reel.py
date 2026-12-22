"""ep019 as a full reel, "he is real, everything he investigates is printed".
   Run from the work folder build.sh makes (it holds txt/ and caps.json).
   python3 reel.py still 5.6,12.6   -> sheet0.png, those seconds
   python3 reel.py go A B out.mp4   -> frames A..B-1 (paper world only: 132..1298)"""
import json, subprocess, sys
from pathlib import Path
from multiprocessing import Pool
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
cv2.setNumThreads(1)
ROOT = str(Path(__file__).resolve().parents[3])+'/'
PROPS = ROOT+'assets/props/'
W, H, FPS, P = 1080, 1920, 30, 9
hx = lambda s: np.array([int(s[i:i+2], 16) for i in (0, 2, 4)], np.float32) / 255
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
CREAM, INK, RED, GREEN, GOLD, NAVY = 'F3F1E8', '161F30', 'D8432F', '2F5947', 'D9A441', '1E2F5C'
rng = np.random.default_rng(19)
def noise(s): return cv2.resize(rng.random((H//s+2, W//s+2)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
N1, N2, N7 = noise(3), noise(60), noise(7)
blur = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
smooth = lambda p: (lambda q: q*q*(3-2*q))(float(np.clip(p, 0, 1)))

def screen(c, ang):
    h, w = c.shape; a = np.deg2rad(ang); k = 2*np.pi/P; X, Y = xx[:h, :w], yy[:h, :w]
    d = .5+.25*(np.cos((X*np.cos(a)+Y*np.sin(a))*k)+np.cos((-X*np.sin(a)+Y*np.cos(a))*k))
    return np.clip((c-d)*P*.55+.5, 0, 1)
def ink(o, c, col, ang): h, w = c.shape; return o*(1-(screen(c, ang)*(.84+.16*N1[:h, :w]))[..., None]*(1-hx(col)))
def png(n): return np.asarray(Image.open(n).convert('RGBA'), np.float32)/255

M = 24   # sprite margin
def torn(w, h, fill=CREAM, tone=1., edge='fffdf6', ang=15, text=None, seed=0, rough=1., fall=0., tint=None):
    """a torn sheet w x h; fill = ink colour printed at `tone` (1 = plain paper when CREAM)"""
    r = np.random.default_rng(seed); w, h = int(w), int(h); hh, ww = h+2*M, w+2*M
    j = lambda: r.uniform(-6, 6)*rough
    c = [(M+j(), M+j()), (M+w+j(), M+j()), (M+w+j(), M+h+j()), (M+j(), M+h+j())]; Q = []
    for (a, b), (c2, d) in zip(c, c[1:]+c[:1]):
        L = np.hypot(c2-a, d-b); n = max(4, int(L/9)); wob = np.cumsum(r.normal(0, 1.2*rough, n)); wob -= np.linspace(0, wob[-1], n); wob = np.clip(wob, -9, 9)
        nx, ny = (d-b)/L, -(c2-a)/L
        for q, v in zip(np.linspace(0, 1, n, endpoint=False), wob+r.normal(0, 1., n)): Q.append((a+(c2-a)*q+nx*v, b+(d-b)*q+ny*v))
    m = Image.new('L', (ww*2, hh*2)); ImageDraw.Draw(m).polygon([(a*2, b*2) for a, b in Q], fill=255)
    m = np.asarray(m.resize((ww, hh), Image.LANCZOS), np.float32)/255
    n1, n7 = N1[:hh, :ww], N7[:hh, :ww]
    pap = np.ones((hh, ww, 3), np.float32)*hx(tint or CREAM)*(.955+.05*n1)[..., None]
    if fill != CREAM:
        t = np.full((hh, ww), tone, np.float32)
        if fall: t = np.clip(tone-fall*np.clip(1.15-np.hypot((xx[:hh, :ww]-ww*.45)/(ww*.8), (yy[:hh, :ww]-hh*.4)/(hh*.85)), 0, 1), 0, 1.05)
        pap = ink(pap, t, fill, ang) if tone < .985 or fall else pap*0+hx(fill)*(.95+.08*n1)[..., None]
    if text:
        T = png(f'txt/{text}.png'); th, tw = T.shape[:2]; y0, x0 = M+(h-th)//2, M+(w-tw)//2
        s = pap[y0:y0+th, x0:x0+tw]; pap[y0:y0+th, x0:x0+tw] = s*(1-T[..., 3:]*.97)+T[..., :3]*T[..., 3:]*.97
    inn = ((blur(m, 4 if min(w, h) > 150 else 2.6)+(n7-.5)*.28) > .80)[..., None]
    return np.dstack([np.where(inn, pap, hx(edge)*(.95+.05*n1)[..., None]), m]).astype(np.float32)

def die(mask, fill, tone=1., ang=45, halo=9, edge='fffdf6'):
    """a scissored shape with a white halo (mask = float HxW with margin)"""
    hal = np.clip((blur(mask, halo*.55)-.10)*9, 0, 1); hh, ww = mask.shape
    c = np.ones((hh, ww, 3), np.float32)*hx('F8F5EE'); c = ink(c, np.full((hh, ww), tone, np.float32), fill, ang)
    return np.dstack([c*mask[..., None]+hx(edge)*(1-mask[..., None]), hal]).astype(np.float32)

def crop(n, w):
    i = Image.open(PROPS+n).convert('RGBA'); i = i.crop(i.getbbox()); return i.resize((w, int(i.height*w/i.width)), Image.LANCZOS)
def tv(w, scr=None, noir=False):
    i = crop('ep019_tv.png', w); ImageDraw.Draw(i).rectangle((int(w*.60), int(i.height*.925), w, i.height), fill=(0, 0, 0, 0))
    a = cv2.copyMakeBorder(np.asarray(i, np.float32)/255, M, M, M, M, cv2.BORDER_CONSTANT); c = a[..., :3]; g = c@np.array([.3, .59, .11], np.float32)
    o = np.ones_like(c)*hx('F8F5EE' if not noir else 'EFE3C4')
    o = ink(o, np.roll(np.clip((c[..., 0]-c[..., 2])*2.6, 0, 1), (3, 3), (0, 1))*.98, RED, 45); o = ink(o, np.clip((.70-g)*1.75, 0, 1), NAVY, 75)
    if scr:   # the lit glass: the printed screen, cream figures knocked out of solid navy
        S = w/785*852; x0, y0, sw, sh = [int(v) for v in (M+S*.112-33/785*w+w*.018, M+S*.366+w*.012, S*.372*.90, S*.385*.91)]
        m = Image.new('L', (sw*2, sh*2)); ImageDraw.Draw(m).rounded_rectangle((0, 0, sw*2-1, sh*2-1), int(S*.10), fill=255); m = np.asarray(m.resize((sw, sh), Image.LANCZOS), np.float32)[..., None]/255
        gl = np.ones((sh, sw, 3), np.float32)*hx('16254A')*(.9+.2*N1[:sh, :sw])[..., None]
        if scr != 'off':
            T = cv2.resize(png(f'txt/{scr}.png'), (sw, int(sw*302/292)), interpolation=cv2.INTER_AREA); d = max(0, (sh-T.shape[0])//2); T = T[:sh]; q = gl[d:d+T.shape[0]]
            gl[d:d+T.shape[0]] = q*(1-T[..., 3:])+T[..., :3]*(1 if noir else .97)*T[..., 3:]
        o[y0:y0+sh, x0:x0+sw] = o[y0:y0+sh, x0:x0+sw]*(1-m)+gl*m
    big = (a[..., 3] > .43).astype(np.float32); hal = blur((blur(big, 6) > .11).astype(np.float32), .8); b = (blur(big, .7))[..., None]
    return np.dstack([o*b+hx('fffdf6' if not noir else 'efe6cf')*(1-b), hal]).astype(np.float32)
def bust(w):   # the real one: painted pixels, mirrored to face the evidence as in the opening portrait
    a = cv2.copyMakeBorder(np.asarray(crop('mascot_bust.png', w), np.float32)/255, M, M, M, M, cv2.BORDER_CONSTANT)[:, ::-1].copy(); return a
def star(R):
    s = 2*R+2*M; p = [(s+2*r*np.sin(k*np.pi/5), s-2*r*np.cos(k*np.pi/5)) for k in range(10) for r in [R if k % 2 == 0 else R*.45]]
    m = Image.new('L', (2*s, 2*s)); ImageDraw.Draw(m).polygon(p, fill=255); return die(np.asarray(m.resize((s, s), Image.LANCZOS), np.float32)/255, GOLD, .90)
def boxline(w, h, col='C62828', t=6):
    a = np.zeros((h+2*M, w+2*M, 4), np.float32); a[..., :3] = hx(col); cv2.rectangle(a_ := np.zeros((h+2*M, w+2*M), np.float32), (M, M), (M+w, M+h), 1., t); a[..., 3] = a_; return a

# ---------------------------------------------------------------- the elements: sprite, top-left of its paper, how it arrives
class E:
    """x,y = paper's top-left; t = landing time (None: already there); how = drop | wipeL | wipeR | grow | pop; out = time it leaves"""
    def __init__(s, spr, x, y, t=None, rot=0., how='drop', out=1e9, amp=1., sh=1., dur=.24):
        s.spr, s.x, s.y, s.t, s.rot, s.how, s.out, s.amp, s.sh, s.dur = spr, x, y, t, rot, how, out, amp, sh, dur
        if rot: h, w = spr.shape[:2]; pad = int(abs(np.sin(np.deg2rad(rot)))*max(w, h)/2)+2; q = cv2.copyMakeBorder(pm(spr), pad, pad, pad, pad, cv2.BORDER_CONSTANT); s.p = cv2.warpAffine(q, cv2.getRotationMatrix2D((w/2+pad, h/2+pad), rot, 1), (w+2*pad, h+2*pad), flags=cv2.INTER_CUBIC); s.o = M+pad
        else: s.p, s.o = pm(spr), M
        s.p = np.clip(s.p, 0, 1)
    def state(s, t):
        if t >= s.out: return None
        if s.t is None: return (0., 1.)
        q = np.floor(t*15+1e-6)/15 if s.how in ('drop',) else t
        p = (q-(s.t-s.dur))/s.dur
        if s.how != 'drop': p = (q-s.t)/s.dur
        if p < 0 or (p <= 0 and s.how != 'drop'): return None
        if s.how == 'drop':
            h = float(1-min(p, 1)**1.7); u = (q-s.t)/.20
            if 0 < u < 1: h = .055*float(np.sin(np.pi*u))
            return (round(h*s.amp, 4), 1.)
        if s.how == 'burn': return (0., round(min(p, .999), 3))
        return (0., round(1-(1-min(p, 1))**3 if s.how != 'pop' else 1., 3))
def burn_field(p, k):   # >0 = paper still there; the front runs left to right, ragged
    h, w = p.shape[:2]; return xx[:h, :w]/w+(N2[:h, :w]-.5)*.12+(blur(N7[:h, :w], 5)-.5)*.11-(k*1.16-.08)
def pm(a): b = a.copy(); b[..., :3] *= b[..., 3:]; return b
def over(im, p, x, y):
    h, w = p.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(im.shape[1], x+w), min(im.shape[0], y+h)
    if x1 <= x0 or y1 <= y0: return
    q = p[y0-y:y1-y, x0-x:x1-x]; r = im[y0:y1, x0:x1]; r *= 1-q[..., 3:]; r += q[..., :3]
def shade(im, al, x, y, dx, dy, b, a, col):
    pad = int(b*2.6)+4; m = cv2.copyMakeBorder(al, pad, pad, pad, pad, cv2.BORDER_CONSTANT); h, w = m.shape; f = 4 if b > 7 else 2
    m = cv2.resize(blur(cv2.resize(m, (max(1, w//f), max(1, h//f)), interpolation=cv2.INTER_AREA), b/f), (w, h))*a
    over(im, np.dstack([m*col[0], m*col[1], m*col[2], m]).astype(np.float32), int(x-pad+dx), int(y-pad+dy))
SHD, SHN = np.array([74, 56, 34], np.float32)/255, np.array([4, 7, 16], np.float32)/255
def put(im, e, st, noir):
    h, k = st; p, x, y = e.p, int(e.x-e.o), int(e.y-e.o)
    if k < 1:
        p = p.copy(); w = p.shape[1]; H_ = p.shape[0]
        if e.how == 'wipeR': p[:, int(w*k):] = 0
        elif e.how == 'wipeL': p[:, :int(w*(1-k))] = 0
        elif e.how == 'burn':
            q = burn_field(p, k); keep = np.clip(q*260, 0, 1); ch = np.clip(1-q/.085, 0, 1)[..., None]**1.3
            p[..., :3] = p[..., :3]*(1-ch)+np.array([.055, .035, .025], np.float32)*p[..., 3:]*ch; p *= keep[..., None]
        elif e.how == 'grow': d = int(H_*(1-k)); p = np.vstack([np.zeros_like(p[:d]), p[:H_-d]]); p[H_-int(e.o)-4:] = 0
    if h > 0:
        H_, w = p.shape[:2]; z = 1+.26*h; pad = int(.16*max(w, H_)); m = cv2.getRotationMatrix2D((w/2, H_/2), 5*h, z); m[:, 2] += pad
        p = np.clip(cv2.warpAffine(p, m, (w+2*pad, H_+2*pad), flags=cv2.INTER_LINEAR), 0, 1); x -= pad; y -= pad+int(70*h)
    if e.sh: shade(im, p[..., 3], x, y, (8+42*h)*e.sh, (12+66*h)*e.sh, (8+28*h)*max(.5, e.sh), .45-.22*h, SHN if noir else SHD)
    over(im, p, x, y)

def light(noir, cx=470, cy=740):
    r = np.hypot((xx-cx)/(800 if not noir else 690), (yy-cy)/(1000 if not noir else 820)); q = np.clip((1.18-r)/(.8 if not noir else .95), 0, 1); L = (q*q*(3-2*q))[..., None]
    return (hx('6F8F78')*(1-L)+hx('FFEFC8')*L if not noir else hx('3a3f55')*(1-L)+np.array([1.10, 1.01, .86], np.float32)*L).astype(np.float32)
LIT = [light(0), light(1)]
GR = [np.ones((H, W, 3), np.float32)*hx(c)*(.985+.015*N2+.035*(N1-.5))[..., None] for c in ('F3F1E8', '1B2740')]

TLJ = json.load(open(ROOT+'episodes/ep019/build/timeline.json'))
def at(line, word, k=0): return [w['start'] for c in TLJ['lines'][line-1]['chunks'] for w in c['words'] if w['text'].lower().startswith(word)][k]
# ---------------------------------------------------------------- scenes
SC = []   # (start, end, noir, elements, camera [(t, zoom, cx, cy)], bust or None)
A0, A1 = 132/30, 7.047
SC.append((A0, A1, 0, [E(torn(700, 640, GREEN, 1.0, seed=1, fall=.3), 60, 300, rot=2), E(torn(560, 420, GOLD, .80, ang=45, seed=2), 440, 800, rot=-2.5),
    E(torn(760, 480, text='doc1', seed=3), 130, 310, A0+.13, 1.5, amp=.6),
    E(torn(700, 370, text=None, seed=4), 150, 840, at(1, '$65'), -2.2), E(None_ := np.zeros((2, 2, 4), np.float32), 0, 0),
    E(torn(330, 72, text='tag65', seed=5, rough=.6), 560, 1160, at(1, '$65')+.28, 1.5)],
    [(A0, 1.0, 510, 600), (5.45, 1.03, 510, 620), (5.75, 1.03, 510, 700), (6.05, 1.09, 510, 820), (A1, 1.11, 510, 830)], None))
def numeral():   # the $65 is printed on its sheet: red halftone, navy plate 6 px out of register
    s = torn(700, 370, seed=4); T = png('txt/big65.png')[..., 3]; hh, ww = s.shape[:2]; m = np.zeros((hh, ww), np.float32); th, tw = T.shape; y0, x0 = (hh-th)//2, (ww-tw)//2; m[y0:y0+th, x0:x0+tw] = T
    c = s[..., :3]; c = c*(1-(np.roll(m, (7, 7), (0, 1))*.86)[..., None]*(1-hx(NAVY))); red = np.ones_like(c)*hx('F8F5EE'); red = ink(red, np.clip(.99-.30*(yy[:hh, :ww]/hh), 0, 1), 'CF2E22', 45)
    return np.dstack([c*(1-m[..., None])+red*m[..., None], s[..., 3]]).astype(np.float32)
SC[0][3][3] = E(numeral(), 150, 840, at(1, '$65'), 2.2); del SC[0][3][4]

BX, BY, BW = 64, 328, 430; TVX, TVY, TVW = 530, 546, 405
BUST = bust(BW)
def pair(noir):   # the two sheets behind him and the evidence (the test's composition)
    ed = 'fffdf6' if not noir else '8d8a80'
    s1 = torn(720, 690, GREEN, 1.02, seed=11, fall=.33) if not noir else torn(720, 690, '1c2c52', 1.0, ed, seed=11, fall=.33, tint='5a74ad')
    s2 = torn(500, 560, GOLD if not noir else 'A8782C', .84 if not noir else .90, 'fffdf6' if not noir else 'e9dcb8', 45, seed=12)
    return [E(s1, 90, 272, rot=2.4), E(s2, 470, 456, rot=-1.8)]
b0, b1 = A1, 11.605; el = pair(0)
el += [E(tv(TVW), TVX, TVY, at(2, 'tv')), E(torn(190, 112, text='t400', seed=14, rough=.7), 770, 478, at(2, 'card'), 4)]
t0 = at(2, 'pay')
el += [E(torn(70, 112, text='stub', seed=20+i, rough=.45), 92+i*71, 1096+(i % 3)*5, t0+.10+i*.098, [-2, 1.5, -1, 2][i % 4], dur=.14, amp=.8, sh=.6) for i in range(12)]
el += [E(torn(330, 66, text='t25', seed=15, rough=.6), 92, 1014, t0, -1), E(star(84), 800, 900, at(2, 'responsible')+.02, -9)]
SC.append((b0, b1, 0, el, [(b0, 1.0, 500, 760), (b1, 1.035, 500, 800)], (BX, BY)))

c0, c1 = b1, 15.849
SC.append((c0, c1, 0, [E(torn(640, 760, GOLD, .84, ang=45, seed=31), 330, 270, rot=-2), E(torn(520, 520, GREEN, 1.02, seed=32, fall=.3), 60, 640, rot=2),
    E(torn(860, 670, text='doc3', seed=33), 104, 300, c0+.14, amp=.6), E(boxline(796, 168), 136, 522, at(3, 'paid')+.45, how='wipeR', sh=0, dur=.3), E(boxline(548, 116), 140, 755, at(3, '12'), how='wipeR', sh=0, dur=.3),
    E(torn(800, 170, GREEN, 1.0, text='all', seed=34), 130, 1020, at(3, 'all'), 1.2)], [(c0, 1.0, 520, 640), (13.6, 1.02, 520, 660), (14.0, 1.02, 520, 700), (14.5, 1.05, 480, 760), (c1, 1.06, 480, 760)], None))

d0, d1 = c1, 21.452; tb, td = at(4, 'back'), at(4, 'bought')
def months(noir=0, seed=40, y=990): return [E(torn(70, 96, text=f'm{i+1}', seed=seed+i, rough=.45), 104+i*72, y+(i % 3)*3, rot=[1, -1.2, .6, -.7][i % 4], sh=.6) for i in range(12)]
def tvseq(w, x, y, seq, noir=0, first=None):   # one TV element per screen state
    out = []
    for k, (t, s) in enumerate(seq):
        e = E(tv(w, s, noir), x, y, first if k == 0 else None); e.from_ = t if k else -1; e.out = seq[k+1][0] if k+1 < len(seq) else 1e9; out.append(e)
    return out
roll = [(d0, 'sc12')]+[(tb+(td-tb-.08)*(k/11)**.85, f'sc{12-k}') for k in range(1, 12)]+[(td, 'scday')]
arrow = np.zeros((110+2*M, 880+2*M), np.float32); cv2.fillPoly(arrow, [np.array([(M, M+55), (M+74, M), (M+74, M+20), (M+880, M+16), (M+872, M+94), (M+74, M+90), (M+74, M+110)], np.int32)], 1., cv2.LINE_AA)
arrow = die(arrow, 'C62828', 1.); T = png('txt/back.png'); q = arrow[M+13:M+97, M+30:M+870]; q[..., :3] = q[..., :3]*(1-T[..., 3:])+T[..., :3]*T[..., 3:]
SC.append((d0, d1, 0, [E(torn(620, 640, GOLD, .84, ang=45, seed=41), 70, 300, rot=1.5), E(torn(430, 560, GREEN, 1.02, seed=42, fall=.3), 530, 420, rot=-2)]
    + tvseq(530, 90, 330, roll) + months() + [E(torn(310, 290, text='left', seed=43), 640, 560, at(4, 'unpaid'), 3), E(arrow, 92, 1108, tb, how='wipeL', dur=max(.5, td-tb-.1), sh=.7),
    E(torn(300, 150, text='day1', seed=44, rough=.7), 84, 842, td, -3)], [(d0, 1.0, 520, 760), (at(4, 'and'), 1.02, 520, 780), (tb, 1.03, 520, 800), (td, 1.06, 430, 860), (d1, 1.07, 430, 860)], None))

e0, e1 = d1, at(5, 'patient'); r0, r1 = at(5, 'year'), at(5, 'owed')
cum = [sum((400-25*i)*.25/12 for i in range(m+1))*65/65.625 for m in range(12)]
bars = []
for i, v in enumerate(cum):
    h = int(v/65*375); ti = r0+(r1-r0)*(i+.5)/12
    bars.append(E(torn(58, h, 'C62828', .60+.36*i/11, ang=45, seed=60+i, rough=.45), 110+i*72, 1010-h, ti, how='grow', dur=.16, sh=.6))
cnt = []
for v in range(0, 66):
    ts = [r0+(r1-r0)*(i+.5)/12 for i in range(12)]; prev = 0; tv_ = None
    for i, c in enumerate(cum):
        if prev < v <= int(c+1e-6): tv_ = ts[i]+.16*(v-prev)/(int(c+1e-6)-prev) if int(c+1e-6) > prev else ts[i]
        prev = int(c+1e-6)
    if v == 0: tv_ = -1
    if tv_ is not None:
        a = np.zeros((200+2*M, 400+2*M, 4), np.float32); a[M:-M, M:-M] = png(f'txt/c{v}.png'); e = E(a, 96, 455, sh=0); e.from_ = tv_; cnt.append(e)
for a, b_ in zip(cnt, cnt[1:]): a.out = b_.from_
SC.append((e0, e1, 0, [E(torn(880, 800, seed=51), 88, 340, rot=.6), E(torn(360, 356, GOLD, .84, ang=45, seed=52), 612, 262, rot=-3, sh=.8), E(torn(500, 124, text='head5', seed=53, rough=.7), 100, 300, e0+.13, -1, amp=.6)]
    + tvseq(310, 630, 285, [(0, 'sc1')]+[(r0+(r1-r0)*(i+.5)/12, f'sc{i+1}') for i in range(1, 12)])
    + cnt + bars + months(y=1022) + [E(torn(520, 110, NAVY, 1., text='nyc', seed=54, rough=.7), 250, 1138, at(5, 'owed')+.10, 2, dur=.2, amp=.45)], [(e0, 1.0, 520, 760), (r1, 1.045, 560, 760), (e1, 1.05, 560, 760)], None))

PT = e1; NO0 = 27.289; T0, T1 = 26.72, 27.36; f1 = 34.276
SC.append((PT, T1, 0, pair(0)+tvseq(TVW, TVX, TVY, [(0, 'sc12')])+[E(torn(800, 190, text='s0', seed=71), 110, 1046, PT+.16, 1.2, amp=.6)], [(PT, 1.0, 500, 760), (T1, 1.02, 500, 760)], (BX, BY)))
t65 = at(6, '$65')
def numeral65():
    s = torn(850, 258, text='n65', seed=74, tint='E9DFC6'); T = cv2.resize(png('txt/big65.png')[..., 3], (478, 254), interpolation=cv2.INTER_AREA); hh, ww = s.shape[:2]; m = np.zeros((hh, ww), np.float32); m[M+2:M+256, M+318:M+796] = T
    c = s[..., :3]*(1-(np.roll(m, (6, 6), (0, 1))*.86)[..., None]*(1-hx(NAVY))); red = ink(np.ones_like(c)*hx('F8F5EE'), np.clip(1.02-.28*(yy[:hh, :ww]/hh), 0, 1), 'CF2E22', 45)
    return np.dstack([c*(1-m[..., None])+red*m[..., None], s[..., 3]]).astype(np.float32)
NTV = (508, 392, 455)   # the noir page is not the day page again: the set is nearer, and dark until the figure
SC.append((T1, f1, 1, pair(1)+tvseq(NTV[2], NTV[0], NTV[1], [(0, 'off'), (t65, 'sc65')], 1)+[E(torn(800, 80, text='n0', seed=72, tint='E9DFC6', rough=.7), 100, 996, out=t65),
    E(torn(760, 100, text='n1', seed=73, tint='E9DFC6', rough=.8), 126, 1058, at(6, '$100'), out=t65), E(numeral65(), 74, 976, t65, 1.2, amp=.35), E(boxline(490, 226), 386, 990, at(6, "year's"), how='wipeR', sh=0, dur=.3)],
    [(T1, 1.02, 500, 760), (t65, 1.02, 500, 780), (t65+.4, 1.03, 500, 860), (f1, 1.04, 500, 860)], (BX, BY)))
def verdict_pool(im, t):   # the verdict sits in one lamp pool: the words and his face, the rest falls off
    if g0 <= t < g1: im *= (.42+.66*np.exp(-((xx-470)/400)**2-((yy-640)/400)**2))[..., None]*np.array([1.02, 1., .97], np.float32)
def tvlight(im, t):   # the set comes on: it lights him and the evidence, the lamp drops
    if not (t65 <= t < f1): return
    u = t-t65; k = min(1, u/.10)*(1-.35*np.exp(-((u-.16)/.04)**2))*(.97+.03*np.sin(t*41)); X, Y = NTV[0]+165, NTV[1]+290
    g = np.exp(-((xx-X)/470)**2-((yy-Y)/430)**2)+.75*np.exp(-((xx-560)/520)**2-((yy-1125)/190)**2); g = np.clip(g, 0, 1.1)[..., None]
    im *= 1-.52*k+k*g*np.array([.74, .66, .50], np.float32); h = np.exp(-((xx-X)**2+(yy-Y)**2)/(2*150**2))[..., None]*np.array([.10, .07, .03], np.float32)*k; im[:] = 1-(1-np.clip(im, 0, 1))*(1-h)

g0, g1 = f1, 38.651; tl_ = at(7, 'loan')
S7 = 400
B0, B1 = tl_+.10, tl_+1.80; v1 = E(torn(720, 170, text='v1', seed=82, tint='E9DFC6'), 180, 290, at(7, 'free'), -1.5, out=B0); v1b = E(torn(720, 170, text='v1', seed=82, tint='E9DFC6'), 180, 290, B0-1e-3, -1.5, how='burn', dur=B1-B0, out=B1)   # rules S10: the verdict burns, left to right
SC.append((g0, g1, 1, [E(torn(800, 700, '1c2c52', 1.0, '8d8a80', seed=81, fall=.33, tint='5a74ad'), 140, 560, rot=-1.6), E(torn(420, 420, 'A8782C', .90, 'e9dcb8', 45, seed=85), 560, 700, rot=3),
    v1, v1b,
    E(torn(820, 160, 'C62828', 1., 'f3d9c8', text='v2', seed=84), 130, 400, at(7, 'timer'), 1.2)], [(g0, 1.0, 540, 820), (g1, 1.035, 540, 820)], (340, 636)))

h0, h1 = g1, 43.3; te, tm, to = at(8, 'early'), at(8, 'minimum'), at(8, 'otherwise')
SC.append((h0, h1, 0, [E(torn(620, 600, GREEN, 1.02, seed=91, fall=.3), 60, 280, rot=1.8), E(torn(560, 560, GOLD, .84, ang=45, seed=92), 440, 690, rot=-2),
    E(torn(840, 450, text='doc8', seed=93), 110, 330, h0+.14, amp=.6), E(boxline(470, 122), 452, 452, at(8, 'end'), how='wipeR', sh=0, dur=.3)]
    + tvseq(430, 510, 760, [(0, 'off'), (to, 'sc65')], 0) + [E(torn(300, 160, GREEN, 1., text='zero', seed=94, rough=.7), 636, 588, te, 3),
    E(torn(400, 140, text='min', seed=95, rough=.8), 80, 900, at(8, 'not'), 2), E(torn(400, 78, NAVY, 1., text='few', seed=96, rough=.6), 96, 1030, tm, -2)],
    [(h0, 1.0, 520, 640), (te, 1.03, 520, 660), (tm, 1.04, 500, 740), (to, 1.05, 540, 800), (to+.35, 1.14, 640, 930), (h1, 1.16, 640, 930)], None))

# ---------------------------------------------------------------- captions
CAPS = json.load(open('caps.json')); CAPI = {c['i']: pm(png(f"txt/cap{c['i']}.png")) for c in CAPS}
def captions(im, t):
    for c in CAPS:
        if c['line'] == 1 and (c['start'] < 4.7): continue          # the opening's kinetic type
        if not (c['start'] <= t+1e-6 < c['end']): continue
        for k, w in enumerate(c['w']):
            if c['line'] == 1 and k == 2: continue                  # the printed $65 is the word
            p = np.clip((t-w['t']+.03)/.15, 0, 1)
            if p <= 0: continue
            p = 1-(1-p)**3; x0, _, x1, _ = w['b']; x0, x1 = round(x0), round(x1); q = CAPI[c['i']][:, x0:x1]
            sh = 540-round((c['w'][0]['b'][0]+c['w'][1]['b'][2])/2) if c['line'] == 1 else 0
            over(im, q*float(p), x0+sh, 1282+int(18*(1-p)))

# ---------------------------------------------------------------- the real bust
def light_bust(spr, X, Y, L):
    h, w = spr.shape[:2]; return L[Y:Y+h, X:X+w]
BUSTS = {(BX, BY): BUST, (340, 636): bust(S7)}
def tip(b):
    a = b[..., 3]; h, w = a.shape; y0, y1 = int(h*.30), int(h*.45); ys, xs = np.where(a[y0:y1] > .6); k = xs.argmax(); return int(xs[k])-4, int(ys[k])+y0
TIPS = {k: tip(b) for k, b in BUSTS.items()}
def puffs(t, X, Y, amt):   # his smoke: soft wisps rising, quarter size
    a = np.zeros((H//4, W//4), np.float32)
    for k in range(22):
        u = ((t*.34+k/22) % 1); yy_ = Y-u*330; xx_ = X+14+u*46*np.sin(u*5+k*.23+t*.35)+u*22; r = 4+u*30
        x, y, r = xx_/4, yy_/4, r/4; x0, x1, y0, y1 = int(max(0, x-3*r)), int(min(W//4, x+3*r+1)), int(max(0, y-3*r)), int(min(H//4, y+3*r+1))
        if x1 > x0 and y1 > y0: g = np.exp(-((xx[y0:y1, x0:x1]-x)**2+(yy[y0:y1, x0:x1]-y)**2)/(2*r*r)); a[y0:y1, x0:x1] += g*(1-u)**1.4*min(1, u*9)*.20
    return cv2.resize(np.clip(a, 0, .5), (W, H), interpolation=cv2.INTER_LINEAR)*amt
def draw_bust(im, pos, t, k):
    X, Y = pos[0]-M, pos[1]-M; b = BUSTS[pos]; h, w = b.shape[:2]; al = b[..., 3]; col = SHD*(1-k)+SHN*k
    base = np.zeros_like(al); base[int(h*.86):] = al[int(h*.86):]
    shade(im, al, X, Y, 30, 26, 34, .42, col); shade(im, al, X, Y, 12, 14, 9, .50, col); shade(im, base, X, Y, 4, 12, 7, .6, col)
    L = LIT[0]*(1-k)+LIT[1]*np.array([1., .97, .93], np.float32)*k; L = L[Y:Y+h, X:X+w]; L = L*(1-.45*(1-k))+L.max(2, keepdims=True)*.45*(1-k)
    lum = b[..., :3]@np.array([.3, .59, .11], np.float32); ds = .42-.10*k; c = b[..., :3]*(1-ds)+(lum[..., None]*np.array([1.03, 1., .94], np.float32))*ds   # paler plaster in the day lamp
    c = np.clip(c*1.04, 0, 1)*L; g = np.clip((xx[:h, :w]-w*.52)/(w*.42), 0, 1)**1.5*(.24+.14*k)
    c = c+(g*(.25+lum))[..., None]*np.array([.95, .60, .16], np.float32)*.8; c = np.clip(c, 0, 1)
    over(im, np.dstack([c*al[..., None], al]).astype(np.float32), X, Y)
    e = .75+.18*np.sin(t*9.1)+.07*np.sin(t*23.7)+1.1*np.exp(-((t-27.5)/.25)**2)+.9*np.exp(-((t-at(7, 'timer'))/.25)**2)
    tx, ty = X+TIPS[pos][0], Y+TIPS[pos][1]; d2 = (xx-tx)**2+(yy-ty)**2; g = np.exp(-d2/49)*1.3+np.exp(-d2/900)*.55+np.exp(-d2/13225)*(.10+.10*k)
    s = puffs(t, tx, ty, .62+.38*k)[..., None]; im *= 1-s; im += s*(np.array([.93, .90, .84], np.float32)*(1-k)+np.array([.66, .70, .80], np.float32)*k)
    np.clip(im, 0, 1, im); im[:] = 1-(1-im)*(1-np.clip(g*e, 0, 1)[..., None]*np.array([1, .50, .16], np.float32))

# ---------------------------------------------------------------- frames
_cache = {}
def world(i, t):
    s = SC[i]; st = tuple(None if t < getattr(e, 'from_', -1) else e.state(t) for e in s[3])
    if _cache.get(i, (None,))[0] != st:
        n = 0; im = None; prev = _cache.get((i, 'pre'))   # reuse the longest settled prefix
        full = [q in ((0., 1.),) for q in st]; m = 0
        while m < len(st) and (full[m] or st[m] is None): m += 1
        if prev and prev[0] == st[:len(prev[0])] and len(prev[0]) <= m: n, im = len(prev[0]), prev[1].copy()
        if im is None: im = GR[s[2]].copy()
        for j in range(n, len(st)):
            if j == m and m > n: _cache[(i, 'pre')] = (st[:m], im.copy())
            if st[j] is not None: put(im, s[3][j], st[j], s[2])
        if m == len(st): _cache[(i, 'pre')] = (st, im.copy())
        _cache[i] = (st, np.clip(im*LIT[s[2]], 0, 1))
    return _cache[i][1]
rg = np.random.default_rng(5); wander = np.cumsum(rg.normal(0, 1.1, H)); wander -= np.linspace(0, wander[-1], H)
def sm(n, s): return np.convolve(rg.normal(0, 1, n+8*s), np.ones(s)/s, 'same')[4*s:4*s+n]*s**.5
path = 545+wander*.55+sm(H, 60)*9+sm(H, 9)*1.3+14*np.sin(np.arange(H)/150); eL = 13+np.clip(sm(H, 34)*6, -8, 14); eR = 8+np.clip(sm(H, 26)*4, -5, 12)
def tear(D, N, t):
    p = (t-T0)/(T1-T0); tp = min(1, p/.62)**1.25*(H+700); op = max(0, (p-.30)/.70)**2.3; r = np.arange(H)
    gap = np.maximum(0, tp-r)/H*95*min(1, p*2.4)+op*700*(1.12-.24*r/H)*np.clip((tp-r)/600, 0, 1); gap = np.where(r > tp, 0, gap); X = np.arange(W)
    cov = np.zeros((H, W), np.float32); col = np.zeros((H, W, 3), np.float32); R = r[:, None]
    for sg in (-1, 1):
        src = X[None]-sg*gap[:, None]; si = np.clip(np.round(src).astype(int), 0, W-1); d = (src-path[:, None])*sg; m = (d >= 0) & (src >= 0) & (src < W); c = D[R, si]
        ew = np.maximum(((eL if sg < 0 else eR)*np.clip((tp-r)/260, 0, 1)), .01)[:, None]; fib = (d < ew) & (r < tp)[:, None]
        c = np.where(fib[..., None], np.array([.985, .97, .93])*(.93+.07*np.clip(d/ew, 0, 1))[..., None], c); col = np.where(m[..., None], c, col); cov = np.maximum(cov, m)
    sh = cv2.resize(blur(cv2.resize(cov, (W//6, H//6)), 6), (W, H)); out = N*(1-.62*sh[..., None]); return np.where(cov[..., None] > 0, col, out).astype(np.float32)
def flames(im, e, t):   # the burning edge makes its own light, after the lamp
    st = e.state(t)
    if st is None: return
    p, x, y = e.p, int(e.x-e.o), int(e.y-e.o); h, w = p.shape[:2]; q = burn_field(p, st[1]); pad = 150
    a = cv2.copyMakeBorder((np.exp(-(q/.0085)**2)*p[..., 3]*(.65+.7*N7[:h, :w])).astype(np.float32), pad, pad, pad, pad, cv2.BORDER_CONSTANT)
    f = .85+.15*np.sin(t*31)+.08*np.sin(t*53); up = np.zeros_like(a)
    for j in range(7): up += np.roll(blur(a, 3+j*2.2), (-7*j, int(4*np.sin(t*17+j*1.3))), (0, 1))*(1-j/7)*.75
    near = blur(a, 12); far = cv2.resize(blur(cv2.resize(a, ((w+2*pad)//4, (h+2*pad)//4), interpolation=cv2.INTER_AREA), 14), (w+2*pad, h+2*pad))
    g = [np.clip(f*(a*c0+up*c1+near*c2+far*c3), 0, 1) for c0, c1, c2, c3 in ((1.5, 1., 1.6, 2.6), (1.15, .52, .75, 1.05), (.55, .12, .15, .25))]
    x0, y0 = max(0, x-pad), max(0, y-pad); x1, y1 = min(W, x+w+pad), min(H, y+h+pad); G = np.dstack(g)[y0-y+pad:y1-y+pad, x0-x+pad:x1-x+pad]; r = im[y0:y1, x0:x1]; r[:] = 1-(1-r)*(1-G)
    R = np.random.default_rng(77)   # sparks lift off the edge
    for s0, s1, s2, s3 in R.random((34, 4)):
        u = t-(e.t+s0*e.dur)
        if 0 < u < .8: sx = x+w*(s0*1.02)+(s1-.5)*60+50*u*(s2-.3)+8*np.sin(u*14+s3*6); sy = y+h*(.2+.5*s3)-(150+130*s2)*u; cv2.circle(im, (int(sx), int(sy)), 2 if s1 > .4 else 3, (float(1-.3*u), float(.62*(1-u)), float(.2*(1-u))), -1, cv2.LINE_AA)
def cam(keys, t):
    for a, b in zip(keys, keys[1:]):
        if t < b[0]: k = smooth((t-a[0])/(b[0]-a[0])); return [a[j]+(b[j]-a[j])*k for j in (1, 2, 3)]
    return keys[-1][1:]
def render(f):
    t = f/FPS; i = next(k for k, s in enumerate(SC) if s[0]-1e-3 <= t < s[1]-1e-3 or k == len(SC)-1); s = SC[i]; k = float(s[2])
    if i == 5 and t >= T0:
        d = world(5, t).copy(); captions(d, min(t, 27.2)); im = tear(d, world(6, t), t); k = smooth((t-T0-.12)/.42)
    else: im = world(i, t).copy()
    if s[5]: draw_bust(im, s[5], t, k)
    verdict_pool(im, t)
    if v1b in s[3]: flames(im, v1b, t)
    tvlight(im, t)
    z, cx, cy = cam(s[4], t)
    im = cv2.warpAffine(im, np.float32([[z, 0, cx*(1-z)], [0, z, cy*(1-z)]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    if not (i == 5 and t >= T0): captions(im, t)
    g = np.random.default_rng(1000+f//2).normal(0, .012, (H//2, W//2)).astype(np.float32); im += cv2.resize(g, (W, H), interpolation=cv2.INTER_NEAREST)[..., None]
    return (np.clip(im, 0, 1)*255).astype('uint8')
def rb(f): return render(f).tobytes()
def small(f): return cv2.resize(render(f), (432, 768), interpolation=cv2.INTER_AREA)
if __name__ == '__main__':
    if sys.argv[1] == 'still':
        ts = [float(v) for v in sys.argv[2].split(',')]
        with Pool(4) as p: ims = p.map(small, [round(v*30) for v in ts], chunksize=1)
        n = 6; rows = [np.hstack(ims[i:i+n]+[np.zeros_like(ims[0])]*(n-len(ims[i:i+n]))) for i in range(0, len(ims), n)]
        for i in range(0, len(rows), 2): Image.fromarray(np.vstack(rows[i:i+2])).save(f'sheet{i//2}.png')
    else:
        a, b = int(sys.argv[2]), int(sys.argv[3])
        e = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-pix_fmt', 'yuv444p', sys.argv[4]], stdin=subprocess.PIPE)
        for f in range(a, b): e.stdin.write(rb(f))
        e.stdin.close(); sys.exit(e.wait())
