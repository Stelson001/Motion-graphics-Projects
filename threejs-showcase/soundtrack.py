"""Synthesises the 10 s soundtrack (120 BPM, cues match scene.js). Usage: soundtrack.py out.wav"""
import sys, wave, numpy as np
SR = 48000; N = SR * 10; T = np.arange(N) / SR; rng = np.random.default_rng(3)
L, R = np.zeros(N), np.zeros(N)
def add(t, x, g=1, pan=0):
    i = int(t * SR); x = x[:N - i] * g
    L[i:i+len(x)] += x * np.sqrt((1 - pan) / 2); R[i:i+len(x)] += x * np.sqrt((1 + pan) / 2)
def noise(d, lo, hi, env):
    """Noise with a moving band: crossfades two filtered copies from lo to hi (Hz)."""
    n = int(d * SR); out = np.zeros(n); x = rng.standard_normal(n); f = np.fft.rfftfreq(n, 1/SR); X = np.fft.rfft(x); p = np.linspace(0, 1, n)
    for k in range(6):
        c = lo * (hi / lo) ** (k / 5); y = np.fft.irfft(X * np.exp(-(np.log(np.maximum(f, 1) / c) / .45) ** 2), n); y /= y.std() + 1e-9
        out += y * np.clip(1 - np.abs(p * 5 - k), 0, 1)
    return out * env(p)
hump = lambda peak: lambda p: np.where(p < peak, (p / peak) ** 2, ((1 - p) / (1 - peak)) ** 1.6)
def kick(g):
    t = np.arange(int(.32 * SR)) / SR; return g * np.sin(2*np.pi*(48*t + 5.5*(1 - np.exp(-t*28)))) * np.exp(-t*11) * np.minimum(1, t*900)
def pluck(f, d=.9):
    t = np.arange(int(d * SR)) / SR; return sum(np.sin(2*np.pi*f*h*t) * np.exp(-t*(5+3*h)) / h**1.4 for h in (1, 2, 3, 5)) * np.minimum(1, t*500)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# pads: one chord per scene, D major world
for s, ch in enumerate([(50,57,66,69), (47,54,62,69), (43,59,62,66), (40,55,59,66), (50,57,64,66,74)]):
    d = 2.5 if s < 4 else 2; t = np.arange(int(d * SR)) / SR; e = np.minimum(1, t/.25) * np.minimum(1, (d - t)/.5)
    for k, m in enumerate(ch):
        for det, pan in ((-.004, -.6), (.004, .6)):
            f = hz(m) * (1 + det); add(s*2, sum(np.sin(2*np.pi*f*h*t + k) / h**2 for h in range(1, 6)) * e, .032, pan)
    b = hz(ch[0] - 12); add(s*2, (np.sin(2*np.pi*b*t) + .3*np.sin(4*np.pi*b*t)) * e, .11)
# pulse: enters with materials, thins for the dark scene
for b in range(20):
    t = b * .5
    if 2 <= t < 6 or t in (0, 6, 7, 8): add(t, kick(.5 if t % 2 == 0 else .36))
for i in range(16, 48):
    add(i * .125, noise(.05, 7000, 9000, lambda p: (1 - p) ** 4), .035 if i % 2 else .018, .35 if i % 4 < 2 else -.35)
arp = [74, 78, 81, 78, 76, 81, 86, 81]
for i in range(80):
    t = i * .125
    if t < 5.75 or 6.25 <= t < 8.1: add(t, pluck(hz(arp[i % 8] - (12 if 6 <= t < 8 else 0))), .045 + .02 * (i % 4 == 0), .5 * np.sin(i))
# sound design on the visual cues
for t in (1.6, 2.45, 3.1): add(t, noise(.65, 900, 5200, hump(.55)), .055, -.2); add(t + .35, pluck(hz(93), 1.2), .05, .3)
add(3.8, noise(1.0, 500, 7000, hump(.5)), .08)                      # knot breaks into cubes
for _ in range(150): add(4.1 + abs(rng.normal(0, .4)), pluck(hz(rng.choice([86, 90, 93, 98])), .12), .012, rng.uniform(-.9, .9))
add(5.5, noise(.9, 3000, 160, hump(.45)), .09); add(6, kick(.5))     # drop into the dark
add(7.3, noise(1.35, 250, 6500, hump(.85)), .09)                     # riser into the wordmark
for _ in range(120): add(min(8.5, 7.7 + abs(rng.normal(.35, .22))), pluck(hz(rng.choice([86, 88, 93, 98])), .1), .011, rng.uniform(-.8, .8))
for m, p in ((62, -.3), (69, .3), (74, 0), (78, .5), (81, -.5)): add(8.5, pluck(hz(m), 1.5), .09, p)
add(8.5, kick(.6))
# short stereo room, fade, normalise
for ch, seed in ((L, 1), (R, 2)):
    n = int(1.1 * SR); ir = np.random.default_rng(seed).standard_normal(n) * np.exp(-np.arange(n) / SR * 6); ir /= np.sqrt((ir**2).sum()); m = N + n
    ch += .22 * np.fft.irfft(np.fft.rfft(ch, m) * np.fft.rfft(ir, m), m)[:N]
    ch *= np.minimum(1, T / .01) * np.clip((10 - T) / .5, 0, 1)
x = np.stack([L, R], 1); x = np.tanh(x / np.abs(x).max() * 1.5); x *= .89 / np.abs(x).max()
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
