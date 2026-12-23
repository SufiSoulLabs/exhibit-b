"""Experiment 4: the whole of ep019 embroidered. He is real; everything he is investigating is sewn.
   Run from episodes/ep019/build/exp4:  python3 $D/reel.py still 0.5,5.6   -> sheet.png   |   python3 $D/reel.py go A B out.mp4   (frames A..B-1)"""
import numpy as np, cv2, json, math, sys, os, subprocess
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'))+'/'; W, H, FPS = 1080, 1920, 30; f32 = np.float32
FN = ROOT+'node_modules/@fontsource/bodoni-moda/files/bodoni-moda-latin-700-%s.woff'; yy, xx = np.mgrid[0:H, 0:W].astype(f32)
hx = lambda h: np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], f32)/255
CREAM, RED, GOLD, GREEN, NAVY = 'F3E7CB', 'E0392F', 'E0A640', '4F9A6B', '141C33'
blur = lambda m, s: cv2.GaussianBlur(m, (0, 0), s); ease = lambda t, a, b: (lambda u: u*u*(3-2*u))(min(1., max(0., (t-a)/(b-a)))); lin = lambda t, a, b: min(1., max(0., (t-a)/(b-a)))
TL = json.load(open(ROOT+'episodes/ep019/build/timeline.json')); LN = {l['id']: l for l in TL['lines']}
def at(l, w): return next(q['start'] for c in LN[l]['chunks'] for q in c['words'] if q['text'].lower().strip('.,?…') == w.lower())
VAR = 3    # every motif is sewn three times and cycled: the stitches breathe like real frame-by-frame embroidery

# ---------------------------------------------------------------- thread
def rows(mask, ang, st, lmax, r, jit):
    """Satin rows: each run of the mask along `ang` becomes stitches that end exactly on its edge."""
    h, w = mask.shape; d = int(math.hypot(h, w))+4; M = cv2.getRotationMatrix2D((w/2, h/2), ang, 1); M[:, 2] += (d/2-w/2, d/2-h/2); I = cv2.invertAffineTransform(M)
    R = cv2.warpAffine((mask*255).astype(np.uint8), M, (d, d), flags=cv2.INTER_LINEAR) > 127; out = []
    for j, y in enumerate(np.arange(st/2, d-1, st)):
        q = np.flatnonzero(np.diff(np.r_[0, R[int(y)].astype(np.int8), 0]))
        for a, b in zip(q[::2], q[1::2]):
            if b-a < 2: continue
            n = max(1, math.ceil((b-a)/lmax)); L = (b-a)/n; cuts = [a]+[a+L*(k+((j%3)/3-.33 if n > 1 else 0)) for k in range(1, n)]+[b]
            for u, v in zip(cuts, cuts[1:]):
                e = r.normal(0, jit, 3); p = I@np.array([[u+e[0], v+e[1]], [y+e[2], y+e[2]], [1, 1]]); out.append((p[0, 0], p[1, 0], p[0, 1], p[1, 1]))
    return out
class Sprite:   # rgba (premultiplied), the order each stitch was sewn in (0..1), its shadow, and the needle's path
    def __init__(s, w, h, S, tk):
        s.w, s.h = w, h; c = np.zeros((h, w, 3), f32); a = np.zeros((h, w), f32); o = np.ones((h, w), f32)*9; r = np.random.default_rng(len(S)); n = max(1, len(S)); s.path = [(q[2], q[3]) for q, _ in S] or [(0, 0)]
        for k, (q, col) in enumerate(S):
            p = [(int(q[0]*8), int(q[1]*8)), (int(q[2]*8), int(q[3]*8))]; dx, dy = q[2]-q[0], q[3]-q[1]; l = math.hypot(dx, dy)+1e-6; nx, ny = -dy/l, dx/l
            if ny > 0: nx, ny = -nx, -ny   # the light comes from above
            col = col*r.uniform(.90, 1.08); f = lambda k_, o_=0: tuple(float(min(1, v*k_+o_)) for v in col); sh = lambda d, t0=0, t1=1: [(int((q[0]+dx*t0+nx*d)*8), int((q[1]+dy*t0+ny*d)*8)), (int((q[0]+dx*t1+nx*d)*8), int((q[1]+dy*t1+ny*d)*8))]
            cv2.line(c, *sh(-.9), f(.45), tk+1, cv2.LINE_AA, 3); cv2.line(c, *p, f(.86), tk-1, cv2.LINE_AA, 3); cv2.line(c, *sh(tk*.22, .12, .88), f(1.06, .10), 1, cv2.LINE_AA, 3); cv2.line(a, *p, 1., tk+1, cv2.LINE_AA, 3); cv2.line(o, *p, k/n, tk+2, cv2.LINE_8, 3)
        s.c, s.a, s.o = c, np.clip(a, 0, 1), o
def sprite_from(parts, w, h, tk): return Sprite(w, h, [(q, col) for m, col, ang, st, lm, r, j in parts for q in rows(m, ang, st, lm, r, j)], tk)
@lru_cache(None)
def word(s, z, col, v, it=False, ang=None, tk=None, bold=0):
    f = ImageFont.truetype(FN % ('italic' if it else 'normal'), z); x0, y0, x1, y1 = f.getbbox(s, stroke_width=2+bold); P = 14; w, h = x1-x0+2*P, y1-y0+2*P; parts = []; r = np.random.default_rng(v+7*len(s)); x = 0; tk = tk or (4 if z > 95 else 3)
    for i, ch in enumerate(s):       # letter by letter, left to right, as a hand would
        m = Image.new('L', (w, h)); ImageDraw.Draw(m).text((P-x0+f.getlength(s[:i]), P-y0), ch, font=f, fill=255, stroke_width=(2 if z > 95 else 1)+bold); parts.append((np.asarray(m, f32)/255, hx(col), ang if ang is not None else 14+v*2, tk*.80, max(34, z*.19), r, .5))
    return sprite_from(parts, w, h, tk)
@lru_cache(None)
def poly(kind, z, col, v, ang=20, tk=4, lm=30):
    w = h = 2*z+20; m = Image.new('L', (w*2, h*2)); d = ImageDraw.Draw(m); c = w; q = 2*z
    if kind == 'disc': d.ellipse((c-q, c-q, c+q, c+q), fill=255)
    if kind == 'ring': d.ellipse((c-q, c-q, c+q, c+q), fill=255); i = q-68; d.ellipse((c-i, c-i, c+i, c+i), fill=0)
    if kind == 'tube': m2 = Image.new('L', (w*2, h*2)); ImageDraw.Draw(m2).rounded_rectangle((c-q, c-q*.86, c+q, c+q*.86), q*.42, fill=255); m = m2.rotate(3.5, resample=Image.BICUBIC)
    if kind == 'star': d.polygon([(c+q*(1 if k%2 == 0 else .42)*math.sin(k*math.pi/5), c-q*(1 if k%2 == 0 else .42)*math.cos(k*math.pi/5)) for k in range(10)], fill=255)
    return sprite_from([(np.asarray(m.resize((w, h), Image.LANCZOS), f32)/255, hx(col), ang+v*2, tk*.8, lm, np.random.default_rng(v), .8)], w, h, tk)
@lru_cache(None)
def oval(w, h, v):     # the badge: navy field, gold satin rim sewn round
    M = 24; r = np.random.default_rng(v); m = np.zeros((h+2*M, w+2*M), f32); cv2.ellipse(m, (w//2+M, h//2+M), (w//2-8, h//2-8), 0, 0, 360, 1., -1); S = [(q, hx('7A1F24')) for q in rows(m, 24+v*2, 3.2, 30, r, .7)]
    for k in range(int(w*1.15)): a = k/int(w*1.15)*6.2832-1.57; e = r.normal(0, .7, 2); S.append(((w/2+M+(w/2-17+e[0])*math.cos(a), h/2+M+(h/2-17+e[0])*math.sin(a), w/2+M+(w/2+11+e[1])*math.cos(a+.012), h/2+M+(h/2+11+e[1])*math.sin(a+.012)), hx(GOLD)))
    return Sprite(w+2*M, h+2*M, S, 4)
@lru_cache(None)
def dashes(pts, col, v, ln=26, gap=13, tk=6):    # running stitch along a path
    P = np.array(pts, f32); x0, y0 = P.min(0)-14; P = P-(x0, y0); r = np.random.default_rng(v+3); S = []; d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; g = lambda u: (np.interp(u, d, P[:, 0]), np.interp(u, d, P[:, 1])); u = 0
    while u < d[-1]-6: a, b = g(u+r.normal(0, 1)), g(min(d[-1], u+ln)+r.normal(0, 1)); S.append(((*a, *b), hx(col))); u += ln+gap
    s = Sprite(int(P[:, 0].max())+28, int(P[:, 1].max())+28, S, tk); s.at = (x0, y0); return s
@lru_cache(None)
def tv(w, v):
    i = Image.open(ROOT+'assets/props/ep019_tv.png').convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda p: 255*(p > 20)).getbbox()); h0 = int(i.height*w/i.width); a = np.asarray(i.resize((w, h0), Image.LANCZOS), f32)/255; a = cv2.copyMakeBorder(a, 12, 12, 12, 12, cv2.BORDER_CONSTANT)
    h, w2 = a.shape[:2]; al = (cv2.dilate(a[..., 3], np.ones((3, 3))) > .45); sm = cv2.medianBlur((a[..., :3]*255).astype(np.uint8), 7).astype(f32)/255; L = sm@np.array([.3, .59, .11], f32); pal = np.stack([hx(c) for c in ('2A1A1C', '8E2F24', 'CF4A2D', 'EC8A45', 'F4DDB0')])
    q = np.clip(np.digitize(L, np.quantile(L[al], [.16, .42, .70, .92])), 0, 4); q = cv2.medianBlur(q.astype(np.uint8), 9); parts = []; r = np.random.default_rng(v)
    for k, an in enumerate((70, 62, -28, 34, 8)): parts.append((((q == k) & al).astype(f32), pal[k], an+v*2, 3.2, 20, r, .6))
    return sprite_from(parts, w2, h, 4)
@lru_cache(None)
def label(k):        # a woven garment label: crisp words, folded ends, two rows of stitches
    t = np.asarray(Image.open(f'txt/lab_{k}.png').convert('RGBA'), f32)/255; h, w = t.shape[:2]; r = np.random.default_rng(w); Y, X = np.mgrid[0:h, 0:w]; b = hx('EFE4CB')*(.95+.035*np.sin(Y*2.1)[..., None]+.02*np.sin(X*2.1)[..., None]+r.normal(0, .012, (h, w, 1))); b = b.astype(f32)
    ed = np.minimum(X, w-1-X); b *= (.86+.14*np.clip(ed/9, 0, 1))[..., None]; b = b*(1-t[..., 3:])+t[..., :3]*t[..., 3:]; s = Sprite(w, h, [], 3); a = np.ones((h, w), f32); b = np.ascontiguousarray(b)
    for x in (14, w-15):
        for y in range(5, h-6, 13): cv2.line(b, (x+1, y+1), (x+1, y+8), (.35, .1, .1), 3, cv2.LINE_AA); cv2.line(b, (x, y), (x, y+7), tuple(map(float, hx(RED))), 3, cv2.LINE_AA)
    s.c, s.a, s.o = b, a, np.zeros((h, w), f32); s.path = [(0, 0)]; return s

# ---------------------------------------------------------------- the cloth
@lru_cache(None)
def denim():
    r = np.random.default_rng(2); T = r.normal(0, 1, (H, W)).astype(f32); warp = cv2.GaussianBlur(np.hstack([T]*3), (1, 41), 9)[:, W:2*W]; weft = cv2.GaussianBlur(np.hstack([T[::-1]]*3), (31, 1), 7)[:, W:2*W]; tw = np.sin((xx+yy*1.0)*2*np.pi/6)       # period divides 1080, so the cloth runs on from scene to scene
    k = 1+.085*tw+.13*warp/warp.std()*.5+.10*weft/weft.std()*.5; g = np.hstack([cv2.resize(r.random((9, 5)).astype(f32), (W, H), interpolation=cv2.INTER_CUBIC)]*3); g = blur(g, 60)[:, W:2*W]
    return np.clip(hx('2A3863')*(k*(.90+.22*g))[..., None]+(.028*(tw > .75)*(warp > 0))[..., None], 0, 1).astype(f32)
def put(im, s, x, y, lo=0., hi=1.1, burn=0., pop=1.):
    """Sew sprite s (top-left x, y) where lo <= order < hi."""
    x, y = int(round(x)), int(round(y)); X0, Y0, X1, Y1 = max(0, x), max(0, y), min(W, x+s.w), min(H, y+s.h)
    if X1 <= X0 or Y1 <= Y0: return
    q = (slice(Y0-y, Y1-y), slice(X0-x, X1-x)); m = s.a[q]*((s.o[q] >= lo) & (s.o[q] < hi)); d = (slice(Y0, Y1), slice(X0, X1)); r = im[d]
    if burn: m = s.a[q]
    sh = np.roll(blur(m, 5), (6, 5), (0, 1)); r *= 1-.42*sh[..., None]
    r *= 1-m[..., None]; r += np.clip(s.c[q], 0, 1)*m[..., None]

# ---------------------------------------------------------------- items: what is sewn, where, when
class It:
    def __init__(s, get, cx, cy, t0=-9, d=.6, out=9e9, od=.5, needle=False, rot=0, kind='sew', n=VAR): s.get, s.cx, s.cy, s.t0, s.d, s.out, s.od, s.needle, s.kind, s.n = get, cx, cy, t0, d, out, od, needle, kind, n
    def pos(s, sp): return sp.at if hasattr(sp, 'at') else (s.cx-sp.w/2, s.cy-sp.h/2)
    def state(s, t):
        if t < s.t0 or t >= s.out+s.od: return None
        if s.kind == 'lab': return (round(1-(1-lin(t, s.t0, s.t0+.2))**3, 3),)
        return (round(lin(t, s.out, s.out+s.od), 3) if t >= s.out else 0., 1.1 if t >= s.t0+s.d else round(lin(t, s.t0, s.t0+s.d), 3))
    def draw(s, im, st, v):
        sp = s.get(v%s.n); x, y = s.pos(sp)
        if s.kind == 'lab':
            p = st[0]
            if p >= 1: return put(im, sp, x, y)
            k = im[max(0, int(y)-60):int(y)+sp.h+60].copy(); put(im, sp, x, y-46*(1-p)); im[max(0, int(y)-60):int(y)+sp.h+60] = k*(1-p)+im[max(0, int(y)-60):int(y)+sp.h+60]*p; return
        put(im, sp, x, y, st[0], st[1])
WD = lambda s, z, col, cx, cy, t0=-9, d=.6, out=9e9, od=.5, needle=False, it=False, bold=0: It(lambda v: word(s, z, col, v, it, None, None, bold), cx, cy, t0, d, out, od, needle)
LB = lambda k, cx, cy, t0=-9, out=9e9: It(lambda v: label(k), cx, cy, t0, .2, out, .01, kind='lab', n=1)
DS = lambda pts, col, t0, d, tk=6, ln=26, gap=13, needle=False: It(lambda v: dashes(tuple(pts), col, v, ln, gap, tk), 0, 0, t0, d, needle=needle)
box = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)]
CX, CY, RR = 606, 560, 262
clock = lambda k, r=RR, cx=CX, cy=CY: (cx+r*math.sin(k*math.pi/6), cy-r*math.cos(k*math.pi/6))
def mark(k, col, t0, d=.1, r0=RR-22, r1=RR+22, cx=CX, cy=CY, tk=11, out=9e9): (a, b), (c, e) = clock(k, r0, cx, cy), clock(k, r1, cx, cy); return It(lambda v: dashes(((a, b), (c, e)), col, v, 200, 10, tk), 0, 0, t0, d, out, .01)
SCR = (-72, 34); TW = 400      # the tube's centre, from the set's centre; the set's width
def tvs(cx, cy, t0, d, nums):  # the set, then what its tube says: [(t, word, size, colour)]
    o = [It(lambda v: tv(TW, v), cx, cy, t0, d), It(lambda v: poly('tube', 98, '18213D', v, 4, 4, 34), cx+SCR[0], cy+SCR[1], t0+d*.55, d*.5)]; e = [n[0] for n in nums[1:]]+[9e9]
    return o+[WD(w, z, c, cx+SCR[0], cy+SCR[1], t, .001, u, .001) for (t, w, z, c), u in zip(nums, e)]
SLIDE = .44; S = []   # (start, items, noir)
L1, L2, L3, L4, L5, L6, L7, L8 = (LN[k]['start'] for k in range(1, 9)); OFF, END = 26.72, 43.3; t65a, t65 = at(1, '$65'), at(6, '$65')
S.append((-1, [LB('stmt', 480, 232), WD('NO', 310, RED, 480, 424, out=4.80, od=.62), WD('INTEREST', 158, CREAM, 480, 656), WD('if paid in full', 82, GOLD, 636, 800, at(1, 'if'), 1.1, needle=True),
    WD('$65', 310, RED, 480, 424, 5.12, .86, needle=True), LB('cfpb', 640, 912, t65a+.25)], 0))
S.append((L2, [It(lambda v: poly('disc', 224, GOLD, v), CX, CY)]+tvs(CX, CY-8, at(2, 'new')-.25, .62, [(99, '', 9, RED)])+[LB('t400', 770, 908, at(2, 'card')), LB('t25', 640, 1018, at(2, 'pay'))]
    +[mark(k, CREAM, at(2, 'pay')+.10*(k-1)) for k in range(1, 13)]+[It(lambda v: poly('disc', 84, GREEN, v, -20), 640, 1152, at(2, 'responsible'), .26), It(lambda v: poly('star', 56, GOLD, v, 60), 640, 1152, at(2, 'responsible')+.22, .22)], 0))
S.append((L3, [LB('noif', 480, 300), WD('paid in full', 142, CREAM, 480, 418, -9), DS(box(82, 338, 884, 502), RED, L3+.05, .5, 7), LB('all', 640, 640, at(3, 'all')), WD('$400', 200, GREEN, 640, 762, at(3, 'all')+.04, .6, needle=True), LB('within', 640, 922, at(3, 'within')), WD('12 months', 104, CREAM, 640, 1024, at(3, '12')-.12, .55), DS([(420, 1108), (862, 1108)], RED, at(3, 'months'), .4, 7)], 0))
tb, td = at(4, 'back'), at(4, 'bought'); arc = tuple(clock(12-11*u/40, RR+52) for u in range(41))
S.append((L4, [It(lambda v: poly('disc', 224, GOLD, v), CX, CY)]+tvs(CX, CY-8, -9, .1, [(-9, '12', 100, CREAM)]+[(tb+(td-tb)*k/11, str(12-k), 100, CREAM) for k in range(1, 12)])+[mark(k, CREAM, -9) for k in range(1, 13)]
    +[mark(12-k, RED, tb+(td-tb)*k/11, .06) for k in range(12)]+[DS(arc, RED, tb-.1, td-tb+.12, 8, 30, 10, needle=True), LB('left', 640, 980, at(4, 'unpaid')), LB('day1', 640, 1142, td)], 0))
bal = [400-25*k for k in range(12)]; cum = [round(65*sum(bal[:k+1])/sum(bal)) for k in range(12)]; c0, c1 = at(5, 'year'), at(5, 'owed'); ct = [c0+(c1-c0)*k/11 for k in range(12)]
S.append((L5, [It(lambda v: poly('disc', 224, GOLD, v), CX, CY)]+tvs(CX, CY-8, -9, .1, [(-9, '0', 100, CREAM)]+[(ct[k], str(k+1), 100, CREAM) for k in range(12)])+[mark(k, CREAM, -9) for k in range(1, 13)]+[mark(k+1, RED, ct[k], .08) for k in range(12)]
    +[WD(f'${c}', 150, RED, 640, 984, ct[k], .001, ct[k+1] if k < 11 else 9e9, .01) for k, c in enumerate(cum)]+[LB('rec', 640, 1118, L5+.1, c1), LB('nyc', 640, 1098, c1), LB('sofar', 640, 1194, at(5, 'patient'))], 0))
S.append((OFF, [LB('cfpb', 640, 262, at(6, "regulator's"), at(6, 'a')+.2), LB('over', 640, 262, at(6, 'a')+.2), WD('$100', 130, CREAM, 640, 366, at(6, '$100')-.12, .5), WD('$65', 300, RED, 604, 600, t65-.62, .74, needle=True), LB('back', 640, 822, t65+.1), DS(box(308, 468, 896, 730), GOLD, at(6, "year's")-.05, .6, 7)]
    +[It(lambda v, k=k: dashes(((452+k*35, 906), (452+k*35, 956)), RED, v, 200, 10, 11), 0, 0, at(6, 'whole')+.075*k, .06) for k in range(12)]+[LB('terms', 640, 1040, at(6, 'example')-.1)], 1))
B0, B1 = at(7, 'loan')+.10, at(7, 'loan')+1.18; tt = at(7, 'timer'); KX, KY, KR = 650, 930, 150
S.append((L7, [WD('A free loan.', 146, CREAM, 480, 420, at(7, 'never')-.1, .75, needle=True, it=True, out=B0, od=B1-B0), WD('Interest', 176, RED, 480, 400, at(7, 'interest')+.12, .5, it=True), WD('on a timer.', 146, RED, 480, 580, at(7, 'on')-.12, .55, it=True), It(lambda v: poly('disc', KR-32, GOLD, v), KX, KY)]
    +[mark(k, CREAM, -9, .1, KR-16, KR+14, KX, KY, 9) for k in range(1, 13)]+[mark(k, RED, at(7, 'it')+(tt-at(7, 'it'))*k/12, .06, KR-16, KR+14, KX, KY, 9) for k in range(1, 13)], 1))
te, tm, to = at(8, 'early'), at(8, 'minimum'), at(8, 'otherwise')
S.append((L8, [LB('ends', 480, 290), WD('Month 12', 170, CREAM, 480, 410), DS(box(82, 322, 882, 506), RED, at(8, 'end'), .5, 7), LB('bal', 640, 640), WD('$100', 190, CREAM, 640, 762, out=at(8, 'all'), od=.42), WD('$0', 190, GREEN, 640, 762, te-.1, .4, needle=True),
    LB('min', 640, 924, at(8, 'not')), LB('few', 640, 996, tm), WD('$65', 170, RED, 640, 1130, to, 1.3, needle=True)], 0))
S.append((END, [It(lambda v: oval(520, 700, v), 540, 650), WD('EXHIBIT B', 128, RED, 540, 1130, 43.54, .001, bold=1)], 0))
VERDICT = S[6][1][0]

# ---------------------------------------------------------------- light, him, the needle
def cut(w): i = Image.open(ROOT+'assets/props/mascot_bust.png').convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda p: 255*(p > 20)).getbbox()); i = i.resize((w, int(i.height*w/i.width)), Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT); return np.asarray(i, f32)/255
BW = 338; BU = cut(BW); BX, BY = 22, 1262-BU.shape[0]; BE = cut(372); EX, EY = 540-186, 650-BE.shape[0]//2+4
def tip(b): a = b[..., 3]; h, w = a.shape; y0, y1 = int(h*.30), int(h*.45); ys, xs = np.where(a[y0:y1] > .6); k = xs.argmax(); return int(xs[k])-4, int(ys[k])+y0
TIP = tip(BU); TIPE = tip(BE); TX, TY = BX+TIP[0], BY+TIP[1]
DAY = (np.clip(1.16-.62*np.hypot((xx-430)/900, (yy-640)/1150)**1.7, .30, 1.2))[..., None]*np.array([1.10, 1.0, .88], f32)
NOIR = (.10+1.12*np.exp(-((xx-560)/430)**2-((yy-600)/430)**2)+.30*np.exp(-((xx-200)/260)**2-((yy-960)/330)**2))[..., None]*np.array([1.05, .98, .90], f32)
NOIR7 = (.12+1.10*np.exp(-((xx-500)/470)**2-((yy-480)/330)**2)+.70*np.exp(-((xx-600)/330)**2-((yy-960)/300)**2)+.30*np.exp(-((xx-200)/260)**2-((yy-960)/330)**2))[..., None]*np.array([1.05, .98, .90], f32)
BAND = (.34+.66*(1-np.exp(-((yy-1345)/95)**2)*.75))[..., None]   # the cloth dims behind the captions
def glow(X, Y, s): return np.exp(-((xx-X)**2+(yy-Y)**2)/(2*s*s))
G0 = (.55*glow(TX+30, TY-40, 420)+.60*glow(TX+30, TY-40, 210))[..., None]*np.array([1.25, .78, .42], f32); GT = glow(TX, TY, 60)
def light(t):
    if t < 5.2:       # the match finds the evidence, then the lamp comes up
        fl = 1.75*lin(t, .0, .10)*math.exp(-max(0, t-.16)*2.6)+.55*math.exp(-max(0, t-.2)*.5)*lin(t, 0, .1); k = .50+.50*ease(t, .35, 1.7); return DAY*k+G0*fl*(.94+.06*math.sin(t*39))
    if OFF <= t < LN[6]['start']: return DAY*.02+G0*.34
    if LN[6]['start'] <= t < L7: k = .62+.38*ease(t, LN[6]['start'], LN[6]['start']+.18)-.12*math.exp(-((t-LN[6]['start']-.12)/.03)**2); return NOIR*k*(1+.18*ease(t, t65-.1, t65+.2))
    if L7 <= t < L8: k = ease(t, L7-.2, L7+.3); return NOIR*(1-k)+NOIR7*k
    if L8 <= t < L8+.5: k = ease(t, L8, L8+.4); return NOIR7*(1-k)+DAY*k
    return DAY
def over(im, s, X, Y, a=1.):
    h, w = s.shape[:2]; x0, y0, x1, y1 = max(0, X), max(0, Y), min(W, X+w), min(H, Y+h); q = s[y0-Y:y1-Y, x0-X:x1-X]; m = q[..., 3:]*a; r = im[y0:y1, x0:x1]; r *= 1-m; r += q[..., :3]*m
def shadow(im, al, X, Y, s, k):
    p = int(s*3); a = blur(cv2.copyMakeBorder(al, p, p, p, p, cv2.BORDER_CONSTANT), s); over(im, np.dstack([np.zeros(a.shape+(3,), f32), a*k]), X-p, Y-p)
def puffs(t, X, Y, amt):
    a = np.zeros((H//4, W//4), f32)
    for k in range(22):
        u = (t*.34+k/22) % 1; r = (4+u*30)/4; x = (X+14+u*46*math.sin(u*5+k*.23+t*.35)+u*22)/4; y = (Y-u*330)/4; x0, x1, y0, y1 = int(max(0, x-3*r)), int(min(W//4, x+3*r+1)), int(max(0, y-3*r)), int(min(H//4, y+3*r+1))
        if x1 > x0 and y1 > y0: a[y0:y1, x0:x1] += np.exp(-((xx[y0:y1, x0:x1]-x)**2+(yy[y0:y1, x0:x1]-y)**2)/(2*r*r))*(1-u)**1.4*min(1, u*9)*.17
    return cv2.resize(np.clip(a, 0, .4), (W, H), interpolation=cv2.INTER_LINEAR)*amt
def him(im, t, b, X, Y, tp, L):
    h, w = b.shape[:2]; al = b[..., 3]; shadow(im, al, X+24, Y+30, 26, .50); shadow(im, al, X+9, Y+12, 8, .50)
    l = blur(L[Y:Y+h, X:X+w].astype(f32), 25); l = l*.55+l.max(2, keepdims=True)*.45; lum = b[..., :3]@np.array([.3, .59, .11], f32); c = b[..., :3]*.68+(lum[..., None]*np.array([1.03, 1., .94], f32))*.32; c = c*np.clip(l+.10, 0, 1.25)
    g = np.clip((xx[:h, :w]-w*.52)/(w*.42), 0, 1)**1.5*.26; c = np.clip(c+(g*(.25+lum))[..., None]*np.array([.95, .60, .16], f32)*.75, 0, 1); over(im, np.dstack([c, al]), X, Y)
    x, y = X+tp[0], Y+tp[1]; e = .75+.18*math.sin(t*9.1)+.07*math.sin(t*23.7)+1.0*math.exp(-((t-27.5)/.25)**2)+2.2*lin(t, 0, .07)*math.exp(-max(0, t-.1)*3)
    x0, y0, x1, y1 = max(0, x-340), max(0, y-340), min(W, x+340), min(H, y+340); d2 = (xx[y0:y1, x0:x1]-x)**2+(yy[y0:y1, x0:x1]-y)**2; q = np.exp(-d2/49)*1.3+np.exp(-d2/900)*.55+np.exp(-d2/13225)*.13
    s = puffs(t, x, y, .75*lin(t, .3, 1.2))[..., None]; im *= 1-s; im += s*np.array([.80, .79, .80], f32)*np.clip(L.mean(2, keepdims=True)+.12, 0, 1); r = im[y0:y1, x0:x1]; r[:] = 1-(1-np.clip(r, 0, 1))*(1-np.clip(q*e, 0, 1)[..., None]*np.array([1, .52, .18], f32))
@lru_cache(None)
def needle():      # steel, seen from above right; its point is at (12, 236)
    m = Image.new('RGBA', (176*4, 250*4)); d = ImageDraw.Draw(m); P = lambda *q: [(x*4, y*4) for x, y in q]
    d.polygon(P((12, 238), (17, 218), (142, 22), (152, 12), (158, 15), (157, 26), (28, 226)), fill=(176, 184, 196, 255)); d.line(P((20, 222), (148, 20)), fill=(250, 252, 255, 255), width=9); d.line(P((137, 44), (150, 24)), fill=(40, 44, 60, 255), width=12); return np.asarray(m.resize((176, 250), Image.LANCZOS), f32)/255
def thread(im, p, col, tk=6):
    x = np.array(p); x0, y0 = (np.clip(x.min(0)-30, 0, None)).astype(int); x1, y1 = np.minimum(x.max(0)+31, (W, H)).astype(int)
    if x1 <= x0 or y1 <= y0: return
    m = np.zeros((y1-y0, x1-x0), f32); q = [np.int32((x-(x0, y0))*8)]; cv2.polylines(m, q, False, 1., tk, cv2.LINE_AA, 3); r = im[y0:y1, x0:x1]; r *= 1-.45*np.roll(blur(m, 5), (12, 9), (0, 1))[..., None]; r *= 1-m[..., None]; r += m[..., None]*hx(col)*.88
    h = np.zeros_like(m); cv2.polylines(h, [np.int32((x-(x0+1, y0+1.5))*8)], False, .35, 1, cv2.LINE_AA, 3); r += h[..., None]
def sewing(im, t, ox, items, v):
    for e in items:
        if not e.needle or not (e.t0 <= t < e.t0+e.d+.16): continue
        sp = e.get(v%e.n); x, y = e.pos(sp); u = lin(t, e.t0, e.t0+e.d); n = len(sp.path); px, py = sp.path[min(n-1, int(u*n))]; px, py = px+x+ox, py+y; k = int(t*FPS)
        px0, py0 = sp.path[max(0, min(n-1, int(max(0, u-.04)*n)))]; up = (14 if k%4 < 2 else 44)+260*lin(t, e.t0+e.d, e.t0+e.d+.16)**2; nx, ny = px-12+up*.5, py-236-up*.8; ex, ey = nx+146, ny+30
        c = {id(VERDICT): CREAM}.get(id(e), RED if e.get(0).c.sum() and e not in GOLDS else GOLD); c = GREEN if e in GREENS else c
        a = np.array((px0+x+ox, py0+y)); b = np.array((ex, ey)); mid = (a+b)/2+np.array((70+20*math.sin(t*7), 120)); thread(im, [(1-s)**2*a+2*s*(1-s)*mid+s*s*b for s in np.linspace(0, 1, 26)], c)
        N = needle(); shadow(im, N[..., 3], int(nx)+20, int(ny)+26, 7, .40); over(im, N, int(nx), int(ny))
GOLDS = [S[0][1][3]]; GREENS = [S[2][1][4], S[7][1][5]]

# ---------------------------------------------------------------- frames
_c = {}
def scene(i, t, v):
    items = S[i][1]; st = tuple(e.state(t) for e in items); c = _c.setdefault((i, v), {})
    if c.get('st') == st: return c['im']
    p = c.get('pre'); m = 0; settled = lambda e, q: q is not None and (q == (1.,) or (q[0] == 0 and q[1] > 1))
    while m < len(st) and (settled(items[m], st[m])): m += 1
    n, im = (p[0], p[1].copy()) if p and p[0] <= m and p[2] == st[:p[0]] else (0, denim().copy())
    for j in range(n, len(st)):
        if j == m and m > n: c['pre'] = (m, im.copy(), st[:m])
        if st[j] is not None: items[j].draw(im, st[j], v)
    c['st'], c['im'] = st, im
    for k in list(_c):
        if k[0] < i-1: del _c[k]
    return im
def burnt(im, t):       # rules S10: the verdict burns to ash, left to right; on cloth it leaves a scorch
    if not (B0 <= t < L8): return
    sp = VERDICT.get(0); x, y = map(int, VERDICT.pos(sp)); u = lin(t, B0, B1); fx = x+(sp.w+120)*u-40; X = xx[y-60:y+sp.h+60, :]; Y = yy[y-60:y+sp.h+60, :]; r = im[y-60:y+sp.h+60, :]; wob = 13*np.sin(Y*.06+2)+8*np.sin(Y*.17+t*9); front = X-(fx+wob)
    al = np.zeros(X.shape, f32); al[60:60+sp.h, x:x+sp.w] = sp.a; sc = blur(cv2.dilate(al, np.ones((5, 5))), 4)*(front < 0)*(1-.75*ease(t, B1-.2, B1+.4)); r *= 1-.62*sc[..., None]*np.array([.7, .95, 1.1], f32); return sp, al, front, u
def flame(im, q, t):
    if not q or q[3] >= 1: return
    sp, al, front, u = q; y = int(VERDICT.pos(sp)[1])-60; a = np.exp(-(front/7)**2)*(blur(al, 5) > .06); f = .85+.15*math.sin(t*31); up = np.zeros_like(a)
    for j in range(8): up += np.roll(blur(a, 3+j*2.2), (-9*j, int(5*math.sin(t*17+j*1.3))), (0, 1))*(1-j/8)*.8
    g = np.dstack([np.clip(f*(a*c0+up*c1+blur(a, 26)*c2), 0, 1) for c0, c1, c2 in ((1.5, 1., 2.6), (1.1, .5, 1.0), (.5, .12, .22))]); r = im[y:y+al.shape[0]]; r[:] = 1-(1-np.clip(r, 0, 1))*(1-g); R = np.random.default_rng(77)
    for s0, s1, s2, s3 in R.random((34, 4)):
        w = t-(B0+s0*(B1-B0))
        if 0 < w < .8: cv2.circle(im, (int(80+800*s0+50*w*(s2-.3)+8*math.sin(w*14+s3*6)), int(420-150*w-130*s2*w)), 2 if s1 > .4 else 3, (1-.3*w, .62*(1-w), .2*(1-w)), -1, cv2.LINE_AA)
def hand(im, t, ox):    # the clock's hand is her needle
    if not (L7 <= t < L8+.3): return
    a = math.pi*2*ease(t, L7, at(7, 'it'))*0+math.pi/6*(12*lin(t, at(7, 'it'), tt)); a = round(a/(math.pi/6)*2)/2*math.pi/6; p0 = np.array((KX+ox-34*math.sin(a), KY+34*math.cos(a))); p1 = np.array((KX+ox+122*math.sin(a), KY-122*math.cos(a))); n = np.array((math.cos(a), math.sin(a)))
    m = np.zeros((H, W), f32); q = np.int32(np.array([p0+n*4.5, p0-n*4.5, p1-n*.6, p1+n*.6])*8); cv2.fillPoly(m, [q], 1., cv2.LINE_AA, 3); im *= 1-.5*np.roll(blur(m, 6), (10, 8), (0, 1))[..., None]; im *= 1-m[..., None]; im += m[..., None]*np.array([.80, .83, .88], f32)
CAPS = json.load(open('caps.json'))
@lru_cache(None)
def cap(i): return np.asarray(Image.open(f'txt/cap{i}.png').convert('RGBA'), f32)/255
def captions(im, t):
    for c in CAPS:
        if c['start'] <= t+1e-6 < c['end']:
            for w in c['w']:
                p = lin(t, w['t']-.03, w['t']+.12)
                if p > 0: p = 1-(1-p)**3; x0, x1 = round(w['b'][0]), round(w['b'][2]); q = cap(c['i'])[:, x0:x1]; s = blur(np.pad(q[..., 3], 14), 6); over(im, np.dstack([np.zeros(s.shape+(3,), f32), s*.55*p]), x0-14, 1282-12+int(18*(1-p))); over(im, q, x0, 1282+int(18*(1-p)), p)
PUNCH = [(5.95, .018), (at(2, 'responsible')+.1, .02), (at(3, 'all'), .012), (td, .018), (at(5, 'patient'), .022), (t65+.08, .026), (tt, .02), (te, .014), (43.54, .03)]
def render(f):
    t = f/FPS; v = (f//6) % VAR; i = max(k for k, s in enumerate(S) if s[0] <= t); a = S[i][0]; L = light(t); nx = S[i+1][0] if i+1 < len(S) else 99
    hard = i in (5, 8); u = 1 if hard or i == 0 else ease(t, a, a+SLIDE); cur = scene(i, t, v)
    if u < 1: d = int(round(W*(1-u))); prev = scene(i-1, a-1e-4 if False else t, v) if True else None; im = np.hstack([prev[:, W-d:], cur[:, :W-d]]) if d else cur.copy(); ox = d
    else: im = cur.copy(); ox = 0
    sewing(im, t, ox, S[i][1], v)
    q = burnt(im, t) if i == 6 else None
    if i in (6, 7): hand(im, t, ox if i == 6 else ox-W)
    im *= L*BAND; flame(im, q, t)
    if i == 8:
        if t < 43.54: im *= .55+.45*lin(t, END, 43.54)
        him(im, t, BE, EX, EY, TIPE, L)
    else: him(im, t, BU, BX, BY, TIP, L)
    np.clip(im, 0, 1, im); z = 1+.012*lin(t, a, min(nx, a+6))+sum(k*math.exp(-max(0, t-p)*5)*(t >= p)*min(1, (t-p)/.05+.2) for p, k in PUNCH)
    if z > 1.0005: im = cv2.warpAffine(im, cv2.getRotationMatrix2D((480, 640), 0, z), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    captions(im, t)
    if t > 45.55: im *= 1-lin(t, 45.55, 45.86)
    im = im+cv2.resize(np.random.default_rng(f).normal(0, .010, (H//2, W//2)).astype(f32), (W, H))[..., None]; return (np.clip(im, 0, 1)*255+.5).astype(np.uint8)
if __name__ == '__main__':
    cv2.setNumThreads(1)
    if sys.argv[1] == 'still':
        from concurrent.futures import ProcessPoolExecutor
        ts = [float(x) for x in sys.argv[2].split(',')]
        with ProcessPoolExecutor(4) as ex: F = list(ex.map(render, [int(round(x*FPS)) for x in ts]))
        n = min(len(F), int(sys.argv[3]) if len(sys.argv) > 3 else 6); k = 2400//n; F = [cv2.resize(x, (k, k*16//9), interpolation=cv2.INTER_AREA) for x in F]; F += [np.zeros_like(F[0])]*(-len(F) % n); Image.fromarray(np.vstack([np.hstack(F[a:a+n]) for a in range(0, len(F), n)])).save('sheet.png')
    else:
        a, b, o = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', o], stdin=subprocess.PIPE)
        for f in range(a, b): p.stdin.write(render(f).tobytes())
        p.stdin.close(); sys.exit(p.wait())
