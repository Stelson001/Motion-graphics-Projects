# /// script
# requires-python = "==3.13.*"
# dependencies = ["librosa==1.1.0"]
# ///
"""Turn a song (or a video's soundtrack) into motion cues.
usage: uv run --script analyze.py song.mp3 [-o cues.json] [--fps 60] [--start 0] [--length SECONDS] [--bpm 120] [--clicks check.wav]
Times in the output are seconds from --start. --clicks writes the music with a click on every beat, to check by ear."""
import argparse, json, subprocess, sys, wave
import numpy as np, librosa

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("audio"); ap.add_argument("-o", default="cues.json"); ap.add_argument("--fps", type=float, default=60)
ap.add_argument("--start", type=float, default=0); ap.add_argument("--length", type=float); ap.add_argument("--clicks")
ap.add_argument("--bpm", type=float, help="known tempo; also fixes a half or double guess")
a = ap.parse_args()
SR, HOP = 22050, 128
cut = (["-ss", str(a.start)] if a.start else []); lim = (["-t", str(a.length)] if a.length else [])
raw = subprocess.run(["ffmpeg", "-v", "error", *cut, "-i", a.audio, *lim, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
if raw.returncode or len(raw.stdout) < SR * 4: sys.exit(f"Could not read at least a second of audio: {raw.stderr.decode().strip()[-300:]}")
y = np.frombuffer(raw.stdout, np.float32).copy(); dur = len(y) / SR
if np.abs(y).max() < 1e-4: sys.exit("The audio is silent")

# ---- how suddenly each band gets louder; hits are the peaks
mel = librosa.feature.melspectrogram(y=y, sr=SR, n_fft=1024, hop_length=HOP, n_mels=96, fmax=11000); f = librosa.mel_frequencies(n_mels=96, fmax=11000)
BANDS = {"low": f < 160, "mid": (f >= 160) & (f < 2500), "high": f >= 2500}
db = librosa.power_to_db(mel, ref=np.max, top_db=70); T = np.arange(db.shape[1]) * HOP / SR
EARLY_HIT, EARLY_GRID = .015, .010   # the analysis window sees a sound this much before it starts; measured on synthetic songs
flux = {k: np.maximum(0, np.diff(db[m], axis=1, prepend=db[m][:, :1])).mean(0) for k, m in BANDS.items()}
env = np.maximum(0, np.diff(db, axis=1, prepend=db[:, :1])).mean(0)
if env.max() > 0: env = env / env.max()
norm = {k: v / (v.max() or 1) for k, v in flux.items()}
hits = []
peaks = librosa.onset.onset_detect(onset_envelope=env, sr=SR, hop_length=HOP, backtrack=False, wait=int(.06 * SR / HOP), delta=.06, units="frames")
for p in peaks:
    w = slice(max(0, p - 4), p + 5); s = {k: float(v[w].max()) for k, v in norm.items()}
    hits.append({"t": round(float(T[p]) + EARLY_HIT, 3), "strength": round(float(env[w].max()), 3), "band": max(s, key=s.get)})

# ---- tempo: librosa's estimate, then the one steady grid that best lands on the hits
at = lambda ts: np.interp(ts, T, np.convolve(env, np.hanning(9) / np.hanning(9).sum(), "same"), left=0, right=0)
guess, tracked = librosa.beat.beat_track(onset_envelope=env, sr=SR, hop_length=HOP, start_bpm=a.bpm or 120, units="time"); guess = float(np.atleast_1d(guess)[0])
def fit(centre, spread, n):
    best = (-1, centre, 0)
    for bpm in np.linspace(centre * (1 - spread), centre * (1 + spread), n):
        step = 60 / bpm; off = np.arange(0, step, .004); k = np.arange(int(dur / step) + 1)
        sc = at(off[:, None] + k * step).sum(1) / max(1, dur / step); i = int(sc.argmax())
        if sc[i] > best[0]: best = (float(sc[i]), float(bpm), float(off[i]))
    return best
bpm = offset = None; beats = [float(t) for t in tracked]; steady = False; share = 0.
if a.bpm or guess > 0:
    c = a.bpm or guess; sc, bpm, offset = fit(c, .004 if a.bpm else .06, 21 if a.bpm else 161); sc, bpm, offset = fit(bpm, .002, 41)
    if abs(bpm - round(bpm)) < max(.06, 6 / dur):   # most produced music has a whole-number tempo: prefer it when it fits as well
        s2, b2, o2 = fit(round(bpm), 0, 1)
        if s2 > sc * .97: sc, bpm, offset = s2, b2, o2
    grid = np.arange(offset, dur, 60 / bpm); strong = np.array([h["t"] for h in hits if h["strength"] > .25])
    # steady = in every stretch of the song that has strong hits, they fall on the grid's beats, halves or quarters more than chance
    q = 60 / bpm / 4; err = lambda ts: np.abs((ts - offset - EARLY_HIT + EARLY_GRID + q / 2) % q - q / 2)
    if len(strong) >= 6:
        parts = [p for p in np.array_split(strong, max(1, min(8, len(strong) // 8))) if len(p)]; shares = [float((err(p) < min(.03, q * .22)).mean()) for p in parts]
        share = float(np.mean(shares)); steady = share > .7 and min(shares) > .5
    if steady: beats = [float(t) + EARLY_GRID for t in grid if t + EARLY_GRID < dur]
    else: bpm = 60 / float(np.median(np.diff(tracked))) if len(tracked) > 2 else None

# ---- first beat of the bar, assuming 4/4: the phase with the most bass. A guess.
low = lambda t: float(np.interp(t, T, np.convolve(norm["low"], np.ones(7) / 7, "same")))
phase = int(np.argmax([np.mean([low(t) for t in beats[p::4]] or [0]) for p in range(4)])) if len(beats) >= 8 else 0

# ---- smooth loudness curves, one value per video frame, 0 to 1: fast up, slow down
n = int(np.ceil(dur * a.fps)); ft = np.arange(n) / a.fps; curves = {}
for k, m in {"loud": np.ones(96, bool), **BANDS}.items():
    e = np.sqrt(mel[m].sum(0)); e = np.interp(ft, T, e); e = np.clip(e / (np.percentile(e, 98) or 1), 0, 1); g = np.exp(-1 / (a.fps * .16))
    for i in range(1, n): e[i] = max(e[i], e[i - 1] * g)
    curves[k] = [round(float(v), 3) for v in e]

# ---- places where the music changes character
sections = [0.]
if dur > 12:
    H = 2048; S = librosa.feature.mfcc(y=y, sr=SR, hop_length=H, n_mfcc=13); C = librosa.feature.chroma_stft(y=y, sr=SR, hop_length=H); X = np.vstack([librosa.util.normalize(S, axis=1), librosa.util.normalize(C, axis=1)])
    b = librosa.frames_to_time(librosa.segment.agglomerative(X, int(np.clip(dur / 12, 2, 12))), sr=SR, hop_length=H)
    near = sorted({0., *[min(beats, key=lambda t: abs(t - s)) if beats else float(s) for s in b[1:]]}); sections = near[:1]
    for s in near[1:]:
        if s - sections[-1] > 4 and dur - s > 2: sections.append(s)

r = lambda L: [round(float(v), 3) for v in L]
json.dump({"source": a.audio.split("/")[-1], "start": a.start, "duration": round(dur, 3), "fps": a.fps, "bpm": round(bpm, 2) if bpm else None, "steady": steady, "on_grid": round(share, 2),
           "beats": r(beats), "downbeats_guess": r(beats[phase::4]), "sections": r(sections), "hits": hits, "curves": curves}, open(a.o, "w"))
if a.clicks:
    t = np.arange(int(.03 * SR)) / SR; mix = y / np.abs(y).max() * .55
    for i, b in enumerate(beats):
        c = .5 * np.sin(2 * np.pi * (1600 if (i - phase) % 4 == 0 else 1000) * t) * np.exp(-t * 120); j = int(b * SR); c = c[:max(0, len(mix) - j)]; mix[j:j + len(c)] += c
    with wave.open(a.clicks, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype("<i2").tobytes())
print(f"{a.o}: {dur:.2f} s, {f'{bpm:.2f} BPM' + ('' if steady else ' on average') if bpm else 'no tempo'} ({'steady, first beat ' + format(beats[0], '.3f') + ' s' if steady else f'NOT steady, only {share:.0%} of strong hits on a grid: using tracked beats, check them'}), {len(beats)} beats, {len(hits)} hits, sections at {r(sections)}")
