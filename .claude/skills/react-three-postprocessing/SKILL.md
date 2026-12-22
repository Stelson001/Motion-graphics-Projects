---
name: react-three-postprocessing
description: Camera and film effects for React Three Fiber scenes with @react-three/postprocessing - bloom and glow, depth of field, ambient occlusion, film grain, vignette, colour grading and LUTs, outlines, glitch, halftone, ASCII, pixelation, god rays, shockwave and custom shader effects. Use when a 3D scene needs a cinematic finish, glow, blur, colour grade or a stylised look, or the user names react-postprocessing or EffectComposer.
---

# Effects with react-postprocessing

[pmndrs/react-postprocessing](https://github.com/pmndrs/react-postprocessing) 3.2.2 (MIT) on `postprocessing` 6.39.6 (Zlib), installed from npm.
For React Three Fiber scenes with `WebGLRenderer` only. For plain three.js or `WebGPURenderer`, see `threejs`.

Docs: one page per effect in `references/effects/`, plus `effect-composer.mdx`, `selection.mdx`, `custom-effects.mdx` and `passes/`. Read the
page before using an effect; units and defaults vary.

## Use

`look.jsx` is a ready cinematic finish (contact shadows, bloom, tone mapping, vignette, grain). Copy it beside the scene and render
`<Look />` last. For video, start from the `react-three-rapier` template even without moving bodies: it renders repeatable frames. Put the
composer inside `Scene`, so it restarts with the film.

- **The composer switches off the renderer's tone mapping.** Add `<ToneMapping>` after bloom and depth of field, before vignette and grain, or
  colours shift and highlights clip.
- To make something glow, give its material `emissiveIntensity` above 1 and keep Bloom's `luminanceThreshold` near 1. Lowering the threshold
  makes the whole picture hazy.
- `Outline` and `GodRays` need `<EffectComposer autoClear={false}>`. `SSAO` needs `enableNormalPass`; prefer `N8AO`.
- `ShockWave` does nothing until `ref.current.explode()`; call it from the film's time, not a click.
- `Glitch` uses `Math.random()`, so seed that first for video. `Autofocus` eases over time; drive `DepthOfField` from `t` instead.
- Pick two or three effects that serve the idea. Bloom, aberration, glitch and grain all at once is the stock look.
- Measured on 4 CPU cores without a GPU at 1080p: about 2 s a frame with `look.jsx`, against 0.3-0.5 s without. N8AO, depth of field and
  high multisampling are usually the heavy ones. On a web page, check phones and drop effects under `prefers-reduced-motion` if they move.

## three.js version

`postprocessing` 6.39.6 declares support for three.js below 0.188; this project uses 0.188, allowed by `overrides` in `package.json`. Every
effect was rendered on 0.187 and 0.188 in December 2026: all ran without errors, with only the small lighting and edge differences that three.js
itself shows. When a `postprocessing` release supports 0.188, update it and remove the override. Recheck before raising three.js.
