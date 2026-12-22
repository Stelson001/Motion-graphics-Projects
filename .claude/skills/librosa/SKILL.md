---
name: librosa
description: Analyse music and audio with librosa to sync motion to it - tempo, beats, bars, individual hits, loudness curves for bass, mids and highs, and section changes. Use when the user supplies a song, voiceover or video soundtrack and wants cuts, animation or visuals timed to it, wants an audio visualiser or lyric or music video, asks for a track's BPM, or wants to check that a film's sound and picture line up.
---

# Music analysis for motion

[librosa](https://github.com/librosa/librosa) 1.1.0 (ISC). Nothing to install: `uv` fetches it on first use (Python 3.13). Allow about 20 seconds
a run, mostly start-up. Needs ffmpeg, so any audio or video file works.

```bash
uv run --script .claude/skills/librosa/analyze.py song.mp3 -o my-film/cues.json --fps 60 --clicks /tmp/check.wav
uv run --script .claude/skills/librosa/analyze.py song.mp3 --start 42 --length 10 -o my-film/cues.json   # one passage; times restart at 0
```

`cues.json` holds `bpm`, `steady`, `beats`, `downbeats_guess`, `sections`, `hits` (time, strength 0-1, band) and `curves` (`loud`, `low`, `mid`,
`high`, one 0-1 value per frame). Copy `cues.js` beside the film for pure functions of time: `M.pulse(t)`, `M.bar(t)`, `M.hit(t, "low")`,
`M.level(t, "high")`, `M.beat(t)`, `M.phase(t)`, `M.section(t)`.

## Trust

- librosa's own beat list wobbles, by up to 0.27 s in one test. The script fits one steady grid instead: within 0.002 s on test songs at 97.3,
  120 and 140 BPM.
- `steady: false` means live playing, a changing tempo, speech, or no clear beat. The beats are then librosa's (48 of 57 right within 0.04 s on a
  speeding-up test). Time to `hits` instead, or ask the user for the BPM and pass `--bpm`.
- Tempo can come out half or double. If the motion feels wrong, rerun with `--bpm`.
- `downbeats_guess` assumes 4/4 and picks the beat with most bass. `sections` are rough. Treat both as suggestions.
- You can't hear the result. Offer the user the `--clicks` file, which plays a click on every beat (higher on guessed bar starts).

## Use it well

- Big moves on bars or sections, small ones on beats, texture on `level`. Moving everything on every beat is tiring.
- Start a move early so it *arrives* on the beat: anticipation before, impact on it, settle after.
- Cut on the beat or up to 2 frames before it, not after.
- To check a finished film, analyse its MP4 and compare `hits` with the film's own cue times.
- Use only music the user has the right to publish; ask when it is a commercial song.

For anything else (pitch, chords, separating drums from melody), write a script with the same header as `analyze.py`. Load audio through ffmpeg.
