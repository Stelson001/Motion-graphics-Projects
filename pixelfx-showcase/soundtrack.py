"""Chiptune score and sound effects, placed on the hit times in cues.json. Usage: soundtrack.py out.wav"""
import json, os, sys, wave, numpy as np
SR = 48000; N = SR * 10; T = np.arange(N) / SR; rng = np.random.default_rng(5); mix = np.zeros((N, 2))
cues = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cues.json')))
def add(t, x, g, pan=0):
    i = int(t * SR); x = x[max(0, -i):]; i = max(0, i); x = x[:N - i] * g
    mix[i:i+len(x), 0] += x * np.sqrt((1 - pan) / 2); mix[i:i+len(x), 1] += x * np.sqrt((1 + pan) / 2)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def tone(f, d, duty=.5, decay=4, tri=False):
    n = int(d * SR); t = np.arange(n) / SR; ph = np.cumsum(np.broadcast_to(f, n)) / SR % 1
    x = np.round((4 * np.abs(ph - .5) - 1) * 7) / 7 if tri else np.where(ph < duty, 1., -1.)
    return x * np.exp(-t * decay) * np.minimum(1, (d - t) / .01) * np.minimum(1, t / .002)
def noise(d, rate0, rate1, decay):
    """Game Boy style noise: random steps held at a falling rate."""
    n = int(d * SR); t = np.arange(n) / SR; ph = np.cumsum(rate0 * (rate1 / rate0) ** (t / d)) / SR; return rng.uniform(-1, 1, int(ph[-1]) + 2)[ph.astype(int)] * np.exp(-t * decay)
def sweep(a, b, d, **k): return tone(a * (b / a) ** (np.arange(int(d * SR)) / (d * SR)), d, **k)
# music: 150 BPM, A minor; the bass and drums drop out as the meteor falls and return on the wall
S16 = .1; prog = [57, 53, 60, 55]
for i in range(100):
    t = i * S16; bar = i // 16; root = prog[bar % 4]; quiet = 5.1 <= t < 7.3
    if t > 9.2: break
    arp = root + [0, 7, 12, 15 if root == 57 else 16, 19, 15 if root == 57 else 16, 12, 7][i % 8] + 12
    add(t, tone(hz(arp), .11, .25, 14), .04 if quiet else .06, .45 if i % 2 else -.45)
    if not quiet:
        if i % 2 == 0: add(t, tone(hz(root - 12 - (12 if root > 57 else 0)), .18, tri=True, decay=3), .2)
        if i % 8 == 0: add(t, sweep(170, 42, .18, tri=True, decay=10), .34)
        if i % 8 == 4: add(t, noise(.16, 11000, 5000, 20), .11)
        add(t, noise(.03, 20000, 20000, 90), .035, .2)
lead = [(0, 76, 3), (3, 74, 3), (6, 72, 2), (8, 69, 6), (16, 72, 3), (19, 74, 3), (22, 76, 2), (24, 81, 6), (32, 79, 3), (35, 76, 3), (38, 74, 2), (40, 76, 8)]
for s, m, d in lead: add(s * S16, tone(hz(m), d * S16, .5, 3), .065)
# effects on the picture's own cues
for c in cues:
    t = c['t']
    if c['k'] == 'wipe': add(t + .05, noise(.35, 2500, 16000, 5), .12)
    if c['k'] == 'pillar' and t + .55 < 5: add(t + .4, sweep(90, 500 + 90 * c['n'], .4, duty=.25, decay=5), .06, -.6 + .3 * c['n']); add(t + .55, noise(.5, 6000, 900, 6), .14, -.6 + .3 * c['n'])
    if c['k'] == 'hit':
        big = c['stop'] >= .2; meteor = 'meteor' in c['id']
        add(t - .09, noise(.09, 5000, 15000, 4), .09)                                   # swing
        add(t, noise(1.3 if meteor else .5 if big else .16, 9000, 500, 3 if meteor else 7 if big else 20), .5 if meteor else .34 if big else .24)
        add(t, sweep(240, 34, 1. if meteor else .3, tri=True, decay=3 if meteor else 9), .55 if meteor else .4)
        if big: [add(t + .06 + k * .05, tone(hz(m), .16, .25, 12), .08, .3) for k, m in enumerate((81, 85, 88, 93))]
add(5.55, sweep(1800, 220, .76, duty=.25, decay=.3), .05, .3); add(5.05, sweep(110, 330, .5, tri=True, decay=1), .12, -.5)   # charge, then the meteor whistles down
add(7.45, sweep(150, 1300, 1.0, duty=.25, decay=.2) * np.linspace(.2, 1, SR), .05)      # zoom out
for i in range(7): add(8.5 + i * .05, tone(hz([69, 72, 76, 81, 84, 88, 93][i]), .14, .5, 10), .08, -.45 + .15 * i)
for m, p in ((45, 0), (57, 0), (69, -.4), (76, .4), (81, -.2), (85, .2)): add(8.95, tone(hz(m), 1.0, .5 if m > 60 else .5, 2.2, tri=m < 60), .15 if m < 60 else .055, p)
mix *= np.clip((10 - T) / .25, 0, 1)[:, None]
mix = np.tanh(mix * 1.4 / np.abs(mix).max() * 1.2); mix *= .89 / np.abs(mix).max()
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
