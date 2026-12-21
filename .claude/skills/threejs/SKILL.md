---
name: threejs
description: Build 3D graphics and 3D motion with three.js (WebGL/WebGPU, TSL shaders). Use when the user asks for three.js, a 3D scene, 3D logo or text, product spin, camera fly-through, particles, GLTF/GLB models, custom shaders, or 3D elements in a web page or rendered video.
---

# three.js

Project wrapper around the official three.js LLM documentation (https://github.com/mrdoob/three.js, r188, MIT).

## Look things up, don't guess

The API changes between releases. In order:

1. `references/llms-full.txt`: official guide, with renderer choice, full starter scenes, GLTF loading and the complete TSL reference. It is long, so list headings with `grep -n '^#'` and read only the section needed.
2. `node_modules/three/src/` and `node_modules/three/examples/jsm/`: JSDoc for the installed version (run `npm install` first if missing).
3. API pages: `https://raw.githubusercontent.com/mrdoob/three.js/r188/docs/pages/<ClassName>.html.md`

## Rules

- Use ES modules: `import * as THREE from 'three'`, and addons from `three/addons/...`. Never use the old global `three.min.js` CDN script.
- Without a bundler, use an import map with a pinned version matching `package.json`.
- Default to `WebGLRenderer`. Use `WebGPURenderer` (`three/webgpu`, `await renderer.init()`) for TSL materials, compute or node post-processing.
- With `WebGPURenderer`, write custom materials in TSL (`three/tsl`), not GLSL strings.

## Motion graphics

- Make every frame a pure function of time: `renderAt(t)` sets all transforms from `t`. Do not accumulate deltas or call unseeded `Math.random()`, so frames render identically.
- Live playback: `renderer.setAnimationLoop((ms) => renderAt(ms / 1000))`.
- Video export: disable the loop and call `renderAt(frame / fps)` once per frame. In Remotion, drive it from `useCurrentFrame()` through `@remotion/three`.
- Ease and overlap movements; linear motion is only for constant spins.
- Set size and camera aspect from the target format (16:9, 9:16, 1:1). Cap live pixel ratio at 2.
- Light with an environment map plus a key light, and set tone mapping deliberately.
- On the web, honour `prefers-reduced-motion` and dispose of geometries, materials, textures and the renderer on teardown.

## Verify

Render several timestamps in headless Chromium and look at the images before calling the work done. A scene that runs without errors can still be black, clipped or badly framed.
