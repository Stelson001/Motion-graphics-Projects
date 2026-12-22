---
name: clawd-animation
description: Make hand-painted 2D cartoon videos with p5.js and p5.brush, with brush strokes, boiling ink lines and an acted character. Includes a ready character (Clawd, with 31 emotions, turns, hats and dances) and a kit for painting your own characters. Use when the user wants a cartoon, mascot or character animation, a hand-drawn, painted, storybook or watercolour look, a short story with a character, or mentions Clawd or ClaudeAnimationBase.
---

# Hand-painted character animation

From [JohnHeibel/ClaudeAnimationBase](https://github.com/JohnHeibel/ClaudeAnimationBase) (commit 0ac8bf2, MIT), unmodified in `kit/`
except that the 6.5 MB `docs/emotions.webp` is left out.

## Start

```bash
.claude/skills/clawd-animation/new.sh my-cartoon     # copies the kit into a new folder and installs its packages
```

Work in that folder, never in `kit/`. **Read all of `ANIMATION_GUIDE.md` before drawing**, and look at `docs/emotions.jpg` and
`docs/views.jpg`. Follow its workflow: `STORYBOARD.md` first, then one shot at a time, checking contact sheets and strips.
Put scenes in `src/scenes/<name>.js` and replace the `demo.js` script tag in `studio.html`; the demo is an example, not a base.
The guide avoids on-screen text and 3D. If the user asks for either, do what they ask.

## Render in a cloud session (no GPU)

Run from the project folder, and add `--soft-gl` to every command:

```bash
export CHROME_PATH=/opt/pw-browsers/chromium
node render.mjs --sheet=0.5,1.5,2.5 --soft-gl --out=out/check/sheet.jpg
node render.mjs --frames --workers=2 --soft-gl       # resumable; run in the background
node render.mjs --encode --out=out/video.mp4
```

- Measured on 4 CPU cores at 1920x1080: flat `wash` scene 2-4 s a frame; the demo's watercolour `fill` shapes 13-23 s.
  At 24 fps, 10 seconds is 240 frames. Prefer `wash`, use few `fill` shapes, and time a frame of each shot before the full render.
- `--frames` skips frames already in `out/frames`. Delete those a scene change affects, or old drawings stay in the video.
- `WebGL: INVALID_OPERATION ... not from the associated program` warnings are harmless. Any other page error is real.
- There is no sound unless you supply it: `--audio=file` on `--encode` or `--clip`. Set `bpm` in `src/config.js` to match.

## Notes

- Clawd is Anthropic's Claude Code mascot; the MIT licence covers this code, not the character's brand. For the user's own brand or
  anything commercial, design an original character with the same tools, and say why.
- `npm audit` reports known issues in the kit's pinned rendering packages. Only render the project's own local files with it.
- `studio.html` loads one font from Google, used only for `letter()`.
