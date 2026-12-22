# Lazervault: Your crypto. Your everyday money.
9:16 film, 1080 x 1920, 30 fps, 95.7 s. Remotion for the cut and type, three.js for the phones, coins and light.

1. `npm install`
2. `python3 tools/broll.py <cache>` fetches the Pexels clips, then `python3 tools/clips.py <cache>` cuts the seven shots
3. `python3 tools/headroom.py public/clip/s02a.mp4 337` and the same for `s02c` (repaints the wall above her head)
4. `python3 tools/sound.py <voiceover.mp3>` makes the music, effects and the mix
5. `node tools/film.mjs stills <dir> <seconds...>` to check frames, `node tools/film.mjs chunk <out.mp4> <first> <last>` to render

`src/film/Film.tsx` holds every scene; all times are film seconds read off the voiceover. `src/frames.tsx` holds the approved styleframes.
