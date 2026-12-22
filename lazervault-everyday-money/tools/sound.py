"""Original sound for the film: music bed, effects, and the mix with the voiceover.  python3 tools/sound.py <voiceover.mp3>
Everything is synthesised here: no samples, no bells, no chimes. Writes public/audio/mix.wav (kept out of the repo) at -14 LUFS."""
import os, subprocess, sys
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = os.path.join(ROOT, 'public', 'audio'); os.makedirs(OUT, exist_ok=True)
SR = 48000; N = int(round(2871 / 30 * SR)); rng = np.random.default_rng(7)
BAR = (25.86 - 18.56) / 3; BEAT = BAR / 4; T0 = 25.86 - 11 * BAR  # bar lines fall on the coin landing (18.56), "Meet Lazervault" (25.86) and "Use it." (40.46)
bus = lambda: np.zeros((N, 2), np.float32)
music, drums, fx = bus(), bus(), bus()
def put(b, t, s, g=1.0, pan=0.0):
    i = int(round(t * SR))
    if i < 0: s = s[-i:]; i = 0
    s = s[:max(0, N - i)]
    if len(s): b[i:i + len(s), 0] += s * g * np.sqrt((1 - pan) / 2) * 1.414; b[i:i + len(s), 1] += s * g * np.sqrt((1 + pan) / 2) * 1.414
def shape(x, lo=0, hi=20000, o=4):
    """Smooth band filter in the frequency domain."""
    f = np.fft.rfftfreq(len(x) * 2, 1 / SR); X = np.fft.rfft(x, len(x) * 2); h = 1 / np.sqrt(1 + (f / hi) ** (2 * o))
    if lo: h = h * (1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * o)))
    return np.fft.irfft(X * h)[:len(x)].astype(np.float32)
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# ---------- instruments ----------
def pad(notes, d, bright):
    t = tt(d + 0.9); y = np.zeros(len(t))
    for m in notes:
        for det in (-0.07, 0.0, 0.08):
            ph = rng.random() * 6.28; f = hz(m + det)
            for k in range(1, 7): y += np.sin(6.2832 * f * k * t + ph * k) / k ** 1.7
    env = np.minimum(1, t / 0.35) * np.minimum(1, np.maximum(0, (d + 0.9 - t) / 0.9)); return shape(y * env / len(notes) / 3, 120, bright, 2)
def pluck(m, d=0.9, bright=2600):
    """Muted nylon string (Karplus-Strong)."""
    p = int(SR / hz(m)); tune = (SR / p) / hz(m); n = int(d * SR); b = rng.uniform(-1, 1, p); b = np.convolve(np.tile(b, 3), np.ones(9) / 9, 'same')[p:2 * p]; rows = [b]
    for _ in range(n // p): b = 0.982 * (0.5 * b + 0.25 * np.roll(b, 1) + 0.25 * np.roll(b, -1)); rows.append(b)
    y = np.concatenate(rows); y = np.interp(np.arange(n) / tune, np.arange(len(y)), y); t = np.arange(n) / SR; return shape(y * np.exp(-3.2 * t) * np.minimum(1, t / 0.002), 90, bright, 2)
def keys(notes, d):
    """Soft felt keys, all body and no ring."""
    t = tt(d); y = np.zeros(len(t))
    for m in notes:
        f = hz(m)
        for k, a in ((1, 1), (2, .45), (3, .16), (4, .06)): y += a * np.sin(6.2832 * f * k * t * (1 + 0.0003 * k * k)) * np.exp(-t * (2.0 + 1.3 * k))
    y *= np.minimum(1, t / 0.006) * np.minimum(1, (d - t) / 0.08); return shape(y / len(notes) + 0.25 * rng.normal(0, 1, len(t)) * np.exp(-t * 90), 70, 2400, 2)
def bass(m, d):
    t = tt(d); f = hz(m); y = np.sin(6.2832 * f * t) + 0.35 * np.sin(12.566 * f * t) + 0.12 * np.sin(18.85 * f * t); return np.tanh(1.4 * y * np.minimum(1, t / 0.008) * np.exp(-t * 1.6) * np.minimum(1, (d - t) / 0.04)).astype(np.float32)
def kick(): t = tt(0.34); return (np.sin(6.2832 * (46 * t + 95 / 34 * (1 - np.exp(-34 * t)))) * np.exp(-t * 11) + 0.25 * rng.normal(0, 1, len(t)) * np.exp(-t * 320)).astype(np.float32)
def clap():
    t = tt(0.26); e = sum(np.exp(-np.maximum(0, t - o) * 70) * (t >= o) for o in (0, .011, .023)) + 1.1 * np.exp(-t * 19) * (t > .03); return shape(rng.normal(0, 1, len(t)) * e, 850, 6500, 2) * 0.5
def shaker(a=1.0): t = tt(0.085); return shape(rng.normal(0, 1, len(t)) * np.sin(np.pi * np.minimum(1, t / 0.085)) ** 2, 5200, 13000, 2) * a
# ---------- the bed: Bm  G  D  A ----------
CH = [([59, 62, 66, 69], 35), ([55, 59, 62, 66], 31), ([57, 62, 66, 69], 38), ([57, 61, 64, 69], 33)]
K, CL, SH = kick(), clap(), [shaker(a) for a in (1, .45, .7, .45)]; kicks = []
def on(t, *w): return any(a <= t < b for a, b in w)
FULL = ((25.8, 75.0), (85.4, 93.9)); LIGHT = ((18.5, 25.8), (75.0, 85.4))
for b in range(-1, 42):
    s = T0 + b * BAR
    if s > 95: break
    ch, root = CH[b % 4]
    if s >= 93.9: # last downbeat: one warm chord that rings out with the logo
        put(music, s, pad([50, 57, 62, 66, 69], 1.0, 1800), 0.9); put(music, s, keys([50, 57, 62, 66], 1.7), 0.7); put(music, s, bass(38, 1.6), 0.5); put(drums, s, K, 0.8); kicks.append(s); break
    hold = on(s, (15.0, 18.5)); early = s < 15.0
    if early: ch, root = CH[b % 2]
    put(music, s, pad(ch, BAR, 700 if early else 900 if hold else 2100), 0.62 if early else 0.4 if hold else 0.38, -0.1)
    if hold: continue
    pat = (0, 3, 6, 8, 11, 14) if not early else (0, 6, 10)
    for i, q in enumerate(pat):
        t = s + q * BEAT / 4 + (0.012 if q % 2 else 0)
        if t > 0 and not on(t, (15.6, 18.5)): put(music, t, pluck(ch[(i * 2 + b) % 4] + (12 if not early and i % 3 == 1 else 0), 0.8, 1500 if early else 3400), 0.5 if early else 0.72, 0.45 if i % 2 else -0.45)
    if early:
        for q in (0, 2):
            if s + q * BEAT > 0.2 and s + q * BEAT < 15.5: put(drums, s + q * BEAT, shape(K, 0, 160), 0.55); kicks.append(s + q * BEAT)
        put(music, s, bass(root, BAR * 0.9), 0.26); continue
    full = on(s + 0.1, *FULL)
    for q, d in ((0, .9), (1.5, .4), (2.5, .5), (3.5, .4)) if full else ((0, 1.8),): put(music, s + q * BEAT, bass(root + (12 if q == 3.5 else 0), d * BEAT * 1.6), 0.5 if full else 0.36)
    for q in (0.5, 1.5, 2.5, 3.5) if full else (0,): put(music, s + q * BEAT, keys(ch, 0.5 if full else 2.0), 0.4 if full else 0.5, 0.15)
    for q in range(4):
        t = s + q * BEAT
        if full or q in (0, 2): put(drums, t, K, 0.95 if full else 0.6); kicks.append(t)
        if full and q % 2: put(drums, t, CL, 0.7, 0.05)
        if full or s > 80:
            for e in range(4): put(drums, t + e * BEAT / 4 + (0.014 if e % 2 else 0), SH[e], 0.42, 0.3)
# the bed breathes with the kick
pump = np.ones(N, np.float32)
for t in kicks:
    i = int(t * SR); n = min(int(0.24 * SR), N - i)
    if n > 0 and i >= 0: pump[i:i + n] = np.minimum(pump[i:i + n], 1 - 0.35 * (1 - np.arange(n) / n) ** 1.5)
music *= pump[:, None]
# small warm room
def room(x, g):
    L = int(1.1 * SR); out = x.copy(); size = 1 << int(np.ceil(np.log2(N + L)))
    for c in (0, 1): t = np.arange(L) / SR; ir = shape(rng.normal(0, 1, L) * np.exp(-t * 6.5) * np.minimum(1, t / .012), 250, 5200, 2); ir /= np.sqrt((ir ** 2).sum()); out[:, c] += g * np.fft.irfft(np.fft.rfft(x[:, c], size) * np.fft.rfft(ir, size), size)[:N]
    return out.astype(np.float32)
music = room(music, 0.22)
# ---------- effects ----------
def whoosh(d=0.6, lo=250, hi=5200, peak=0.55):
    """Air moving past: noise through a band that opens and closes."""
    n = int(d * SR); t = np.arange(n) / n; src = rng.normal(0, 1, n); e = np.where(t < peak, (t / peak) ** 2.2, ((1 - t) / (1 - peak)) ** 1.6); y = np.zeros(n); B = 5; c = np.geomspace(lo, hi, B)
    for i in range(B): y += shape(src, c[i] * .7, c[i] * 1.5, 2) * np.exp(-((np.log(lo) + (np.log(hi) - np.log(lo)) * e - np.log(c[i])) / 0.7) ** 2)
    return (y * e * 1.6).astype(np.float32)
def pop(f=1.0): t = tt(0.07); return (np.sin(6.2832 * (120 * f * t + 260 * f / 70 * (1 - np.exp(-70 * t)))) * np.exp(-t * 62) + .12 * rng.normal(0, 1, len(t)) * np.exp(-t * 420)).astype(np.float32)
def click(b=1.0): t = tt(0.03); return shape(rng.normal(0, 1, len(t)) * (np.exp(-t * 700) + .5 * np.exp(-np.maximum(0, t - .009) * 900) * (t > .009)), 1200, 7500 * b, 2)
def tapdown(): return np.concatenate([click(.7) * .9 + np.pad(pop(.55)[:1440] * .5, (0, 0))[:1440], np.zeros(1200, np.float32), click(1.2) * .5])
def thud(d=0.9): t = tt(d); return (np.tanh(1.8 * np.sin(6.2832 * (38 * t + 70 / 16 * (1 - np.exp(-16 * t)))) * np.exp(-t * 4.6)) + .5 * shape(rng.normal(0, 1, len(t)) * np.exp(-t * 16), 80, 2600, 2)).astype(np.float32)
def flutter(d): # a coin turning in the air
    t = tt(d); return shape(rng.normal(0, 1, len(t)), 900, 5200, 2) * (0.5 + 0.5 * np.sin(6.2832 * 11 * t)) ** 2 * np.sin(np.pi * t / d) ** .8
def riser(d): t = tt(d); x = t / d; return (shape(rng.normal(0, 1, len(t)), 500, 9000, 2) * x ** 3).astype(np.float32)
def W(t, g=.5, d=.6, a=-.6, b=.6, **k):
    s = whoosh(d, **k); i = np.linspace(a, b, len(s)); j = int((t - d * .55) * SR); m = min(len(s), N - j); fx[j:j + m, 0] += (s * np.sqrt((1 - i) / 2) * 1.4 * g)[:m]; fx[j:j + m, 1] += (s * np.sqrt((1 + i) / 2) * 1.4 * g)[:m]
for t, g, d, a, b in ((7.82, .55, .6, .8, -.8), (15.9, .5, .6, 0, 0), (17.6, .35, .7, -.8, .4), (20.98, .5, .6, 0, 0), (26.05, .4, .9, -.2, .2), (27.8, .4, .8, -.6, .6), (33.85, .45, .7, 0, 0), (41.3, .5, .7, 0, 0), (42.1, .3, .6, .8, .3), (49.62, .5, .6, .5, 0), (50.3, .3, .6, .5, .1), (51.8, .5, .55, -.8, .8), (58.12, .5, .6, 0, 0), (65.95, .6, .75, .5, 0), (66.25, .35, .4, 0, -.7), (74.95, .5, .6, .3, 0), (79.75, .4, .8, .9, .3), (81.3, .4, .9, .6, .2), (85.7, .45, .9, -.3, .2), (92.95, .55, .9, .4, -.4)): W(t, g, d, a, b)
for t, g, p in ((.74, .5, 0), (1.52, .5, -.5), (3.02, .5, 0), (6.02, .6, .4), (11.66, .45, 0), (11.76, .5, -.5), (12.8, .5, -.4), (13.8, .5, .5), (14.27, .5, 0), (21.57, .45, 0), (21.87, .5, -.4), (22.87, .45, 0), (39.05, .5, 0), (43.88, .45, 0), (46.38, .45, 0), (50.52, .65, .1), (52.32, .45, 0), (52.4, .5, .3), (53.72, .5, .3), (54.7, .5, .3), (55.72, .45, 0), (58.8, .4, -.5), (59.05, .4, .5), (60.0, .4, .5), (60.7, .4, -.5), (66.92, .5, -.4), (71.18, .55, 0), (86.45, .5, -.3), (86.95, .5, .3), (87.45, .5, -.3), (93.55, .55, 0)): put(fx, t, pop(rng.uniform(.9, 1.12)), g, p)
for t in (40.98, 45.42, 49.05, 58.95, 59.88, 60.62, 62.12, 63.38): put(fx, t, tapdown(), .8)
for i in range(5): put(fx, 44.02 + .17 * (i + 1), click(rng.uniform(.8, 1.2)), .55, .3)
for t in (36.68, 37.3, 37.93, 40.3): put(fx, t, click(.6), .7); put(fx, t + .02, pop(.5), .45)
for t in (22.64, 56.0, 56.32, 56.64, 68.22): put(fx, t, click(1.1), .5); put(fx, t + .07, pop(1.15), .5)
for i in range(3): put(fx, 88.75 + .12 * i, pop(.8), .3, -.3 + .3 * i)
put(fx, 17.25, flutter(1.3), .45, .1); put(fx, 14.9, riser(1.15), .16); put(fx, 18.56, thud(1.2), .95); put(fx, 25.86, thud(.9), .55); put(fx, 40.42, thud(.6), .5); put(fx, 92.98, thud(.9), .5); put(fx, 24.7, riser(1.15), .12); put(fx, 84.6, riser(.85), .10)
fx = room(fx, 0.10)
# ---------- mix ----------
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-af', 'highpass=f=75,equalizer=f=260:t=q:w=1:g=-1.5,equalizer=f=3600:t=q:w=1.1:g=1.8,acompressor=threshold=-22dB:ratio=2.6:attack=6:release=120:makeup=1', '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
vo = np.zeros(N, np.float32); v = np.frombuffer(raw, np.float32)[:N]; vo[:len(v)] = v
rms = lambda x: float(np.sqrt((x ** 2).mean())); speech = np.sqrt(np.convolve(vo ** 2, np.ones(4800) / 4800, 'same')); active = speech > 0.02
vo *= 0.13 / rms(vo[active]); bed = music / rms(music[int(30 * SR):int(60 * SR)]) * 0.75 + drums / rms(drums[int(30 * SR):int(60 * SR)]) * 0.55
# the voice always leads: the bed steps back while she speaks and comes up in the gaps
k = np.exp(-np.arange(int(.5 * SR)) / (.16 * SR)); k /= k.sum(); duck = np.fft.irfft(np.fft.rfft(active.astype(np.float32), 2 * N) * np.fft.rfft(k, 2 * N), 2 * N)[:N]; duck = np.clip(duck, 0, 1)
g = 0.075 * (1 - 0.52 * duck); fade = np.minimum(1, np.arange(N) / (.4 * SR)) * np.clip((N / SR - np.arange(N) / SR) / .35, 0, 1) ** .7
out = vo[:, None] + bed * (g * fade)[:, None] + fx * (0.17 * (1 - .25 * duck) * np.clip((N / SR - np.arange(N) / SR) / .1, 0, 1))[:, None]
f32 = lambda x: x.astype('<f4').tobytes()
def write(x, name, *af): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', *af, '-ar', str(SR), '-c:a', 'pcm_s24le', os.path.join(OUT, name)], input=f32(x), check=True)
write(out, 'pre.wav'); m = subprocess.run(['ffmpeg', '-hide_banner', '-i', os.path.join(OUT, 'pre.wav'), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; lufs = float(m.rsplit('I:', 1)[1].split('LUFS')[0])
write(out, 'mix.wav', '-af', f'volume={-14 - lufs + 0.25:.2f}dB,alimiter=limit=0.80:attack=3:release=60:level=false'); write((bed * (g * fade)[:, None] + fx * 0.17) * 3, 'bed_only.wav')
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', os.path.join(OUT, 'mix.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; print(r[r.rfind('Summary'):]); s = active; print('voice over bed, dB: %.1f' % (20 * np.log10(rms(vo[s]) / rms((bed * (g * fade)[:, None])[s]))), ' voice over effects peak: %.1f' % (20 * np.log10(abs(vo).max() / abs(fx * .17).max())))
