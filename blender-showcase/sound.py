"""Synthesises the soundtrack from cues.json (the simulation's own contact times). usage: sound.py out.wav"""
import json, sys, wave
import numpy as np
SR = 48000; N = SR * 10; c = json.load(open(__file__.replace("sound.py", "cues.json"))); fps = c["fps"]
rng = np.random.default_rng(3); mix = np.zeros((N, 2)); T = lambda f: (f - 1) / fps
def add(s, t, g=1, pan=0):
    i = int(t * SR); s = s[:max(0, N - i)]; a = (pan + 1) * np.pi / 4; mix[i:i + len(s), 0] += s * g * np.cos(a); mix[i:i + len(s), 1] += s * g * np.sin(a)
def lp(x, hz): 
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / hz) ** 4), len(x))
def modes(freqs, decays, gains, dur):
    t = np.arange(int(dur * SR)) / SR; return sum(g * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, d, g in zip(freqs, decays, gains))
def click(ms, hz): n = int(ms / 1000 * SR * 6); return lp(rng.standard_normal(n), hz) * np.exp(-np.arange(n) / (ms / 1000 * SR))
def pad(a, b): n = max(len(a), len(b)); return np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b)))
SCALE = [0, 2, 4, 7, 9]  # the line climbs a pentatonic scale as it falls
def tap(kind, i):
    f = 220 * 2 ** ((SCALE[i % 5] + 12 * (i // 5 % 2)) / 12)
    if kind == "plastic": return pad(modes([f * 2, f * 5.1], [.03, .012], [.5, .3], .2), click(3, 5000) * .7)
    if kind == "wood": return pad(modes([f * 2, f * 5.4, f * 9], [.055, .02, .01], [.8, .3, .15], .3), click(2, 3000) * .5)
    if kind == "glass": return pad(modes([f * 8, f * 13.6, f * 21], [.28, .15, .08], [.3, .16, .08], 1.2), click(1, 12000) * .3)
    return modes([f * 4, f * 8.02, f * 11.9, f * 16.4], [.7, .45, .3, .2], [.26, .16, .12, .07], 2)
# ball rolling in, then the knock
t = np.arange(int(T(c["ball"]) * SR)) / SR; add(lp(rng.standard_normal(len(t)), 260) * (.5 + .5 * np.sin(2 * np.pi * 3.2 * t) ** 2) * (t / t[-1]) ** .7, 0, .9)
add(pad(modes([95, 190, 1240], [.12, .06, .03], [1, .4, .3], .6), click(4, 4000)), T(c["ball"]), .55)
for i, (h, k) in enumerate(zip(c["hits"], c["kinds"])):
    if i: add(tap(k, i), T(h) + rng.uniform(-.006, .006), .3 * rng.uniform(.8, 1.1), .35 * np.sin(i * 1.3))
# button, power-down, neon strike and hum
p = T(c["press"]); add(pad(modes([70, 140], [.16, .08], [1, .5], .7), click(3, 3500)), p, .75)
t = np.arange(int(.32 * SR)) / SR; add(np.sin(2 * np.pi * np.cumsum(240 * np.exp(-t * 9) + 30) / SR) * np.exp(-t * 6), p + .04, .4)
for df, g in ((8, .5), (12, .7), (17, 1)): add(pad(click(9, 9000), modes([120, 240, 3600], [.05, .04, .01], [.5, .3, .2], .3)), T(c["press"] + df), .3 * g)
on = T(c["press"] + 17); n = N - int(on * SR); t = np.arange(n) / SR; env = np.minimum(1, t / .05)
add(sum(np.sin(2 * np.pi * 60 * k * t) / k ** 1.3 for k in (1, 2, 3, 4, 6, 8)) * env * .055, on)
for j, s in enumerate((-12, 0, 7, 12, 16, 23)):  # warm chord blooms with the light
    f = 220 * 2 ** (s / 12); w = sum(np.sin(2 * np.pi * f * k * (1 + d) * t + j) / k ** 2 for k in (1, 2, 3) for d in (-.0015, .0015)); add(w * np.minimum(1, t / .5) * .05, on, 1, (j - 2.5) / 4)
# small room, fades, normalise
ir = rng.standard_normal((int(.9 * SR), 2)) * np.exp(-np.arange(int(.9 * SR)) / SR / .2)[:, None]; L = N + len(ir)
for ch in (0, 1): mix[:, ch] += np.fft.irfft(np.fft.rfft(mix[:, ch], L) * np.fft.rfft(ir[:, ch], L), L)[:N] * .012
mix[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None] ** 1.5; mix = np.tanh(mix / np.abs(mix).max() * 1.4); mix *= .84 / np.abs(mix).max()
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
for a in range(10): print(a, "s rms dB", round(20 * np.log10(np.sqrt((mix[a * SR:(a + 1) * SR] ** 2).mean()) + 1e-9), 1))
