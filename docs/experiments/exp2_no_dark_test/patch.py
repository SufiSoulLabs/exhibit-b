"""Test only: experiment 2 without a dark act. Reads experiment 2's scripts, changes them, writes the result to argv[1]."""
import json, os, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]; D = ROOT/'docs/experiments/exp2_real_bust_printed_world'; O = Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True)
def patch(name, reps):
    s = (D/name).read_text()
    for a, b in reps:
        assert s.count(a) == 1, (name, s.count(a), a); s = s.replace(a, b)
    (O/name).write_text(s)

patch('reel.py', [
    ("str(Path(__file__).resolve().parents[3])+'/'", repr(str(ROOT)+'/')),
    # the payoff page is red paper in the same daylight; he and the set keep their day colours
    ("for c in ('F3F1E8', '1B2740')]", "for c in ('F3F1E8', '1B2740', 'BE3229')]"),
    ("im = GR[s[2]].copy()", "im = GR[2 if i == 6 else s[2]].copy()"),
    ("SC.append((T1, f1, 1, pair(1)+tvseq(NTV[2], NTV[0], NTV[1], [(0, 'off'), (t65, 'sc65')], 1)", "SC.append((T1, f1, 0, pair(0)+tvseq(NTV[2], NTV[0], NTV[1], [(0, 'off'), (t65, 'sc65')], 0)"),
    ("torn(850, 258, text='n65', seed=74, tint='E9DFC6')", "torn(850, 258, text='n65', seed=74, tint='FBF8EF')"),
    ("k = smooth((t-T0-.12)/.42)\n", "k = 0.\n"),
    # the verdict in daylight: wider char, since a flame is pale by day
    ("SC.append((g0, g1, 1, [E(torn(800, 700, '1c2c52', 1.0, '8d8a80', seed=81, fall=.33, tint='5a74ad')", "SC.append((g0, g1, 0, [E(torn(800, 700, GREEN, 1.02, seed=81, fall=.33)"),
    ("E(torn(420, 420, 'A8782C', .90, 'e9dcb8', 45, seed=85)", "E(torn(420, 420, GOLD, .84, ang=45, seed=85)"),
    ("1-q/.085", "1-q/.17"),
    ("    verdict_pool(im, t)\n", ""), ("    tvlight(im, t)\n", "    if t < A0: match(im, t)\n"),
    # the opening, in paper
    ("# ---------------------------------------------------------------- captions\n", """OB = (64, 676)
SC.append((0, A0, 0, [E(torn(760, 800, GREEN, 1.02, seed=101, fall=.33), 70, 590, rot=2), E(torn(470, 560, GOLD, .84, ang=45, seed=102), 560, 850, rot=-2),
    E(torn(470, 78, text='o1', seed=103, rough=.7), 96, 282, 1.02, -1, amp=.6), E(torn(800, 156, text='o2', seed=104), 92, 356, at(1, 'no'), .8, amp=.8), E(torn(640, 150, GOLD, .30, text='o3', seed=105), 190, 502, at(1, 'paid'), -1.4, amp=.8)],
    [(0, 1.0, 420, 960), (A0, 1.035, 420, 960)], OB))
def match(im, t):   # the match flares on the first frame and settles; the page warms with it
    a = min(1, (t+.05)/.12)*float(np.exp(-max(0, t-.35)/.32)); X, Y = OB[0]-M+TIPS[OB][0], OB[1]-M+TIPS[OB][1]; f = .92+.08*np.sin(t*37)
    d2 = (xx-X)**2+(yy-Y)**2; im *= 1-.30*float(np.exp(-t/.45)); g = (np.exp(-d2/(2*210**2))*.42+np.exp(-d2/(2*60**2))*.55)*a*f
    v = np.clip((Y+10-yy)/86, 0, 1); w = 17*np.sin(np.pi*np.clip(v, 0, 1)**.62)+.01; fl = np.exp(-((xx-X-4*np.sin(t*21+v*3)*v)/w)**2)*((v > 0) & (v < 1))*min(1, a*1.5)
    im[:] = 1-(1-np.clip(im, 0, 1))*(1-np.clip(g, 0, 1)[..., None]*np.array([1, .62, .22], np.float32)); fl = np.clip(fl*1.5, 0, 1)[..., None]
    im[:] = im*(1-fl)+fl*(np.array([1, .72, .22], np.float32)*(1-(1-v[..., None])*.0)+np.array([0, .22, .5], np.float32)*(1-v[..., None])**2)

# ---------------------------------------------------------------- captions
"""),
    ("BUSTS = {(BX, BY): BUST, (340, 636): bust(S7)}", "BUSTS = {(BX, BY): BUST, (340, 636): bust(S7), OB: bust(500), EB: bust(450)}"),
    # the ending: a blank card waits, a block is pressed onto it, the wet red dries (owner chose the block print, 23.12.26)
    ("def match(im, t):", """EB = (76, 392); HIT = 43.53; CX, CY, CR = 474, 806, -4
SC.append((h1, 99, 0, [E(torn(700, 760, GREEN, 1.02, seed=121, fall=.33), 100, 330, rot=1.6), E(torn(480, 560, GOLD, .84, ang=45, seed=122), 450, 560, rot=-2), E(torn(450, 530, seed=124, rough=.6), CX, CY, rot=CR)],
    [(h1, 1.0, 500, 820), (HIT+.3, 1.0, 500, 820), (45.9, 1.02, 500, 820)], EB))
def block():   # one inked block: solid red, the letters are the bare card
    a = np.zeros((490+2*M, 410+2*M), np.float32); a[M:M+490, M:M+410] = 1; hh, ww = a.shape
    a = np.clip((blur(a, 2.2)+(N7[:hh, :ww]-.5)*.34-.42)*7, 0, 1)   # a printed edge, not a cut one
    for n, y in (('e_blockA', 22), ('e_blockB', 112)): q = png(f'txt/{n}.png')[..., 3]; a[M+y:M+y+q.shape[0], M+5:M+5+q.shape[1]] *= 1-q
    dry = np.clip(.90+.55*(N2[:hh, :ww]-.5)-.5*(N1[:hh, :ww] > .93), .55, .97); return np.dstack([np.ones((hh, ww, 3), np.float32)*hx('C62828'), a]).astype(np.float32), dry
BLK, DRY = block(); BE = E(BLK, CX+20, CY+20, rot=CR, sh=0); DE = E(np.dstack([BLK[..., :3], BLK[..., 3]*DRY]).astype(np.float32), CX+20, CY+20, rot=CR, sh=0); FE = E(np.dstack([BLK[..., :3]*0, np.pad(np.ones((490, 410), np.float32), M)]).astype(np.float32), CX+20, CY+20, rot=CR, sh=0)
def pressed(im, t):
    u = t-HIT; x, y = int(BE.x-BE.o), int(BE.y-BE.o); hh, ww = BE.p.shape[:2]
    if u >= 0:
        w = float(np.exp(-u/.30)); L = LIT[0][y:y+hh, x:x+ww]; al = BE.p[..., 3]*w+DE.p[..., 3]*(1-w); c = hx('C62828')*(1-.30*w)*L; over(im, np.dstack([c*al[..., None], al]).astype(np.float32), x, y)
        shade(im, FE.p[..., 3], x, y, 0, 0, 5, .22*float(np.exp(-u/.05)), SHD)
    elif u > -.22:   # the shadow of the block closes in; the block itself is never shown
        q = 1-(-u/.22); o = 90*(1-q); shade(im, FE.p[..., 3], x, y, o*.6, o, 7+44*(1-q), .10+.50*q**2, SHD)
def match(im, t):"""),
    ("    if not (i == 5 and t >= T0): captions(im, t)", "    if not (i == 5 and t >= T0) and t < h1: captions(im, t)"),
    ("    if s[5]: draw_bust(im, s[5], t, k)", "    if t >= h1: pressed(im, t)\n    if s[5]: draw_bust(im, s[5], t, k)"),
])
patch('text.cjs', [
    ("require('path').resolve(__dirname, '../../..')", repr(str(ROOT))),
    ("  doc1: [760", "  o1: [470, 72, ctr('<span style=\"font-family:BI;font-size:46px;letter-spacing:0\">Your statement says</span>'), 6], o2: [800, 150, ctr(n('NO INTEREST IF', 88)), 6], o3: [640, 144, ctr(n('paid in full.', 98)), 6],\n  doc1: [760"),
    ("  for (const l of tl.lines) for", "  for (const l of tl.lines) l.noir = l.id === 6;   // light captions on the red page only\n  for (const l of tl.lines) for"),
])
patch('build.sh', [
    ('if [ -d "$ROOT/episodes/ep019/build/sfx" ]; then cp -r "$ROOT/episodes/ep019/build/sfx" ', 'if [ -d "$W/licensed/build/sfx" ]; then cp -r "$W/licensed/build/sfx" '),
    ('HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../.." && pwd); W=$ROOT/episodes/ep019/build/exp2;', f'HERE={O.resolve()}; ROOT={ROOT}; W=$HERE;'),
    ("FR=0-131,1299-1376", "FR=0-0"), ("part 0 132 open.mp4; part 1299 78 end.mp4\n", ""), ('node "$HERE/text.cjs"\n', 'node "$HERE/text.cjs"; node "$HERE/endtext.cjs"\n'), ('"1010 1299"', '"1010 1200" "1200 1377"'), ('for q in "132 420"', 'for q in "0 210" "210 420"'),
    ("-i open.mp4 -i p0.mp4", "-i p0.mp4"), ("-i p3.mp4 -i end.mp4", "-i p3.mp4 -i p4.mp4 -i p5.mp4"),
    ("[1:v]$S[a];[2:v]$S[b];[3:v]$S[c];[4:v]$S[d];[0:v][a][b][c][d][5:v]concat", "[0:v]$S[a];[1:v]$S[b];[2:v]$S[c];[3:v]$S[d];[4:v]$S[e];[5:v]$S[f];[a][b][c][d][e][f]concat"),
    ("+faststart ep019_indie.mp4", "+faststart ep019_no_dark.mp4"), ('echo "$W/ep019_indie.mp4"', 'echo "$W/ep019_no_dark.mp4"')])
c = json.loads((D/'cues.json').read_text())+[{"t": 1.02, "sfx": "paper", "gain": -12}, {"t": 2.42, "sfx": "paper2", "gain": -8}, {"t": 3.51, "sfx": "paper2", "gain": -8}]
(O/'endtext.cjs').write_text((Path(__file__).parent/'endtext.cjs').read_text())
(O/'cues.json').write_text(json.dumps(sorted(c, key=lambda q: q['t']), indent=0))
