"""Sound for the film: recorded effects placed on the picture, and two mixes with the voiceover.
python3 tools/mix.py <voiceover.mp3> <sfx-kit folder> [music file] [music start offset, seconds]
The effects are the CC0 Wyzowl kit (github.com/wyzowl/sfx-kit). Writes public/audio/: mix-no-music.wav and, with a music file, mix-music.wav. No audio is kept in the repo."""
import json, os, subprocess, sys
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = os.path.join(ROOT, 'public', 'audio'); os.makedirs(OUT, exist_ok=True)
SR = 48000; DUR = 2871 / 30; N = int(round(DUR * SR)); VO, KIT = sys.argv[1:3]; MUSIC = sys.argv[3] if len(sys.argv) > 3 else None; OFFSET = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
meta = json.load(open(os.path.join(KIT, 'sounds.json'))); meta = {s['id']: s for s in meta.get('sounds', meta)}
def load(path, af='anull'): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', af, '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()

# ---------- cue sheet: (film time of the moment, sound, gain dB, pan, rate, room dB under the voice is taken from the kit) ----------
CUES = []
def cue(t, name, g=0.0, pan=0.0, rate=1.0): assert name in meta, name; CUES.append((t, name, g, pan, rate))
def words(name, *ts, g=-2.0):            # one light, varied sound per line of type, so words land without chattering
    for i, t in enumerate(ts): cue(t + 0.05, name, g, (-0.25, 0.25)[i % 2], (1.0, 1.08, 0.94, 1.14)[i % 4])
def label(t, g=0.0, big=False): cue(t + 0.04, 'swish-soft', -1 + g); cue(t + 0.12, 'pop-medium-in' if big else 'pop-small-in', 1 + g, 0, 1.04)
def panel(t, pan, g=0.0): cue(t + 0.08, 'swish-medium', -1 + g, pan * 1.4); cue(t + 0.24, 'pop-medium-bubble', 1 + g, pan)
def tap(t, pan=0.0): cue(t, 'click-tap-firm', 5, pan); cue(t + 0.05, 'pop-small-out', 1, pan)
def done(t, pan=0.0): cue(t, 'click-snap-medium', 0, pan); cue(t + 0.07, 'pop-small-bubble', 3, pan, 1.15)
def cut(t, hard=False): cue(t + 0.02, 'whoosh-fast-hard' if hard else 'whoosh-fast-medium', -1); cue(t + 0.02, 'impact-light-firm', 0)

# S01
label(0.72, big=True); panel(1.5, -0.5); cue(1.75, 'data-countup-medium', 4, -0.4)
cut(2.55); cue(2.62, 'foley-glass-slide', -4); cue(3.98, 'reverse-whoosh-short-soft', 0); cue(4.0, 'mechanical-lock-heavy', 5); cue(4.0, 'impact-deep-soft', -1); words('pop-small-in', 2.62, 3.32)
cut(4.5); [cue(4.6 + 0.16 * i, 'pop-large-in', 0, (-.45, .45)[i % 2], (1, 1.08, .92, 1.16)[i]) for i in range(4)]; cue(5.42, 'transform-deflate', 2)
cue(5.78, 'whoosh-fast-soft', 1); panel(6.0, 0.4); cue(6.45, 'data-decrease-short', 4, 0.4)
# S02
cue(7.83, 'whoosh-medium-hard', 0, -0.4); cue(10.14, 'swish-soft', 1); label(11.65, big=True)
panel(11.78, -0.5); cue(12.2, 'swipe-slow-firm', 1); panel(12.32, -0.4); cue(12.72, 'swipe-slow-firm', 1, 0.2); panel(12.84, 0.5); cue(13.25, 'swipe-slow-firm', 0, 0.3)
cut(13.88); [cue(13.93 + 0.08 * i, 'pop-medium-in', 0, (-.4, .4, -.3)[i], (1, 1.1, .92)[i]) for i in range(3)]
for i in range(5): cue(14.24 + 0.4 * i, 'swish-medium', -1, (.2, 0, -.2)[i % 3], 1 + .04 * i); cue(14.44 + 0.4 * i, 'pop-large-bubble', -1, (.4, -.3, -.4)[i % 3], (1, .92, 1.08)[i % 3])
label(14.25, big=True); cue(15.98, 'move-zoom-in', 3); cue(16.12, 'reverse-whoosh-short-strong', -3)
# S03
cue(16.2, 'whoosh-medium-medium', 0); words('pop-small-in', 16.32, 16.82, 17.6, 18.2); cue(17.35, 'move-spin', 3, -0.3); cue(18.54, 'riser-1s-soft', 1); cue(18.56, 'impact-deep-hard', 3); cue(18.6, 'boom-hit-medium', 3); cue(18.62, 'appear-burst', -4); cue(19.6, 'whoosh-slow-soft', 0)
# S04
cue(21.05, 'whoosh-medium-hard', -1); label(21.55, big=True); panel(21.85, -0.4); cue(22.05, 'data-countup-short', 4, -0.3); done(22.64, -0.2); label(22.85)
# S05, S06
cue(25.84, 'riser-1s-strong', -1); cue(26.0, 'whoosh-slow-hard', -1); cue(25.95, 'bass-sub-drop-short', 3); cue(26.0, 'appear-materialise', 2); cue(26.34, 'pop-large-bubble', 0); cue(26.75, 'foley-card-touch', 0)
cue(27.75, 'whoosh-slow-medium', 2, 0.3); cue(28.2, 'impact-medium-soft', 1, 0.4); cue(28.6, 'whoosh-medium-medium', 0, -0.5); cue(28.75, 'impact-medium-soft', 1, -0.4); words('pop-medium-in', 29.78, 30.55)
cut(31.15); cue(31.62, 'move-spin', 2, 0, 1.15); cue(32.05, 'click-latch-firm', 5); cue(32.05, 'impact-medium-firm', 4); cue(32.08, 'boom-hit-soft', 3); words('pop-small-in', 31.42, 31.8); cue(33.84, 'whoosh-medium-hard', 0)
# S07
for t in (36.45, 37.12, 37.68): cue(t + .1, 'swish-medium', 0, 0, .95); cue(t + .24, 'mechanical-ratchet-light', 1); cue(t + .25, 'pop-small-out', 1)
cut(38.7, True); cue(38.95, 'appear-burst', -4); [cue(38.8 + 0.09 * i, 'pop-large-in', 0, (-.4, .4)[i % 2], (1, 1.1, .92, 1.18)[i]) for i in range(4)]; cue(38.75, 'move-spin', 0); words('pop-small-bubble', 39.42, 39.62)
cue(40.3, 'whoosh-fast-medium', 0); cue(40.42, 'impact-medium-hard', 2); cue(40.44, 'boom-hit-medium', 2); tap(40.98); cue(41.28, 'move-zoom-in', 2)
# S08
cue(42.3, 'whoosh-medium-medium', 1, 0.5); cue(42.85, 'impact-medium-soft', 2, 0.3); cut(43.5); label(43.86)
for i in range(5): cue(44.02 + 0.17 * (i + 1), 'keyboard-letter-firm', 4, 0.1, (1, 1.06, .95, 1.1, .92)[i])
cue(45.28, 'whoosh-fast-soft', 1); tap(45.42, 0.3); cue(45.6, 'swipe-medium-firm', 2, 0.3); label(46.36, big=True)
cut(47.12); cue(47.3, 'foley-card-slide', 1, -0.2); cue(47.4, 'move-spin', 3); cue(47.68, 'data-countup-medium', 5, 0.2, 1.2); cue(47.85, 'transform-morph', 3); cue(48.5, 'impact-medium-firm', 3); cue(48.52, 'pop-large-bubble', 1)
cue(49.0, 'whoosh-fast-soft', 0); tap(49.05, 0.3); done(49.42, 0.3); cue(49.98, 'move-zoom-in', 3)
# S09
label(50.12); cue(50.5, 'phone-vibrate-hand', 4, 0.1); cue(50.62, 'whoosh-fast-soft', 1, 0.2); cue(50.72, 'pop-large-bubble', 2, 0.1); cue(51.8, 'whoosh-medium-hard', 1, 0.6)
# S10
label(52.3, big=True); panel(52.35, 0.4); panel(53.68, 0.4); panel(54.66, 0.4)
cut(55.5); cue(55.55, 'move-spin', 1); label(55.7)
for i, t in enumerate((55.98, 56.32, 56.66)): cue(t, 'data-decrease-short', 3, -0.2, 1.2); cue(t + 0.02, 'swipe-fast-firm', 2, .1); cue(t + .18, 'foley-card-touch', 2, .1, (1, 1.07, .94)[i])
cue(57.2, 'whoosh-fast-soft', 1); [done(57.28 + 0.12 * i, 0.4) for i in range(3)]
# S11
cue(58.12, 'whoosh-medium-hard', 1); [cue(t + .05, 'swish-medium', 0, p) for t, p in ((58.8, -.5), (60.65, .5))]; words('pop-small-in', 58.95, 59.88, 60.62)
for t in (58.95, 59.88, 60.62): tap(t, 0.1)
tap(62.12, 0.1); cue(62.26, 'swipe-medium-firm', 3); cue(62.3, 'pop-medium-in', 0)
cut(63.42, True); [(cue(t + .24, 'whoosh-fast-medium', 0, -.3 + .3 * i), cue(t + .44, 'pop-large-in', 0, 0, (1, 1.1, .92)[i])) for i, t in enumerate((63.42, 63.92, 64.42))]
cue(65.0, 'whoosh-fast-soft', 1); tap(65.06); cue(65.12, 'swish-soft', 1); cue(65.3, 'swipe-slow-firm', 3); cue(65.76, 'whoosh-slow-hard', 3); cue(66.02, 'boom-hit-medium', 2)
# S12
panel(66.92, -0.4); cue(67.1, 'data-countup-short', 4, -0.4); done(68.22, -0.4)
cut(68.58); [cue(68.63 + 0.08 * i, 'pop-medium-in', 0, (-.4, .4, -.3)[i], (1, 1.1, .92)[i]) for i in range(3)]
for i in range(4): cue(68.98 + 0.5 * i, 'swish-medium', -1, (.2, 0, -.2)[i % 3]); cue(69.23 + 0.5 * i, 'pop-large-bubble', -1, (.4, -.3, -.4)[i % 3], (1, .92, 1.08, .97)[i])
cue(71.1, 'reverse-whoosh-medium-strong', 1); cue(71.12, 'impact-deep-firm', 3); cue(71.14, 'appear-burst', -5); words('pop-medium-in', 71.36, 71.66)
cue(72.18, 'whoosh-fast-medium', -1); label(72.4); label(74.05, big=True); cue(74.98, 'whoosh-medium-hard', 0)
# S13
cue(75.4, 'whoosh-slow-soft', 2, -0.2); cut(77.14); [(cue(t + .24, 'whoosh-fast-medium', 1, (-.3, .3, -.3)[i]), cue(t + .4, 'pop-large-bubble', 0, 0, (1, .9, 1.08)[i])) for i, t in enumerate((77.2, 77.7, 78.2))]; cue(78.76, 'whoosh-fast-soft', 1)
cue(79.6, 'whoosh-slow-medium', 2, 0.4); cue(79.95, 'impact-medium-soft', 1, 0.3); cue(81.3, 'move-spin', 3); cue(81.95, 'impact-medium-soft', 1)
for i, t in enumerate((82.5, 83.25, 84.02)): cue(t + .05, 'swish-medium', 0, (-.3, .3, 0)[i]); cue(t + .14, 'pop-large-in', 0, (-.2, .2, 0)[i], (.92, 1, 1.1)[i])
# S14
cue(85.7, 'whoosh-slow-medium', 2); [panel(86.35 + .5 * i, (-.3, .3, -.3)[i]) for i in range(3)]; [done(88.75 + .12 * i, -.3 + .3 * i) for i in range(3)]
cut(89.55); cue(90.42, 'whoosh-medium-hard', 2, 0.2); cue(90.82, 'impact-medium-firm', 1); words('pop-small-in', 89.6, 90.0, 90.32); cue(91.06, 'whoosh-fast-medium', -1); words('pop-small-in', 91.12, 91.62, 92.02)
# S15
cue(92.96, 'riser-1s-strong', -1); cue(92.95, 'whoosh-slow-hard', 0); cue(92.98, 'impact-deep-firm', 3); cue(93.0, 'bass-sub-drop-short', 3); cue(93.3, 'appear-materialise', 1); cue(93.6, 'pop-large-bubble', 1); cue(94.75, 'pop-medium-in', 1)
CUES.sort()

# ---------- voice ----------
vo = load(VO, 'highpass=f=75,equalizer=f=260:t=q:w=1:g=-1.5,equalizer=f=3600:t=q:w=1.1:g=1.8,acompressor=threshold=-22dB:ratio=2.6:attack=6:release=120:makeup=1')[:N]; vo = np.vstack([vo, np.zeros((N - len(vo), 2), np.float32)])
speech = np.sqrt(np.convolve(vo[:, 0] ** 2, np.ones(4800) / 4800, 'same')); active = speech > 0.02; rms = lambda x: float(np.sqrt((x ** 2).mean())); vo *= 0.13 / rms(vo[active])
def smooth(x, tau): n = int(tau * 3 * SR); k = np.exp(-np.arange(n) / (tau * SR)); k /= k.sum(); return np.clip(np.fft.irfft(np.fft.rfft(x, 2 * N) * np.fft.rfft(k, 2 * N), 2 * N)[:N], 0, 1)
duck = smooth(active.astype(np.float32), .16)

# ---------- effects ----------
fx = np.zeros((N, 2), np.float32); cache = {}
for t, name, g, pan, rate in CUES:
    s = meta[name]
    if (name, rate) not in cache:
        y = load(os.path.join(KIT, s['file']))
        if rate != 1: x = np.arange(0, len(y) - 1, rate); y = np.stack([np.interp(x, np.arange(len(y)), y[:, c]) for c in (0, 1)], 1).astype(np.float32)
        cache[name, rate] = y
    y = cache[name, rate]; i = int(round((t - s['sync']['at'] / rate) * SR)); a = max(0, -i); i = max(0, i); y = y[a:a + N - i]
    under = s['under_voiceover_db'] * 1.0 * float(duck[min(N - 1, int(t * SR))]); k = 10 ** ((g + under) / 20)
    fx[i:i + len(y), 0] += y[:, 0] * k * min(1, 1 - pan * .8); fx[i:i + len(y), 1] += y[:, 1] * k * min(1, 1 + pan * .8)
FX = 10 ** (float(os.environ.get('FX_DB', -3.5)) / 20); tail = np.clip((DUR - np.arange(N) / SR) / .12, 0, 1)[:, None]; fx *= FX * tail
# no single effect may crowd the voice: while she speaks, any 50 ms of effects stays at least 12 dB under her speaking level
e = np.sqrt(np.convolve((fx ** 2).mean(1), np.ones(2400) / 2400, 'same')); cap = 0.13 * 10 ** (-12 / 20); k = np.where(duck > .3, np.minimum(1, cap / np.maximum(e, 1e-6)), 1); fx *= np.convolve(np.minimum(k, 1), np.ones(960) / 960, 'same')[:, None].astype(np.float32)

def write(x, name, *af): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', *af, '-ar', str(SR), '-c:a', 'pcm_s24le', os.path.join(OUT, name)], input=x.astype('<f4').tobytes(), check=True)
def measure(name): r = subprocess.run(['ffmpeg', '-hide_banner', '-i', os.path.join(OUT, name), '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr; r = r[r.rfind('Summary'):]; return float(r.split('I:')[1].split('LUFS')[0]), float(r.split('Peak:')[1].split('dBFS')[0])
def master(x, name):
    write(x, 'pre.wav'); gain = -14 - measure('pre.wav')[0]
    for _ in range(3): # the limiter takes a little level away, so aim again until the result reads -14
        write(x, name, '-af', f'volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.79:attack=3:release=60:level=false,aresample=48000'); i, p = measure(name); gain += -14 - i
    print(f'{name}: {i} LUFS, true peak {p} dBFS')
master(vo + fx, 'mix-no-music.wav'); write(fx, 'fx.wav')
gaps = [(a, b) for a, b in ((7.55, 8.2), (15.7, 16.3), (18.5, 19.6), (25.3, 26), (93, 93.5))]
print(len(CUES), 'effects, about one every %.2f s;' % (DUR / len(CUES)), len({c[1] for c in CUES}), 'different sounds; voice over effects while speaking: %.1f dB' % (20 * np.log10(rms(vo[active]) / rms(fx[active]))))

# ---------- music: steps back under the voice, comes up in the pauses ----------
if MUSIC:
    m = load(MUSIC)
    if os.environ.get('REPEAT'): # "start,length": play one bar twice so that the track's own last chord lands on the end scene
        a, n = (int(float(v) * SR) for v in os.environ['REPEAT'].split(',')); c = int(.02 * SR); mono = m.mean(1); n += int(np.argmax([np.dot(mono[a - 4096:a + 4096], mono[a + n + d - 4096:a + n + d + 4096]) for d in range(-1200, 1200, 4)])) * 4 - 1200
        w = np.linspace(0, 1, c)[:, None]; m = np.vstack([m[:a + n - c], m[a + n - c:a + n] * (1 - w) + m[a - c:a] * w, m[a:]]).astype(np.float32); print('repeated bar: %.3f s' % (n / SR))
    m = np.vstack([np.zeros((int(max(0, -OFFSET) * SR), 2), np.float32), m])[int(max(0, OFFSET) * SR):][:N];
    m[:int(12 * SR)] *= (10 ** (np.interp(np.arange(int(12 * SR)) / SR, [0, 11, 12], [5, 5, 0]) / 20))[:, None]  # the quiet opening comes up a little
    m = np.vstack([m, np.zeros((N - len(m), 2), np.float32)]); m *= 0.13 / rms(m[int(20 * SR):int(80 * SR)])
    level = float(os.environ.get('MUSIC_DB', -9)); g = 10 ** ((level - float(os.environ.get('DUCK_DB', 7)) * smooth(active.astype(np.float32), .28)) / 20); tt = np.arange(N) / SR; fade = np.minimum(1, tt / .15) * np.clip((DUR - tt) / .5, 0, 1)
    bed = m * (g * fade)[:, None]; master(vo + fx + bed, 'mix-music.wav'); write(bed, 'bed.wav'); print('voice over music while speaking: %.1f dB' % (20 * np.log10(rms(vo[active]) / rms(bed[active]))))
