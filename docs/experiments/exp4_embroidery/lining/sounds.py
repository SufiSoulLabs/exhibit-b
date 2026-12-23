"""rip.wav (a seam tearing: threads popping faster and faster) and flap.wav (heavy cloth pulled aside). Made here, no licence needed.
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
def snap(k): n = int(.03*SR); return band(n, 1300*k, 5200*k)*env(n, .0006, .006)
T = .62; ts = np.sort(T*(R.random(150)**.72)); n = int(.7*SR); t = np.arange(n)/SR; tear = band(n, 700, 3800)*np.clip(t/.05, 0, 1)*np.clip((.66-t)/.08, 0, 1)*(.5+.5*t/.66)*(.55+.45*np.sign(np.sin(2*np.pi*np.cumsum(70+110*t/.66)/SR)))
save('rip', lay(.72, [(0, tear, .55)]+[(q, snap(R.uniform(.7, 1.4)), R.uniform(.25, .8)) for q in ts]))
n = int(.5*SR); t = np.arange(n)/SR; save('flap', lay(.55, [(0, band(n, 160, 1100)*np.minimum(1, t/.05)*np.exp(-np.maximum(0, t-.05)/.11), 1.), (.05, np.sin(2*np.pi*(62+40*np.exp(-np.arange(n)/SR/.03))*t)*env(n, .004, .09), .8), (0, pull(.4, 900, 4000), .25)]))
