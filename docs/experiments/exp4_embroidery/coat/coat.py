"""Embroidery, the coat (ep019 whole). One coat tells it: the promise is on the outside, the terms are in the lining, the count is on
   the back of the cloth, and the fix sews the seam shut. Run from episodes/ep019/build/exp4 after ../build.sh:
   python3 $D/coat/coat.py still 6.4,13 [n]  |  go A B out.mp4"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lining'))
import lining as N
from lining import *
from PIL import ImageDraw, ImageFont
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
@lru_cache(None)
def nums(col, x0, dx, y, z=34):       # the months, printed small under the stitches
    i = Image.new('L', (W, H)); d = ImageDraw.Draw(i); f = ImageFont.truetype(FN % "normal", z); [d.text((x0+k*dx, y), str(k+1), font=f, fill=255, anchor='mm') for k in range(12)]; a = np.asarray(i, f32)/255; return a, hx(col)
def number(im, col, x0, dx, y, u=1): a, c = nums(col, x0, dx, y); m = a[y-30:y+30]*(xx[y-30:y+30] < x0+dx*(12*u-.5)); q = im[y-30:y+30]; q *= 1-m[..., None]; q += m[..., None]*c
def bars(im, k):      # what the back was doing: one red satin column a month, as tall as the interest so far
    for i in range(12):
        u = min(1, max(0, k-i))
        if u <= 0: continue
        h = int((26+146*cum[i]/65)*u); x = KX_[i]; im[KY_+28-h+8:KY_+36, x-10:x+24] *= .72
        for y in range(KY_+28-h, KY_+28, 4): j = ((i*37+y*13) % 7)-3; cv2.line(im, (x-15+j//2, y+3), (x+15+j//2, y-2), tuple(map(float, hx(RED_)*(.80+.045*((y//4*5+i) % 7)))), 3, cv2.LINE_AA)
BX2, BY2 = 372, 440      # the set, seen from the back
@lru_cache(None)
def backcloth():         # every embroidery has a back: mirrored, crossed with jumps, knots and tails
    im = cloth(BACK, 1.5).copy()
    for s, dx, dy in ((poly('disc', 256, 'B98A3C', 1, -30, 4, 60), 0, 0), (tv(500, 1), 0, 0)):
        c = s; m = Sprite(c.w, c.h, [], 3); m.c, m.a, m.o = c.c[:, ::-1]*.88+.03, c.a[:, ::-1], c.o[:, ::-1]*0; put(im, m, BX2-c.w/2+dx, BY2-c.h/2+dy)
    r = np.random.default_rng(8); cols = ('8E2F24', 'CF4A2D', 'EC8A45', 'F4DDB0', 'D29A3F', '2A1A1C')
    for k in range(46):
        a = r.uniform(0, 6.28); R0 = 225*math.sqrt(r.uniform(.42, 1)); p = (BX2+R0*math.cos(a), BY2+.86*R0*math.sin(a)); b = r.choice([.35, 1.2, 2.7])+r.normal(0, .28); l = r.uniform(34, 96); q = (p[0]+l*math.cos(b), p[1]+l*math.sin(b)*.7); thread(im, curve(p, q, (r.normal(0, 8), r.uniform(2, 14))), cols[r.integers(len(cols))], int(r.integers(2, 5)), .3)
    for k in range(26):
        a = r.uniform(0, 6.28); p = (BX2+250*math.cos(a), BY2+240*math.sin(a)); l = r.uniform(22, 74); q = (p[0]+l*math.cos(a)+r.normal(0, 12), p[1]+l*math.sin(a)*.6+l*.7); thread(im, curve(p, q, (r.normal(0, 16), 10)), cols[r.integers(len(cols))], 3, .35); cv2.circle(im, (int(p[0]), int(p[1])), 6, tuple(map(float, hx(cols[r.integers(len(cols))])*.8)), -1, cv2.LINE_AA)
    return im
KX_ = [92+k*45 for k in range(12)]; KY_ = 1066       # the twelve payments, seen from behind
def loops(im, n, heavy=0, up=True):      # the red thread runs from payment to payment, back to day one
    for k in range(12): cv2.line(im, (KX_[k]+2, KY_-26), (KX_[k]+2, KY_+26), (.16, .2, .18), 11, cv2.LINE_AA); cv2.line(im, (KX_[k], KY_-28), (KX_[k], KY_+24), tuple(map(float, hx('D8CBAA'))), 9, cv2.LINE_AA)
    for k in range(11):
        u = min(1, max(0, n-k)); a, b = 11-k, 10-k
        if u > 0: P = curve((KX_[a], KY_+20), (KX_[b], KY_-22), (0, 46)); thread(im, P[:max(2, int(len(P)*u))], RED_, 9)
    if n > 11 and up: P = curve((KX_[0], KY_-22), (150, 840), (-34, 0), 24); thread(im, P[:max(2, int(24*min(1, (n-11)/1.6)))], RED_, 9)
    r = np.random.default_rng(6)
    for k in range(12):
        if k < heavy: [thread(im, curve((KX_[k]+r.normal(0, 4), KY_-30), (KX_[k]+r.normal(0, 5), KY_+30), (r.normal(0, 12), 0)), RED_, 7, .3) for _ in range(4)]
    return im

# ---------------------------------------------------------------- him: a new size and side in each scene
@lru_cache(None)
def man(w, left=False, tint=None, amt=.5):      # he stands in the scene's light: lit from the side he looks to, the cloth's colour in his shadows
    b = cut(w).copy(); tp = tip(b); h = b.shape[0]; c = b[..., :3]; lum = (c@np.array([.3, .59, .11], f32))[..., None]; X, Y = xx[:h, :w]/w, yy[:h, :w]/h; c *= (.60+.58*np.clip((X-.12)/.62, 0, 1)**.9)[..., None]*(1.06-.22*Y)[..., None]
    if tint: q = hx(tint); q = q/q.max(); m = np.clip(amt*(1.05-X*.9)*(.55+.6*Y), 0, .85)[..., None]; c = c*(1-m)+(c.mean(2, keepdims=True)*q*1.25+.05*q)*m
    b[..., :3] = np.clip(c, 0, 1); return (b[:, ::-1].copy(), (w-1-tp[0], tp[1])) if left else (b, tp)
def stand(im, t, w, x, foot, L, left=False, tint=None, amt=.5):
    b, tp = man(w, left, tint, amt); h = b.shape[0]; y = foot-h
    if not left: him(im, t, b, x, y, tp, L); return im
    F = im[:, ::-1].copy(); him(F, t, b[:, ::-1].copy(), W-x-w, y, (w-1-tp[0], tp[1]), L[:, ::-1]); return F[:, ::-1].copy()
BWD, BXL, FOOT = 424, 12, 1266; _b, _tp = man(BWD); MOUTH = (BXL+_tp[0], FOOT-_b.shape[0]+_tp[1])
LAMP2 = np.clip(1.12-.55*np.hypot((xx-600)/860, (yy-620)/1100)**1.8, .36, 1.12)[..., None]*np.array([1.05, 1., .92], f32)
# ---------------------------------------------------------------- the first two scenes, over the lining test's
WARM = np.array([1.25, .74, .36], f32); ROOM = (.14+.30*glow(560, 620, 420))[..., None]*np.array([1.15, .20, .14], f32); NEAR = glow(MOUTH[0]+40, MOUTH[1]-60, 250)[..., None]*WARM; FAR = glow(MOUTH[0]+150, MOUTH[1]-330, 400)[..., None]*np.array([1.22, 1.02, .66], f32)
OUT1 = [LB('stmt', 480, 284), WD('NO', 200, 'CF3128', 480, 390), WD('INTEREST', 138, INK, 480, 540), WD('if paid in full', 78, INK, 664, 694, at(1, 'if'), 1.1)]
IN1 = [LB('short', SX, 300), WD('$65', 276, 'F0C060', SX, 478), LB('terms1', 556, 660)]
T_LAMP = at(1, 'no')-.25
def one(t, v):       # a dark red room; his match finds the promise; the lamp comes up as it is read out
    k = ease(t, T_LAMP, T_LAMP+1.0); f = (.55+.45*lin(t, 0, .12))*(1+1.3*math.exp(-max(0, t-.16)*3))*(.95+.05*math.sin(t*39)); L = LAMP*k+(1-.85*k)*(ROOM+NEAR*.34*f+FAR*.52*(.5+.5*lin(t, 0, .6))*(.96+.04*math.sin(t*31))); g = N.gap(t); im = sewn('out', lambda: cloth(LINEN, .45), OUT1, t, v, seam)
    im = rip(im, sewn('in', lambda: cloth(SATIN, sat=1), IN1, t, v), g, t) if g is not None else im.copy()
    im *= L; im = stand(im, t, BWD, BXL, FOOT, L, tint='C9702E' if t < T_OPEN else 'C4372C', amt=.7); np.clip(im, 0, 1, im); words(im, t, t > T_LAMP+.35); return im
STX = lambda k: 88+k*45
SC2B = [It(lambda v: poly('disc', 292, GOLD, v), 392, 500), It(lambda v: tv(590, v), 392, 500, at(2, 'new')-.3, .7), It(lambda v: poly('tube', 145, '18213D', v, 4, 4, 34), 392-106, 550, at(2, 'new')+.05, .35), LB('t400', 740, 322, at(2, 'card')), LB('t25', 290, 962, p0)]+[It(lambda v, k=k: dashes(((STX(k), 1038), (STX(k), 1096)), CREAM, v, 200, 10, 13), 0, 0, p0+.05+.10*k, .08) for k in range(12)]+[It(lambda v: poly('star', 78, GOLD, v, 60), 770, 500, at(2, 'responsible'), .3)]
def two(t, v):
    im = sewn('two', lambda: cloth(BAIZE, 1.5), SC2B, t, v).copy()
    if t > p0: number(im, CREAM, STX(0), 45, 1138, lin(t, p0+.05, p0+1.3))
    im *= LAMP; im = stand(im, t, BWD, 640, FOOT, LAMP, True, '3C7B58', .8); np.clip(im, 0, 1, im); words(im, t, False); return im
N.one, N.two = one, two
DARK = (.13+1.10*np.exp(-((xx-600)/430)**2-((yy-620)/470)**2)+.55*np.exp(-((xx-230)/270)**2-((yy-920)/370)**2))[..., None]*np.array([1.06, .98, .88], f32)
DARK7 = (.12+1.08*np.exp(-((xx-480)/480)**2-((yy-470)/330)**2)+.55*np.exp(-((xx-640)/360)**2-((yy-960)/230)**2)+.50*np.exp(-((xx-230)/270)**2-((yy-920)/370)**2))[..., None]*np.array([1.06, .98, .88], f32)
lab = lambda im, k, x, y, t, t0, f=label: It(lambda v: f(k), x, y, t0, .2, 9e9, .01, kind='lab', n=1).draw(im, It(lambda v: f(k), x, y, t0, .2, 9e9, .01, kind='lab', n=1).state(t), 0) if t >= t0 else None

# ---------------------------------------------------------------- the scenes
def three(t, v):     # the terms, on the care label sewn into the lining
    n = 1+(t >= at(3, 'all'))+(t >= at(3, 'within'))+(t >= at(3, '12')+.25); im = cloth(SATIN, sat=1).copy(); y = 236-30*(1-ease(t, L3-.1, L3+.5)); put(im, care(n), 356, y+20); im *= LAMP2; im = stand(im, t, BWD, BXL, FOOT, LAMP2, tint='B02A28', amt=.85); np.clip(im, 0, 1, im); words(im, t, False); return im
SC4 = [It(lambda v: poly('disc', 292, GOLD, v), 392, 500), It(lambda v: tv(590, v), 392, 500), It(lambda v: poly('tube', 145, '18213D', v, 4, 4, 34), 392-106, 550), WD('12', 136, CREAM, 392-106, 550)]+[It(lambda v, k=k: dashes(((STX(k), 1038), (STX(k), 1096)), CREAM, v, 200, 10, 13), 0, 0) for k in range(12)]
T_TURN = at(4, 'reaches')-.20; tb, td = at(4, 'back'), at(4, 'bought'); bal = [400-25*k for k in range(12)]; cum = [round(65*sum(bal[:k+1])/sum(bal)) for k in range(12)]; c0, c1 = at(5, 'counting'), at(5, 'owed'); T_PAT = at(5, 'patient')-.06; TN = OFF
def front4(t, v): im = sewn('four', lambda: cloth(BAIZE, 1.5), SC4, t, v).copy(); number(im, CREAM, STX(0), 45, 1138); lab(im, 'left', 740, 322, t, at(4, 'unpaid')); return im
def back4(t, v):
    n = 12.7*lin(t, tb-.05, td+.25); q = 12*lin(t, c0, c1); k = int(q+1e-6); im = backcloth().copy(); number(im, 'F6ECD2', KX_[0], 45, 1130); up = t < L5
    im = loops(im, n, 0, up); lab(im, 'day1', 250, 800, t, td+.1) if up else None
    if not up: d = .5*ease(t, L5, L5+.5); im *= 1-d*np.exp(-(np.hypot(xx-BX2, yy-BY2)/330)**4)[..., None]; bars(im, q); put(im, word(f'${cum[max(0, k-1)] if k else 0}', 168, RED_, v%VAR), 88, 736); lab(im, 'rec', 306, 1208, t, L5+.1); lab(im, 'sofar', 762, 470, t, at(5, 'interest'))
    return im
def four(t, v):
    k = ease(t, T_TURN, T_TURN+.62)
    if k <= 0: im = front4(t, v)
    elif k >= 1: im = back4(t, v)
    else:            # the cloth is lifted by its right edge and laid over: we see its back
        a, b = front4(t, v), back4(t, v); e = (W+150)*(1-k)-90+36*np.sin(Y1/300+1+k*2)*(1-k); d = xx-e[:, None]; a = a*(1-.62*np.exp(-np.clip(-d, 0, None)/120)*(d < 0))[..., None]; m = np.clip(d+.5, 0, 1)[..., None]
        roll = 1+(d > 0)*(.30*np.exp(-((d-58)/34)**2)-.42*np.exp(-(d/20)**2)-.26*np.exp(-((d-150)/50)**2)); im = a*(1-m)+b*roll[..., None]*m
    im = im*LAMP; im = stand(im, t, BWD, 640, FOOT, LAMP, True, '5E8F74', .75); np.clip(im, 0, 1, im); words(im, t, False); return im
def patient(t, v): im = blur(backcloth(), 9)*.62; L = LAMP2*(.72+.10*math.sin(0)); im = im*L; im = stand(im, t, 640, 200, 1262, LAMP2, tint='3C6B52', amt=.6); np.clip(im, 0, 1, im); words(im, t, False); return im
SC6 = [LB('over', 660, 712, at(6, 'a')+.2), WD('$65', 366, 'F0C060', 572, 408, at(6, '$65')-.62, .74)]+[It(lambda v, k=k: dashes(((446+k*40, 832), (446+k*40, 900)), RED, v, 200, 10, 14), 0, 0, at(6, 'whole')+.075*k, .06) for k in range(12)]+[LB('terms', 670, 1060, L6+.05)]
SHINE = (.26*glow(552, 420, 330)+.40*glow(230, 800, 230))[..., None]*np.array([1.2, .86, .40], f32)
def six(t, v): k = .55+.45*ease(t, L6, L6+.3); u = ease(t, t65-.5, t65+.2); L = DARK*k+SHINE*u; im = sewn('six', lambda: cloth(NIGHT, sat=1), SC6, t, v).copy(); number(im, CREAM, 446, 40, 940, lin(t, at(6, 'whole'), at(6, 'whole')+.9)) if t > at(6, 'whole') else None; im *= L; im = stand(im, t, BWD, BXL, FOOT, L, tint='D79A3C' if u > .3 else '27345E', amt=.6); np.clip(im, 0, 1, im); words(im, t, False); return im
FU = at(7, 'interest')-.05; FT = at(7, 'timer')+.10; _u = np.linspace(0, 1, 260); _e = np.sin(np.pi*_u)**.7
FP = np.stack([874+(MOUTH[0]+6-874)*_u-74*_e*np.sin(2*np.pi*3*_u), MOUTH[1]+4+(1-_u)*70+_e*(96-96*np.cos(2*np.pi*3*_u))*.95], 1).astype(f32)
SC7 = [WD('A free loan.', 146, CREAM, 480, 390, at(7, 'never')-.1, .75, it=True, out=B0, od=B1-B0), WD('Interest', 166, RED, 480, 346, B1+.02, .45, it=True), WD('on a timer.', 140, RED, 480, 512, at(7, 'on')-.12, .55, it=True)]
GLOW7 = .9*glow(MOUTH[0]+60, MOUTH[1], 190); import reel as RL; RL.VERDICT = SC7[0]
def seven(t, v):
    im = sewn('seven', lambda: cloth(NIGHT, sat=1), SC7, t, v).copy(); q = RL.burnt(im, t); u = lin(t, FU, FT); n = int(u*(len(FP)-1))
    if n > 1: s = blur(np.float32(cv2.polylines(np.zeros((H, W), np.uint8), [np.int32(FP[:n])], False, 255, 9))/255, 5); im *= 1-.55*s[..., None]
    thread(im, FP[n:] if n < len(FP)-2 else FP[-2:], WAX, 9); im *= DARK7; flame(im, q, t)
    if u > 0: x, y = FP[n]; f = 1+.25*math.sin(t*37); d = (xx-x)**2+(yy-y)**2; gl = (np.exp(-d/60)*1.5+np.exp(-d/700)*.8+np.exp(-d/11000)*.28)*f*(1 if u < 1 else 1+1.2*math.exp(-(t-FT)*5)); im = 1-(1-np.clip(im, 0, 1))*(1-np.clip(gl[..., None]*np.array([1, .62, .22], f32), 0, 1))
    im = stand(im.astype(f32), t, BWD, BXL, FOOT, DARK7+(GLOW7*u)[..., None]*WARM, tint='27345E', amt=.7); np.clip(im, 0, 1, im); words(im, t, False); return im
PAY, ERL = at(8, 'pay'), at(8, 'early'); OTH = at(8, 'otherwise'); ZY = list(range(70, 1240, 58))
def gap8(t):         # open, then drawn shut from the top as it is paid; on "Otherwise" one stitch gives
    c = lin(t, PAY-.1, ERL+.25)*1560-120; g = OPEN*.62*np.clip((Y1-c)/200, 0, 1)
    if t > OTH: k = 1-math.exp(-(t-OTH)*9); g = np.maximum(g, 46*k*np.exp(-((Y1-400)/100)**2))
    return g, c
SC8 = [WD('$0', 300, '3E8A5C', 640, 616, ERL-.05, .45), LB('min', 652, 862, at(8, 'not'))]
def eight(t, v):
    g, c = gap8(t); ins = sewn('in8', lambda: cloth(SATIN, sat=1), [WD('$65', 216, 'F0C060', SX, 500, out=at(8, 'all'), od=.01)], t, v); im = sewn('o8', lambda: cloth(LINEN, .45), [], t, v, seam); im = rip(im, ins, g, t) if g.max() > 1 else im.copy()
    for i, y in enumerate(ZY):       # the mending: green cross stitches
        if y > c-60 or (t > OTH and 345 < y < 460) or (t > ERL-.05 and 470 < y < 790): continue
        for a, b in (((SX-44, y-20), (SX+44, y+22)), ((SX+44, y-20), (SX-44, y+22))): thread(im, np.array([a, b], f32), '3E8A5C', 9, .4)
    for e in SC8:
        q = e.state(t)
        if q is not None: e.draw(im, q, v)
    lab(im, 'ends', 520, 300, t, at(8, 'end')); im *= LAMP; im = stand(im, t, BWD, BXL, FOOT, LAMP, tint='C9883E', amt=.4); np.clip(im, 0, 1, im); words(im, t, True); return im
SEW = 43.54
def end(t, v):
    im = sewn('oe', lambda: cloth(LINEN, .45), [], t, v).copy(); L = LAMP2*(.86+.14*ease(t, END, END+.3))
    if t >= SEW: k = 1+.10*math.exp(-(t-SEW)*18); s = tape('exb', 'A6242A'); put(im, s, 540-s.w/2, 1090-s.h/2)
    im = im*L; im = stand(im, t, 540, 270, 985, L, tint='C9883E', amt=.4); return np.clip(im, 0, 1)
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
