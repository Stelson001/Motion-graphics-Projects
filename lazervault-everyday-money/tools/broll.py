"""Fetches the film's stock clips and cuts the stills the styleframes use.  python3 tools/broll.py [clip cache folder]
Clips stay out of the repo: the Pexels licence allows use in a film, not redistribution of the files."""
import os, subprocess, sys, urllib.request
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CACHE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'out', 'broll')
# name: (pexels id, file, second, headroom added in px, clean rows at the top that can be stretched to make it)
CLIPS = {
    's01': (12908966, 'uhd_1440_2560_24fps', 7.6, 330, 100),
    's02': (7196316, 'uhd_1440_2560_25fps', 3.2, 420, 36),
    's04': (7204499, 'uhd_1440_2560_25fps', 2.9, 300, 160),
    's08': (7100951, 'uhd_1440_2560_30fps', 8.8, 0, 0),
    's10': (7100960, 'uhd_1440_2560_30fps', 8.0, 240, 200),
}
os.makedirs(CACHE, exist_ok=True)
for name, (pid, fmt, sec, add, rows) in CLIPS.items():
    clip = os.path.join(CACHE, f'{pid}.mp4')
    if not os.path.exists(clip):
        req = urllib.request.Request(f'https://videos.pexels.com/video-files/{pid}/{pid}-{fmt}.mp4', headers={'User-Agent': 'b-roll'})
        with urllib.request.urlopen(req) as r, open(clip, 'wb') as f:
            f.write(r.read())
    png = os.path.join(CACHE, f'{name}.png')
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(sec), '-i', clip, '-frames:v', '1', png], check=True)
    im = Image.open(png).convert('RGB')
    out = Image.new('RGB', im.size)
    if add:
        out.paste(im.crop((0, 0, im.width, rows)).resize((im.width, rows + add), Image.BICUBIC), (0, 0))
    out.paste(im.crop((0, rows, im.width, im.height - add)), (0, rows + add))
    out.save(os.path.join(ROOT, 'public', 'photo', f'{name}.jpg'), quality=94)
