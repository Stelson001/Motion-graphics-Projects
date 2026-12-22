"""Clean wall above her head.  python3 tools/headroom.py <clip.mp4> <band height px>
tools/clips.py makes headroom by stretching the top rows, which also stretches loose curls into streaks.
This repaints that band with the wall colour alone: hair columns are bridged from the wall on both sides."""
import subprocess, sys
import numpy as np
f, band = sys.argv[1], int(sys.argv[2]); W, H = 1080, 1920
r = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
w = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-g', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', f + '.new.mp4'], stdin=subprocess.PIPE)
rng = np.random.default_rng(1); noise = rng.normal(0, 1.1, (band, W, 1)); prev = None; x = np.arange(W); soft = np.hanning(121); soft /= soft.sum(); a = np.clip((band - np.arange(band)) / 26, 0, 1)[:, None, None]
while True:
    b = r.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    im = np.frombuffer(b, np.uint8).reshape(H, W, 3).copy(); p = im[4:26].astype(np.float32).mean(0); l = p.mean(1); wall = np.percentile(l, 80); ok = l > wall - 16
    ok = np.convolve(~ok, np.ones(25), 'same') < 0.5
    if ok.sum() > 60: p = np.stack([np.interp(x, x[ok], p[ok, c]) for c in range(3)], 1)
    p = np.stack([np.convolve(np.pad(p[:, c], 60, 'edge'), soft, 'valid') for c in range(3)], 1); prev = p if prev is None else prev * .8 + p * .2
    im[:band] = np.clip(im[:band] * (1 - a) + (prev[None] + noise) * a, 0, 255).astype(np.uint8); w.stdin.write(im.tobytes())
w.stdin.close(); w.wait(); subprocess.run(['mv', f + '.new.mp4', f], check=True)
