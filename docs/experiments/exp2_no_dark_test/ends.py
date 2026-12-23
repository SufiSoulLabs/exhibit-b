import sys; sys.argv = ['x', 'none']
exec(open('reel.py').read().split("if __name__ == '__main__':")[0])
def inked(name, rot):   # rubber-stamp ink: uneven, never a flat print
    a = png(f'txt/{name}.png'); a[..., 3] *= np.clip(.62+.9*(N2[:a.shape[0], :a.shape[1]]-.28), .35, .97)
    return cv2.copyMakeBorder(a, M, M, M, M, cv2.BORDER_CONSTANT)
def ptext(p, name, x, y):
    T = png(f'txt/{name}.png'); h, w = T.shape[:2]; q = p[M+y:M+y+h, M+x:M+x+w]; q[..., :3] = q[..., :3]*(1-T[..., 3:])+T[..., :3]*T[..., 3:]; return p
def perf(w, h, r=13, step=39):
    m = np.zeros((h+2*M, w+2*M), np.float32); m[M:M+h, M:M+w] = 1
    for i in range(round(w/step)+1): [cv2.circle(m, (M+round(i*w/round(w/step)), y), r, 0., -1, cv2.LINE_AA) for y in (M, M+h)]
    for i in range(round(h/step)+1): [cv2.circle(m, (x, M+round(i*h/round(h/step))), r, 0., -1, cv2.LINE_AA) for x in (M, M+w)]
    c = np.ones((h+2*M, w+2*M, 3), np.float32)*hx('FBF7EA')*(.965+.04*N2[:h+2*M, :w+2*M])[..., None]; return np.dstack([c, m]).astype(np.float32)
pos = {}
def page(els, bpos, bw, after=()):
    im = GR[0].copy()
    for e in els: put(im, e, (0., 1.), 0)
    im = np.clip(im*LIT[0], 0, 1); BUSTS[bpos] = bust(bw); TIPS[bpos] = tip(BUSTS[bpos]); draw_bust(im, bpos, 45.0, 0.)
    for e in after: put(im, e, (0., 1.), 0)
    return (np.clip(im, 0, 1)*255).astype('uint8')
base = lambda: [E(torn(700, 760, GREEN, 1.02, seed=121, fall=.33), 130, 330, rot=1.6), E(torn(480, 560, GOLD, .84, ang=45, seed=122), 480, 600, rot=-2)]
A = page(base(), (200, 392), 480, [E(inked('e_round', 0), 560, 930, rot=9, sh=0)])
B = page(base()+[E(torn(780, 180, 'C62828', 1., text='e_strip', seed=123), 150, 1090, rot=2)], (290, 330), 490)
bl = torn(420, 500, 'CF2E22', .97, 45, seed=124, rough=.5) if False else torn(420, 500, 'CF2E22', .97, ang=45, seed=124, rough=.5); ptext(ptext(bl, 'e_blockA', 10, 24), 'e_blockB', 10, 118)
C = page(base()+[E(bl, 540, 800, rot=-4)], (110, 392), 480)
st = perf(660, 880); g = torn(580, 690, GREEN, 1.02, seed=125, fall=.33, rough=0.)
st[M+40:M+730, M+40:M+620, :3] = g[M:M+690, M:M+580, :3]; ptext(ptext(st, 'e_foot', 50, 748), 'e_val', 410, 56)
D = page([E(torn(840, 1010, GOLD, .84, ang=45, seed=126), 120, 262, rot=-2.5), E(st, 210, 330, rot=1.5)], (276, 462), 392, [E(inked('e_cancel', 0), 440, 1172, rot=-5, sh=0)])
from PIL import ImageFont
f = ImageFont.truetype(ROOT+'node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff', 40)
o = Image.new('RGB', (4*620+20, 1100+90), (250, 248, 242)); d = ImageDraw.Draw(o)
for i, (q, n) in enumerate(((A, '1 Ink seal'), (B, '2 Torn strip'), (C, '3 Block print'), (D, '4 Postage stamp'))):
    o.paste(Image.fromarray(q).resize((600, 1067), Image.LANCZOS), (20+i*620, 90)); d.text((24+i*620, 24), n, font=f, fill=(20, 30, 48))
o.save('ends.png')
