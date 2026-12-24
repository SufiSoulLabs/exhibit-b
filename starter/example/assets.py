"""bakes this reel's pictures: python3 assets.py (from this folder)"""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from materials import *
os.makedirs('assets', exist_ok=True)
FONT = '../node_modules/@fontsource/newsreader/files/newsreader-latin-700-normal.woff'
save(cloth('DCCFB4'), 'assets/ground1.png')
for i, a in enumerate(sew(word_mask('HELLO', FONT, 250, bold=5), 'B8352C', tk=5, frames=10)): save(a, f'assets/hello_{i:02d}.png')
save(flat('E9E2CF'), 'assets/ground2.png')
save(torn(700, 460, 'F6F2E6', seed=4), 'assets/sheet.png')
yy, xx = np.mgrid[0:360, 0:360].astype(f32); disc = np.clip(170 - np.hypot(xx - 180, yy - 180), 0, 1)
save(halftone(disc, '1E4E5C', 1 - .75 * yy / 360), 'assets/disc.png')
