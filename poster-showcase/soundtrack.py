"""Soundtrack, synthesised on the film's own beat grid. usage: soundtrack.py out.wav"""
import sys, wave
import numpy as np
SR = 48000; N = SR * 10; rng = np.random.default_rng(7); mix = np.zeros((N, 2)); wet = np.zeros((N, 2)); T = lambda d: np.arange(int(d * SR)) / SR
def add(s, t, g=1., pan=0., rev=.12):
    i = int(round(t * SR)); s = s[:max(0, N - i)] * g; a = (pan + 1) * np.pi / 4
    for ch, k in enumerate((np.cos(a), np.sin(a))): mix[i:i + len(s), ch] += s * k; wet[i:i + len(s), ch] += s * k * rev
def noise(d, lo, hi):
    n = int(d * SR); f = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(np.fft.rfft(rng.standard_normal(n)) / (1 + (f / hi) ** 4) * (f ** 2 / (f ** 2 + lo ** 2)), n)
def sweep(f0, f1, k, d): t = T(d); return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * k)) / SR)
def boing(f, d=.32): t = T(d); return sweep(f * 1.7, f, 26, d) * np.exp(-t * 13) + .35 * noise(d, 200, 2500) * np.exp(-t * 70)
def knock(f): t = T(.3); return sum(g * np.sin(2 * np.pi * f * m * t) * np.exp(-t * q) for m, q, g in ((1, 26, 1), (2.7, 45, .5), (5.2, 80, .3))) + .5 * noise(.3, 500, 6000) * np.exp(-t * 160)
def pluck(f, d=.7): t = T(d); return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.6 * np.exp(-t * (5 + 2.4 * k)) for k in range(1, 8))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def kick(): t = T(.35); return sweep(150, 46, 34, .35) * np.exp(-t * 11)
def hat(d=.05): return noise(d * 3, 6000, 15000) * np.exp(-T(d * 3)[:int(d * 3 * SR)] / d * 2.2)
def clap(): t = T(.22); return noise(.22, 900, 5200) * (np.exp(-t * 26) + .6 * np.exp(-np.abs(t - .012) * 300))
# polite clockwork inside the frame; every knock on the border is louder
for i in range(14): add(noise(.03, 2500, 8000) * np.exp(-T(.03) * 200), i * .25, .3 if i % 2 else .5, .3 * (-1) ** i)
for i, (t, p) in enumerate([(1, -1), (1.5, 1), (2, -1), (2.5, 1), (3, -1)]):
    add(boing(hz(50 + i * 2)), t, .4 + .05 * i, p * .5); add(knock(150 + 14 * i), t, .22 + .09 * i, p * .6, .25)
for t in (2.55, 2.62, 2.74): add(noise(.05, 1200, 7000) * np.exp(-T(.05) * 120), t, .22, .6)   # the joint giving way
t = T(.5); add(sweep(180, 420, -0.0, .5) * 0 + np.sin(2 * np.pi * (140 * t + 260 * t ** 2)) * t * 1.2, 3, .28, -.4); add(noise(.5, 300, 5000) * (t / .5) ** 3, 3, .35)
# burst
t = T(1.1); add(sweep(130, 34, 9, 1.1) * np.exp(-t * 4), 3.5, 1); add(noise(1.1, 250, 9000) * np.exp(-t * 7), 3.5, .8, .3, .5)
for k in range(9): add(knock(420 + 160 * rng.random() * k), 3.52 + .028 * k + .02 * rng.random(), .2, rng.uniform(0, .9), .4)
t = T(.9); add(noise(.9, 200, 2600) * np.sin(np.pi * t / .9) ** 2, 3.55, .5, -.2, .4)
# groove opens up with the wall: F# minor to D, on the 120 bpm grid
for b in range(8, 17):
    add(kick(), b * .5, .62); add(hat(), b * .5 + .25, .2, .2)
    if b % 2: add(clap(), b * .5, .26, 0, .3)
for b in np.arange(4, 8.01, .25): add(hat(.03), b + .125, .09, -.3)
for t0, m in ((4, 42), (4.375, 42), (4.75, 45), (5, 38), (5.375, 38), (5.75, 42), (6, 40), (6.375, 40), (6.75, 44), (7, 45), (7.375, 45), (7.75, 44), (8, 38)):
    d = .3 if t0 < 8 else 1.6; t = T(d); add(np.tanh(1.8 * (np.sin(2 * np.pi * hz(m) * t) + .4 * np.sin(4 * np.pi * hz(m) * t))) * np.minimum(1, (d - t) / .05) * np.minimum(1, t / .004) * np.exp(-t * 2), t0, .34, 0, 0)
# the ball's bounces after it escapes, then each letter landing: a stamp plus a rising note
for t0, m, p in ((4, 57, .8), (4.5, 61, 0), (5, 64, -.8)): add(boing(hz(m)), t0, .34, p, .25)
for i, m in enumerate((54, 57, 61, 62, 66)): p = -.7 + .35 * i; add(kick()[:9000] * .6 + np.pad(noise(.08, 150, 1800) * np.exp(-T(.08) * 60), (0, 9000 - 3840)), 5 + .25 * i, .6, p); add(pluck(hz(m + 12)), 5 + .25 * i, .26, p, .4); add(boing(hz(m + 12), .2), 5.25 + .25 * i, .17, p, .3)
t = T(.72); add(sweep(500, 1050, 3, .72) * np.sin(np.pi * t / .72) ** 2, 6.27, .07, -.2, .5)
for i, (t0, m) in enumerate(((7, 61), (7.25, 64), (7.5, 66), (7.75, 69), (8, 73))): p = -.6 + .3 * i; add(kick(), t0, .5, p * .4); add(noise(.09, 150, 2200) * np.exp(-T(.09) * 50), t0, .4, p); add(pluck(hz(m + 12), 1.2), t0, .3, p, .5)
for m in (50, 57, 61, 66, 69, 73): t = T(2); add(pluck(hz(m), 2) + .5 * pluck(hz(m) * 1.003, 2) + .5 * np.sin(2 * np.pi * hz(m) * t) * np.minimum(1, t / .08) * np.exp(-t * .9), 8, .15, (m - 61) / 16, .6)
for i in range(4): t = T(.16); add(np.sin(2 * np.pi * (620 + 160 * t / .16) * t) * np.sin(np.pi * t / .16) ** 2, 8.08 + i * .314, .07 * .6 ** i, .75, .3)   # the crooked frame creaks
L = int(1.4 * SR); ir = rng.standard_normal((L, 2)) * np.exp(-np.arange(L) / SR / .28)[:, None]
for ch in (0, 1): mix[:, ch] += np.fft.irfft(np.fft.rfft(wet[:, ch], N + L) * np.fft.rfft(ir[:, ch], N + L), N + L)[:N] * .03
mix[-int(.45 * SR):] *= np.linspace(1, 0, int(.45 * SR))[:, None]; mix = np.tanh(mix * .95); mix *= .84 / np.abs(mix).max()
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
print("rms dB per second", [round(20 * np.log10(np.sqrt((mix[a * SR:(a + 1) * SR] ** 2).mean()) + 1e-9), 1) for a in range(10)])
