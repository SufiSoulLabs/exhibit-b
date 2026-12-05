#!/usr/bin/env python3
"""Motion energy vs the reference: hard cuts and per-second frame-difference energy.
    python3 engine/energy.py docs/reference/ep002_v5_master.mp4 episodes/epNNN/build/reel.mp4
"""
import numpy as np, subprocess, sys
def frames(p, w=108, h=192):
    raw = subprocess.run(['ffmpeg','-v','error','-i',p,'-vf',f'fps=30,scale={w}:{h},format=gray','-f','rawvideo','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.uint8).reshape(-1,h,w).astype(np.float32)
for p in sys.argv[1:]:
    f = frames(p); d = np.abs(np.diff(f,axis=0)).mean((1,2))
    still = (d < 0.25).mean(); cuts = int((d > 18).sum())
    per = [round(float(d[i*30:(i+1)*30].mean()),2) for i in range(len(d)//30)]
    print(p.split('/')[-1], f'{len(f)/30:.1f}s  still {still*100:.0f}%  median-diff {np.median(d):.2f}  mean {d.mean():.2f}  hard-cuts {cuts}')
    print('  per-second energy:', ' '.join(f'{x:.1f}' for x in per))
