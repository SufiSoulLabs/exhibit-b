"""Embroidery, second try: the first 11.6 s only. The promise is sewn on the outside of the cloth; the terms are in the lining.
   Run from episodes/ep019/build/exp4 after build.sh:  python3 $D/lining/lining.py still 1,5.2,6.2 [n]  |  go A B out.mp4"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from reel import *
import reel as R_
INK, LINEN, BAIZE, SATIN = '1B2745', 'E4D7BA', '3C6B52', 'A62A2B'
END_ = 11.6; SX = 520; T_RIP, T_OPEN, T_NEXT = 4.76, t65a-.16, L2-.10

@lru_cache(None)
def cloth(col, amp=1., sat=0):
    r = np.random.default_rng(5); T = r.normal(0, 1, (H, W)).astype(f32); warp = cv2.GaussianBlur(T, (1, 61), 14); weft = cv2.GaussianBlur(T[::-1], (61, 1), 14); warp, weft = warp/warp.std(), weft/weft.std()
    g = blur(cv2.resize(r.random((8, 5)).astype(f32), (W, H), interpolation=cv2.INTER_CUBIC), 60)
    if sat:   # satin: a smooth face with long soft folds falling from the top
        f = np.sin(xx/74+1.5*np.sin(yy/520)+.6)*.5+np.sin(xx/31+yy/600)*.18; k = .84+.20*f+.02*warp+.10*g
        return np.clip(hx(col)*k[..., None]+(.10*np.clip(f, 0, 1)**3)[..., None], 0, 1).astype(f32)
    weave = np.sin(xx*2*np.pi/5)*np.sin(yy*2*np.pi/5); k = 1+amp*(.030*weave+.035*warp+.035*weft)+.10*(g-.5); return np.clip(hx(col)*k[..., None], 0, 1).astype(f32)
def seam(im):     # the closed seam: a groove with a row of small stitches on each side
    d = np.abs(xx-SX); im *= (1-.34*np.exp(-(d/2.6)**2)-.10*np.exp(-(d/16)**2))[..., None]
    for s in (-20, 20):
        for y in range(6, H, 27): cv2.line(im, (SX+s+1, y+1), (SX+s+1, y+15), tuple(map(float, hx('8E7F60'))), 3, cv2.LINE_AA); cv2.line(im, (SX+s, y), (SX+s, y+14), tuple(map(float, hx('F6ECD2'))), 3, cv2.LINE_AA)
    return im
OUT = [LB('stmt', 480, 214), WD('NO', 300, 'CF3128', 490, 392), WD('INTEREST', 152, INK, 490, 600), WD('if paid in full', 74, INK, 672, 752, at(1, 'if'), 1.1)]
IN = [LB('short', SX, 226), WD('$65', 296, 'F0C060', SX, 416), LB('terms1', SX, 626)]
CX2, CY2 = 372, 560; p0 = at(2, 'pay')
SC2 = [It(lambda v: poly('disc', 292, GOLD, v), CX2+20, CY2), It(lambda v: tv(560, v), CX2+20, CY2, at(2, 'new')-.3, .7), It(lambda v: poly('tube', 138, '18213D', v, 4, 4, 34), CX2+20-101, CY2+48, at(2, 'new')+.05, .35),
    LB('t400', 716, 330, at(2, 'card')), LB('t25', 300, 968, p0)]+[It(lambda v, k=k: dashes(((84+k*47, 1052), (84+k*47, 1112)), CREAM, v, 200, 10, 13), 0, 0, p0+.05+.10*k, .08) for k in range(12)]+[It(lambda v: poly('star', 74, GOLD, v, 60), 760, 640, at(2, 'responsible'), .3)]
_k = {}
def sewn(name, base, items, t, v, pre=None):
    st = tuple(e.state(t) for e in items); c = _k.get((name, v))
    if c and c[0] == st: return c[1]
    im = base().copy()
    if pre: im = pre(im)
    for e, q in zip(items, st):
        if q is not None: e.draw(im, q, v)
    _k[(name, v)] = (st, im); return im

# ---------------------------------------------------------------- the rip
rg = np.random.default_rng(11); wob = np.convolve(rg.normal(0, 1, H+160), np.ones(41)/41, 'same')[80:80+H]*16+np.convolve(rg.normal(0, 1, H+160), np.ones(7)/7, 'same')[80:80+H]*3.2
Y1 = np.arange(H, dtype=f32); OPEN = 372*np.clip((1265-Y1)/900, 0, 1)**.72
FR = [(int(y), s, l, a, c, b) for y, s, l, a, c, b in zip(rg.uniform(0, 1250, 210), rg.choice([-1, 1], 210), rg.uniform(10, 46, 210), rg.normal(0, .5, 210), rg.random(210), rg.normal(0, 10, 210))]
def gap(t):       # half the opening, row by row: a slit runs down the seam, then it is pulled open
    if t < T_RIP: return None
    tip_ = 1290*lin(t, T_RIP, T_RIP+.52)**1.25; u = max(0, t-T_OPEN); q = 1-math.exp(-u*9)*math.cos(u*9) if u else 0; slit = 22*lin(t, T_RIP, T_RIP+.5)*np.clip((1290-Y1)/500, 0, 1)
    return np.maximum(0, slit*(1-min(1, q))+OPEN*q)*np.clip((tip_-Y1)/230, 0, 1)
def rip(front, inside, g, t):
    c = SX+wob; X = np.arange(W, dtype=f32); D = np.arange(0, 1400, 4, dtype=f32); mx = np.zeros((H, W), f32); dist = np.zeros((H, W), f32); sg = np.zeros((H, W), f32)
    for y in range(H):
        f = D+g[y]*(.62+.38*np.exp(-D/300)); d = X-c[y]; a = np.abs(d); src = np.interp(a, f, D); open_ = a < g[y]; mx[y] = c[y]+np.sign(d)*src; dist[y] = np.where(open_, -1, a-g[y]); sg[y] = np.sign(d)
    fr = cv2.remap(front, mx, yy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); cov = (dist >= 0).astype(f32); amt = np.clip(g/120, 0, 1)[:, None]
    fold = 1+amt*(.13*np.exp(-((dist-34)/20)**2)-.24*np.exp(-((dist-86)/34)**2)+.07*np.exp(-((dist-165)/40)**2)-.10*np.exp(-((dist-250)/50)**2)); edge = np.clip(1-dist/5, 0, 1)*(g > 1)[:, None]
    fr = fr*fold[..., None]; fr = fr*(1-edge[..., None])+hx('F7EED8')*.94*edge[..., None]
    sh = cv2.resize(blur(cv2.resize(np.roll(cov, (16, 8), (0, 1)), (W//4, H//4)), 9), (W, H)); im = inside*(1-.62*sh[..., None]); im = im*(1-cov[..., None])+fr*cov[..., None]
    for y, s, l, a, k, b in FR:      # broken threads along both edges
        if g[y] < 3: continue
        n = min(1, g[y]/14); x0 = c[y]+s*g[y]; dx, dy = -s*l*n*math.cos(a), l*n*math.sin(a)+l*.35; P = np.array([(x0+s*5, y), (x0+dx*.5, y+dy*.35+b*.4*n), (x0+dx, y+dy)]); u = np.linspace(0, 1, 9)[:, None]; Q = (1-u)**2*P[0]+2*u*(1-u)*P[1]+u*u*P[2]; q = np.int32(Q*8)
        cv2.polylines(im, [q+np.int32((16, 32))], False, tuple(float(v)*.45 for v in hx(SATIN)), 2, cv2.LINE_AA, 3); cv2.polylines(im, [q], False, tuple(map(float, hx('F4E9CD' if k < .8 else 'CF3128'))), 2 if k < .6 else 3, cv2.LINE_AA, 3)
    return im

# ---------------------------------------------------------------- him, the light, the frame
B1_ = cut(378); P1 = (20, 1276-B1_.shape[0]); T1_ = tip(B1_); B2_ = cut(330)[:, ::-1].copy(); P2 = (646, 1262-B2_.shape[0]); T2_ = (B2_.shape[1]-1-tip(cut(330))[0], tip(cut(330))[1])
LAMP = np.clip(1.14-.50*np.hypot((xx-470)/900, (yy-620)/1150)**1.8, .42, 1.14)[..., None]*np.array([1.06, 1., .91], f32)
MX, MY = P1[0]+T1_[0], P1[1]+T1_[1]; GL = (.13*glow(MX+20, MY-40, 380)+.24*glow(MX+10, MY-30, 170))[..., None]*np.array([1.25, .78, .42], f32)
@lru_cache(None)
def dcap(i): return np.asarray(Image.open(f'txt/dcap{i}.png').convert('RGBA'), f32)/255
def words(im, t, dark):
    for c in CAPS:
        if c['start'] <= t+1e-6 < c['end']:
            for w in c['w']:
                p = lin(t, w['t']-.03, w['t']+.12)
                if p > 0: p = 1-(1-p)**3; x0, x1 = round(w['b'][0]), round(w['b'][2]); over(im, (dcap if dark else cap)(c['i'])[:, x0:x1], x0, 1282+int(18*(1-p)), p)
def one(t, v):
    fl = 1.75*lin(t, 0, .1)*math.exp(-max(0, t-.16)*2.6)+.35*math.exp(-max(0, t-.2)*.7)*lin(t, 0, .1); L = LAMP*(.74+.26*ease(t, .1, 1.1))+GL*fl*(.94+.06*math.sin(t*39)); g = gap(t); im = sewn('out', lambda: cloth(LINEN, .45), OUT, t, v, seam)
    im = rip(im, sewn('in', lambda: cloth(SATIN, sat=1), IN, t, v), g, t) if g is not None else im.copy()
    im *= L; him(im, t, B1_, *P1, T1_, L); np.clip(im, 0, 1, im); words(im, t, True); return im
def two(t, v):
    im = sewn('two', lambda: cloth(BAIZE, 1.5), SC2, t, v).copy(); im *= LAMP
    b = B2_; h, w = b.shape[:2]; F = im[:, ::-1].copy(); X = W-P2[0]-w; him(F, t, b[:, ::-1].copy(), X, P2[1], (w-1-T2_[0], T2_[1]), LAMP[:, ::-1]); im = F[:, ::-1].copy(); np.clip(im, 0, 1, im); words(im, t, False); return im
def frame(f):
    t = f/FPS; v = (f//6) % VAR; k = ease(t, T_NEXT, T_NEXT+.42)
    if k <= 0: im = one(t, v)
    elif k >= 1: im = two(t, v)
    else:         # the next cloth is drawn across him and the page, its hem leading
        a, b = one(t, v), two(t, v); x = (W+60)*(1-k)-30+10*np.sin(Y1/170+k*3); d = xx-x[:, None]; a *= (1-.55*np.exp(-np.clip(-d, 0, None)/46)*(d < 0))[..., None]; m = np.clip(d+.5, 0, 1)[..., None]
        hem = 1+(.16*np.exp(-((d-9)/8)**2)-.30*np.exp(-((d-31)/5)**2))*(d > 0); im = a*(1-m)+b*hem[..., None]*m
    z = 1+.010*lin(t, 0, 5)+.022*math.exp(-max(0, t-T_OPEN)*5)*lin(t, T_OPEN, T_OPEN+.06)
    if t < T_NEXT+.42 and z > 1.0005: im = cv2.warpAffine(im.astype(f32), cv2.getRotationMatrix2D((SX, 640), 0, z), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    im = im+cv2.resize(np.random.default_rng(f).normal(0, .007, (H//2, W//2)).astype(f32), (W, H))[..., None]; return (np.clip(im, 0, 1)*255+.5).astype(np.uint8)
if __name__ == '__main__':
    cv2.setNumThreads(1)
    if sys.argv[1] == 'still':
        from concurrent.futures import ProcessPoolExecutor
        ts = [float(x) for x in sys.argv[2].split(',')]
        with ProcessPoolExecutor(4) as ex: F = list(ex.map(frame, [int(round(x*FPS)) for x in ts]))
        n = min(len(F), int(sys.argv[3]) if len(sys.argv) > 3 else 6); k = 2400//n; F = [cv2.resize(x, (k, k*16//9), interpolation=cv2.INTER_AREA) for x in F]; F += [np.zeros_like(F[0])]*(-len(F) % n); Image.fromarray(np.vstack([np.hstack(F[a:a+n]) for a in range(0, len(F), n)])).save('lining.png')
    else:
        a, b, o = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', o], stdin=subprocess.PIPE)
        for f in range(a, b): p.stdin.write(frame(f).tobytes())
        p.stdin.close(); sys.exit(p.wait())
