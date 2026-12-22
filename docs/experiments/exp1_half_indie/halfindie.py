# Experiment: daylight frames in a registered two-ink riso look, noir frames untouched. Audio copied.
import json, subprocess, sys, numpy as np
src, out, tl = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
ep = json.load(open(sys.argv[4]))
noir = [l for l, e in zip(tl['lines'], ep['lines']) if e.get('noir')]
n0, n1 = noir[0]['start'], noir[-1]['next']
W, H, fps = 1080, 1920, tl['fps']
rng = np.random.default_rng(19)
paper = np.array([.953, .937, .894], np.float32); blue = np.array([.239, .333, .565], np.float32); red = np.array([.875, .239, .227], np.float32)
def riso(a):
    l = a.mean(2); sat = a.max(2) - a.min(2)
    rd = (np.clip((a[..., 0] - a[..., 1]) * 3, 0, 1) * np.clip(sat * 3, 0, 1))[..., None]
    k = np.clip(1 - l, 0, 1) ** 1.1
    k = np.clip(k + rng.normal(0, .06, l.shape).astype(np.float32) * k, 0, 1)[..., None]
    o = paper * (1 - k) + blue * k
    o = o * (1 - rd * .9) + red * rd * .9
    return o + rng.normal(0, .02, l.shape).astype(np.float32)[..., None]
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
    '-i', src, '-map', '0:v', '-map', '1:a', '-c:a', 'copy', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
f = 0
while True:
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    t = f / fps
    if not (n0 <= t < n1):
        a = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32) / 255
        b = (np.clip(riso(a), 0, 1) * 255).astype(np.uint8).tobytes()
    enc.stdin.write(b); f += 1
enc.stdin.close(); enc.wait(); print(f, 'frames; noir kept', round(n0, 2), '-', round(n1, 2))
