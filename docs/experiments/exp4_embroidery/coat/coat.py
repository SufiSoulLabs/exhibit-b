"""Embroidery, the coat (ep019 whole). One coat tells it: the promise is on the outside, the terms are in the lining, the count is on
   the back of the cloth, and the fix sews the seam shut. Run from episodes/ep019/build/exp4 after ../build.sh:
   python3 $D/coat/coat.py still 6.4,13 [n]  |  go A B out.mp4"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lining'))
import lining as N
from lining import *
NIGHT, BACK = '141A2C', '6E8F7C'; WAX = 'F2C56B'
RED_ = 'CF3128'

# ---------------------------------------------------------------- new pieces
def txt(k): return np.asarray(Image.open(f'txt/lab_{k}.png').convert('RGBA'), f32)/255
@lru_cache(None)
def care(n):      # the care label: one long woven tape, its lines arrive with the words
    w, h = 660, 820; r = np.random.default_rng(3); Y, X = np.mgrid[0:h, 0:w]; b = hx('F3EAD6')*(.95+.035*np.sin(Y*2.1)[..., None]+.02*np.sin(X*2.1)[..., None]+r.normal(0, .012, (h, w, 1))); b = b.astype(f32)
    ed = np.minimum(X, w-1-X); b *= (.86+.14*np.clip(ed/12, 0, 1))[..., None]; b *= (1-.30*np.exp(-((Y-h+16)/9.)**2)-.18*np.exp(-(Y/26.)**2))[..., None]; b = b.astype(f32)
    for k, y in list(zip(('care', 'care1', 'care2', 'care3'), (34, 150, 446, 672)))[:n]:
        t = txt(k); q = b[y:y+t.shape[0], (w-t.shape[1])//2:(w-t.shape[1])//2+t.shape[1]]; q *= 1-t[..., 3:]; q += t[..., :3]*t[..., 3:]
    b = np.ascontiguousarray(b)
    for y0 in ((640,) if n > 3 else ()): cv2.line(b, (90, y0), (w-90, y0), (.45, .40, .35), 2, cv2.LINE_AA)
    for x in range(16, w-26, 26): cv2.line(b, (x, 15), (x+15, 15), (.35, .1, .1), 4, cv2.LINE_AA); cv2.line(b, (x, 13), (x+15, 13), tuple(map(float, hx(RED_))), 4, cv2.LINE_AA)
    w, h = 548, 680; b = cv2.resize(b, (w, h), interpolation=cv2.INTER_AREA); s = Sprite(w, h, [], 3); s.c, s.a, s.o = b, np.ones((h, w), f32), np.zeros((h, w), f32); return s
@lru_cache(None)
def tape(k, col, stitch=CREAM):      # a dark woven label sewn down on all four sides
    t = txt(k); h, w = t.shape[:2]; r = np.random.default_rng(w); Y, X = np.mgrid[0:h, 0:w]; b = hx(col)*(.94+.05*np.sin(Y*2.1)[..., None]+.03*np.sin(X*2.1)[..., None]+r.normal(0, .015, (h, w, 1))); b = np.ascontiguousarray((b*(1-t[..., 3:])+t[..., :3]*t[..., 3:]).astype(f32)); c = tuple(map(float, hx(stitch)))
    for x in range(14, w-22, 24): [cv2.line(b, (x, y), (x+14, y), c, 4, cv2.LINE_AA) for y in (12, h-13)]
    for y in range(16, h-22, 24): [cv2.line(b, (x, y), (x, y+14), c, 4, cv2.LINE_AA) for x in (12, w-13)]
    s = Sprite(w, h, [], 3); s.c, s.a, s.o = np.clip(b, 0, 1), np.ones((h, w), f32), np.zeros((h, w), f32); return s
def curve(p, q, sag, n=14): u = np.linspace(0, 1, n)[:, None]; m = (np.array(p, f32)+np.array(q, f32))/2+np.array(sag, f32); return (1-u)**2*np.array(p, f32)+2*u*(1-u)*m+u*u*np.array(q, f32)
def thread(im, P, col, tk=5, sh=.5):     # one loose thread lying on the cloth
    q = np.int32(np.asarray(P)*8); c = hx(col); cv2.polylines(im, [q+np.int32((24, 40))], False, tuple(float(v) for v in im[int(min(H-1, max(0, P[0][1])))][int(min(W-1, max(0, P[0][0])))]*(1-sh)), tk+2, cv2.LINE_AA, 3)
    cv2.polylines(im, [q], False, tuple(map(float, c*.6)), tk+1, cv2.LINE_AA, 3); cv2.polylines(im, [q-np.int32((4, 8))], False, tuple(map(float, c)), max(1, tk-1), cv2.LINE_AA, 3); cv2.polylines(im, [q-np.int32((8, 14))], False, tuple(map(float, np.clip(c*1.1+.12, 0, 1))), 1, cv2.LINE_AA, 3)
BX2, BY2 = 410, 500      # the set, seen from the back
@lru_cache(None)
def backcloth():         # every embroidery has a back: mirrored, crossed with jumps, knots and tails
    im = cloth(BACK, 1.5).copy()
    for s, dx, dy in ((poly('disc', 270, 'B98A3C', 1, -30, 4, 60), 0, 0), (tv(520, 1), 0, 0)):
        c = s; m = Sprite(c.w, c.h, [], 3); m.c, m.a, m.o = c.c[:, ::-1]*.88+.03, c.a[:, ::-1], c.o[:, ::-1]*0; put(im, m, BX2-c.w/2+dx, BY2-c.h/2+dy)
    r = np.random.default_rng(8); cols = ('8E2F24', 'CF4A2D', 'EC8A45', 'F4DDB0', 'D29A3F', '2A1A1C')
    for k in range(64):
        a = r.uniform(0, 6.28); R0 = 235*math.sqrt(r.random()); p = (BX2+R0*math.cos(a), BY2+.86*R0*math.sin(a)); b = r.choice([.35, 1.2, 2.7])+r.normal(0, .28); l = r.uniform(40, 150); q = (p[0]+l*math.cos(b), p[1]+l*math.sin(b)*.7); thread(im, curve(p, q, (r.normal(0, 8), r.uniform(2, 14))), cols[r.integers(len(cols))], int(r.integers(2, 5)), .3)
    for k in range(26):
        a = r.uniform(0, 6.28); p = (BX2+262*math.cos(a), BY2+255*math.sin(a)); l = r.uniform(22, 74); q = (p[0]+l*math.cos(a)+r.normal(0, 12), p[1]+l*math.sin(a)*.6+l*.7); thread(im, curve(p, q, (r.normal(0, 16), 10)), cols[r.integers(len(cols))], 3, .35); cv2.circle(im, (int(p[0]), int(p[1])), 6, tuple(map(float, hx(cols[r.integers(len(cols))])*.8)), -1, cv2.LINE_AA)
    return im
KX_ = [92+k*46 for k in range(12)]; KY_ = 1080       # the twelve payments, seen from behind
def loops(im, n, heavy=0, up=True):      # the red thread runs from payment to payment, back to day one
    for k in range(12): cv2.line(im, (KX_[k]+2, KY_-26), (KX_[k]+2, KY_+26), (.16, .2, .18), 11, cv2.LINE_AA); cv2.line(im, (KX_[k], KY_-28), (KX_[k], KY_+24), tuple(map(float, hx('D8CBAA'))), 9, cv2.LINE_AA)
    for k in range(11):
        u = min(1, max(0, n-k)); a, b = 11-k, 10-k
        if u > 0: P = curve((KX_[a], KY_+20), (KX_[b], KY_-22), (0, 46)); thread(im, P[:max(2, int(len(P)*u))], RED_, 6)
    if n > 11 and up: P = curve((KX_[0], KY_-22), (150, 930), (-34, 0), 24); thread(im, P[:max(2, int(24*min(1, (n-11)/1.6)))], RED_, 6)
    r = np.random.default_rng(6)
    for k in range(12):
        if k < heavy: [thread(im, curve((KX_[k]+r.normal(0, 4), KY_-30), (KX_[k]+r.normal(0, 5), KY_+30), (r.normal(0, 12), 0)), RED_, 7, .3) for _ in range(4)]
    return im

# ---------------------------------------------------------------- him: a new size and side in each scene
@lru_cache(None)
def man(w, left=False): b = cut(w); tp = tip(b); return (b[:, ::-1].copy(), (w-1-tp[0], tp[1])) if left else (b, tp)
def stand(im, t, w, x, foot, L, left=False):
    b, tp = man(w, left); h = b.shape[0]; y = foot-h
    if not left: him(im, t, b, x, y, tp, L); return im
    F = im[:, ::-1].copy(); him(F, t, b[:, ::-1].copy(), W-x-w, y, (w-1-tp[0], tp[1]), L[:, ::-1]); return F[:, ::-1].copy()
LAMP2 = np.clip(1.12-.55*np.hypot((xx-600)/860, (yy-620)/1100)**1.8, .36, 1.12)[..., None]*np.array([1.05, 1., .92], f32)
DARK = (.13+1.10*np.exp(-((xx-560)/420)**2-((yy-560)/400)**2)+.42*np.exp(-((xx-190)/260)**2-((yy-1000)/330)**2))[..., None]*np.array([1.06, .98, .88], f32)
DARK7 = (.12+1.08*np.exp(-((xx-480)/480)**2-((yy-470)/330)**2)+.55*np.exp(-((xx-640)/380)**2-((yy-960)/170)**2)+.42*np.exp(-((xx-190)/260)**2-((yy-1000)/330)**2))[..., None]*np.array([1.06, .98, .88], f32)
lab = lambda im, k, x, y, t, t0, f=label: It(lambda v: f(k), x, y, t0, .2, 9e9, .01, kind='lab', n=1).draw(im, It(lambda v: f(k), x, y, t0, .2, 9e9, .01, kind='lab', n=1).state(t), 0) if t >= t0 else None

# ---------------------------------------------------------------- the scenes
def three(t, v):     # the terms, on the care label sewn into the lining
    n = 1+(t >= at(3, 'all'))+(t >= at(3, 'within'))+(t >= at(3, '12')+.25); im = cloth(SATIN, sat=1).copy(); y = 236-30*(1-ease(t, L3-.1, L3+.5)); put(im, care(n), 342, y+20); im *= LAMP2; im = stand(im, t, 330, 22, 1262, LAMP2); np.clip(im, 0, 1, im); words(im, t, False); return im
SC4 = [It(lambda v: poly('disc', 292, GOLD, v), CX2+20, CY2), It(lambda v: tv(560, v), CX2+20, CY2), It(lambda v: poly('tube', 138, '18213D', v, 4, 4, 34), CX2+20-101, CY2+48), WD('12', 130, CREAM, CX2+20-101, CY2+48)]+[It(lambda v, k=k: dashes(((84+k*47, 1052), (84+k*47, 1112)), CREAM, v, 200, 10, 13), 0, 0) for k in range(12)]
T_TURN = at(4, 'reaches')-.20; tb, td = at(4, 'back'), at(4, 'bought'); bal = [400-25*k for k in range(12)]; cum = [round(65*sum(bal[:k+1])/sum(bal)) for k in range(12)]; c0, c1 = at(5, 'counting'), at(5, 'owed'); T_PAT = at(5, 'patient')-.06; TN = OFF
def front4(t, v): im = sewn('four', lambda: cloth(BAIZE, 1.5), SC4, t, v).copy(); lab(im, 'left', 740, 330, t, at(4, 'unpaid')); return im
def back4(t, v):
    n = 12.7*lin(t, tb-.05, td+.25); k = int(12*lin(t, c0, c1)+1e-6); im = loops(backcloth().copy(), n, k if t >= L5 else 0, t < L5); lab(im, 'day1', 250, 890, t, td+.1) if t < L5 else None
    if t >= L5: m = max(0, k-1); put(im, word(f'${cum[m] if k else 0}', 170, RED_, v%VAR), 118, 806); lab(im, 'rec', 306, 1202, t, L5+.1)
    return im
def four(t, v):
    k = ease(t, T_TURN, T_TURN+.62)
    if k <= 0: im = front4(t, v)
    elif k >= 1: im = back4(t, v)
    else:            # the cloth is lifted by its right edge and laid over: we see its back
        a, b = front4(t, v), back4(t, v); e = (W+150)*(1-k)-90+36*np.sin(Y1/300+1+k*2)*(1-k); d = xx-e[:, None]; a = a*(1-.62*np.exp(-np.clip(-d, 0, None)/120)*(d < 0))[..., None]; m = np.clip(d+.5, 0, 1)[..., None]
        roll = 1+(d > 0)*(.30*np.exp(-((d-58)/34)**2)-.42*np.exp(-(d/20)**2)-.26*np.exp(-((d-150)/50)**2)); im = a*(1-m)+b*roll[..., None]*m
    im = im*LAMP; im = stand(im, t, 330, 646, 1262, LAMP, True); np.clip(im, 0, 1, im); words(im, t, False); return im
def patient(t, v): im = blur(backcloth(), 9)*.62; L = LAMP2*(.72+.10*math.sin(0)); im = im*L; im = stand(im, t, 600, 236, 1262, LAMP2); np.clip(im, 0, 1, im); words(im, t, False); return im
SC6 = [LB('over', 575, 322, at(6, 'a')+.2), WD('$65', 356, 'F0C060', 575, 600, at(6, '$65')-.62, .74)]+[It(lambda v, k=k: dashes(((452+k*37, 898), (452+k*37, 962)), RED, v, 200, 10, 13), 0, 0, at(6, 'whole')+.075*k, .06) for k in range(12)]+[LB('terms', 655, 1062, L6+.05)]
def six(t, v): k = .55+.45*ease(t, L6, L6+.3); L = DARK*k*(1+.16*ease(t, t65-.1, t65+.2)); im = sewn('six', lambda: cloth(NIGHT, sat=1), SC6, t, v)*L; im = stand(im, t, 330, 24, 1262, L); np.clip(im, 0, 1, im); words(im, t, False); return im
FU = at(7, 'interest'); FT = at(7, 'timer')+.10; FY = 1010; FP = np.array([(880-x, FY+16*math.sin(x/95)+9*math.sin(x/41+1)) for x in range(0, 545, 7)], f32)
SC7 = [WD('A free loan.', 146, CREAM, 480, 400, at(7, 'never')-.1, .75, it=True, out=B0, od=B1-B0), WD('Interest', 176, RED, 480, 384, B1+.02, .45, it=True), WD('on a timer.', 146, RED, 480, 566, at(7, 'on')-.12, .55, it=True)]
import reel as RL; RL.VERDICT = SC7[0]
def seven(t, v):
    im = sewn('seven', lambda: cloth(NIGHT, sat=1), SC7, t, v).copy(); q = RL.burnt(im, t); u = lin(t, FU, FT); n = int(u*(len(FP)-1))
    if n > 1: s = blur(np.float32(cv2.polylines(np.zeros((H, W), np.uint8), [np.int32(FP[:n])], False, 255, 9))/255, 5); im *= 1-.55*s[..., None]
    thread(im, FP[n:] if n < len(FP)-2 else FP[-2:], WAX, 7); im *= DARK7; flame(im, q, t)
    if u > 0: x, y = FP[n]; f = 1+.25*math.sin(t*37); d = (xx-x)**2+(yy-y)**2; gl = (np.exp(-d/60)*1.5+np.exp(-d/700)*.8+np.exp(-d/11000)*.28)*f*(1 if u < 1 else 1+1.2*math.exp(-(t-FT)*5)); im = 1-(1-np.clip(im, 0, 1))*(1-np.clip(gl[..., None]*np.array([1, .62, .22], f32), 0, 1))
    im = stand(im.astype(f32), t, 330, 24, 1262, DARK7); np.clip(im, 0, 1, im); words(im, t, False); return im
PAY, ERL = at(8, 'pay'), at(8, 'early'); OTH = at(8, 'otherwise'); ZY = list(range(70, 1240, 58))
def gap8(t):         # open, then drawn shut from the top as it is paid; on "Otherwise" one stitch gives
    c = lin(t, PAY-.1, ERL+.25)*1560-120; g = OPEN*.62*np.clip((Y1-c)/200, 0, 1)
    if t > OTH: k = 1-math.exp(-(t-OTH)*9); g = np.maximum(g, 46*k*np.exp(-((Y1-340)/110)**2))
    return g, c
SC8 = [WD('$0', 260, '3E8A5C', 520, 640, ERL-.05, .45), LB('min', 650, 862, at(8, 'not'))]
def eight(t, v):
    g, c = gap8(t); ins = sewn('in8', lambda: cloth(SATIN, sat=1), [WD('$65', 216, 'F0C060', SX, 470)], t, v); im = sewn('o8', lambda: cloth(LINEN, .45), [], t, v, seam); im = rip(im, ins, g, t) if g.max() > 1 else im.copy()
    for i, y in enumerate(ZY):       # the mending: green cross stitches
        if y > c-60 or (t > OTH and 290 < y < 440) or (t > ERL-.05 and 500 < y < 790): continue
        for a, b in (((SX-44, y-20), (SX+44, y+22)), ((SX+44, y-20), (SX-44, y+22))): thread(im, np.array([a, b], f32), '3E8A5C', 9, .4)
    for e in SC8:
        q = e.state(t)
        if q is not None: e.draw(im, q, v)
    lab(im, 'ends', 520, 236, t, at(8, 'end')); im *= LAMP; im = stand(im, t, 340, 24, 1266, LAMP); np.clip(im, 0, 1, im); words(im, t, True); return im
SEW = 43.54
def end(t, v):
    im = sewn('oe', lambda: cloth(LINEN, .45), [], t, v).copy(); L = LAMP2*(.86+.14*ease(t, END, END+.3))
    if t >= SEW: k = 1+.10*math.exp(-(t-SEW)*18); s = tape('exb', 'A6242A'); put(im, s, 540-s.w/2, 1010-s.h/2)
    im = im*L; im = stand(im, t, 470, 305, 890, L); return np.clip(im, 0, 1)
SCN = [(L3-.12, three), (L4-.12, four), (T_PAT, patient), (TN, six), (L7-.06, seven), (L8-.15, eight), (END, end)]
HARD = (patient, six, seven, end)     # cuts; six to seven keeps him where he is
def frame(f):
    t = f/FPS; v = (f//6) % VAR
    if t < SCN[0][0]: return N.frame(f)
    i = max(k for k, s in enumerate(SCN) if t >= s[0]); t0, fn = SCN[i]; k = ease(t, t0, t0+.42); im = None
    if k < 1 and fn not in HARD:     # the next cloth is drawn across, its hem leading
        a = (two if i == 0 else SCN[i-1][1])(t, v); b = fn(t, v); x = (W+60)*(1-k)-30+10*np.sin(Y1/170+k*3); d = xx-x[:, None]; a = a*(1-.55*np.exp(-np.clip(-d, 0, None)/46)*(d < 0))[..., None]; m = np.clip(d+.5, 0, 1)[..., None]
        im = a*(1-m)+b*(1+(.16*np.exp(-((d-9)/8)**2)-.30*np.exp(-((d-31)/5)**2))*(d > 0))[..., None]*m
    else: im = fn(t, v)
    im = im+cv2.resize(np.random.default_rng(f).normal(0, .007, (H//2, W//2)).astype(f32), (W, H))[..., None]; return (np.clip(im, 0, 1)*255+.5).astype(np.uint8)
if __name__ == '__main__':
    cv2.setNumThreads(1)
    if sys.argv[1] == 'still':
        from concurrent.futures import ProcessPoolExecutor
        ts = [float(x) for x in sys.argv[2].split(',')]
        with ProcessPoolExecutor(4) as ex: F = list(ex.map(frame, [int(round(x*FPS)) for x in ts]))
        n = min(len(F), int(sys.argv[3]) if len(sys.argv) > 3 else 6); k = 2400//n; F = [cv2.resize(x, (k, k*16//9), interpolation=cv2.INTER_AREA) for x in F]; F += [np.zeros_like(F[0])]*(-len(F) % n); Image.fromarray(np.vstack([np.hstack(F[a:a+n]) for a in range(0, len(F), n)])).save('coat.png')
    else:
        a, b, o = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', o], stdin=subprocess.PIPE)
        for f in range(a, b): p.stdin.write(frame(f).tobytes())
        p.stdin.close(); sys.exit(p.wait())
