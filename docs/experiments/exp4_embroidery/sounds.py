"""The sewing sounds, made here (no licence needed): needle.wav (one punch), sew.wav (a fast run), unpick.wav (stitches popping out), pull.wav (thread drawn through cloth).
   python3 sounds.py OUTDIR"""
import numpy as np, wave, sys
SR = 48000; R = np.random.default_rng(4)
def band(n, lo, hi):
    f = np.fft.rfft(R.normal(0, 1, n)); q = np.fft.rfftfreq(n, 1/SR); f *= np.exp(-(q/hi)**4)*(1-np.exp(-(q/lo)**4)); s = np.fft.irfft(f, n); return s/np.abs(s).max()
def env(n, a, d): t = np.arange(n)/SR; return np.minimum(1, t/a)*np.exp(-np.maximum(0, t-a)/d)
def punch(k=1.): n = int(.09*SR); t = np.arange(n)/SR; return .8*band(n, 900, 4200*k)*env(n, .001, .008)+.7*np.sin(2*np.pi*(150*k+90*np.exp(-t/.01))*t)*env(n, .002, .016)
def pull(d, lo=1400, hi=6500): n = int(d*SR); t = np.linspace(0, 1, n); return band(n, lo, hi)*np.sin(np.pi*t**.7)**1.5*(.75+.25*np.sin(2*np.pi*38*d*t))
def lay(d, items):
    o = np.zeros(int(d*SR))
    for t, s, g in items: i = int(t*SR); s = s[:len(o)-i]; o[i:i+len(s)] += s*g
    return o
def save(n, s):
    s = s/np.abs(s).max()*.8; w = wave.open(f'{sys.argv[1]}/{n}.wav', 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((s*32767).astype('<i2').tobytes()); w.close()
save('needle', lay(.16, [(0, punch(), 1), (.02, pull(.12), .16)]))
save('sew', lay(.85, [(k*.068+R.uniform(0, .008), punch(R.uniform(.85, 1.15)), .75+.25*R.random()) for k in range(11)]+[(.02, pull(.78), .16)]))
save('unpick', lay(.75, [(.03+.62*(k/16)**.85, punch(R.uniform(1.3, 1.8)), .35+.3*R.random()) for k in range(16)]+[(0, pull(.72, 2000, 8000), .55)]))
save('pull', pull(.42))
