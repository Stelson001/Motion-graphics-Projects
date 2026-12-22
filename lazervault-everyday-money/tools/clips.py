"""Cuts the moving footage for the film out of the stock clips.  python3 tools/clips.py <clip cache folder> [names]
Each shot becomes a silent 1080x1920, 30 fps file in public/clip (kept out of the repo, like the clips themselves)."""
import os, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CACHE, only = sys.argv[1], sys.argv[2:]
# name: (pexels id, start s, length s, headroom added in px, clean rows at the top that can be stretched, native 30 fps?, slow motion)
SHOTS = {
    's01': (12908966, 0.0, 8.5, 330, 100, False),
    's02a': (7196316, 1.15, 2.55, 420, 30, False),
    's02b': (7196316, 3.45, 3.9, 0, 0, False),
    's02c': (7196316, 5.64, 4.42, 420, 30, False, 1.87),
    's04': (7204499, 0.25, 5.2, 300, 130, False),
    's08': (7100951, 4.0, 9.4, 0, 0, True),
    's10': (7100960, 4.5, 7.4, 240, 200, True),
}
os.makedirs(os.path.join(ROOT, 'public', 'clip'), exist_ok=True)
for name, (pid, ss, dur, add, rows, native, *slow) in SHOTS.items():
    slow = slow[0] if slow else 1
    if only and name not in only: continue
    room = f'split[a][b];[a]crop=1440:{rows}:0:0,scale=1440:{rows + add}:flags=bicubic[t];[b]crop=1440:{2560 - rows - add}:0:{rows}[m];[t][m]vstack,' if add else ''
    # clips shot at 24 or 25 fps get real in-between frames, so the footage moves as smoothly as the graphics
    rate = 'setpts=N/30/TB' if native else f'setpts={slow}*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none'
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(ss), '-t', str(dur / slow + 0.2), '-i', os.path.join(CACHE, f'{pid}.mp4'), '-an', '-vf', f'{room}scale=1080:1920:flags=lanczos,{rate}', '-t', str(dur),
                    '-c:v', 'libx264', '-crf', '13', '-preset', 'fast', '-g', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', os.path.join(ROOT, 'public', 'clip', f'{name}.mp4')], check=True)
    print(name, 'done', flush=True)
