---
name: react-three-rapier
description: Real 3D physics for React Three Fiber scenes with @react-three/rapier - falling, bouncing, stacking, colliding, joints, springs, ropes, forces and sensors, in web pages, games or rendered video. Use when the user wants objects to drop, tumble, pile up, crash, swing or react physically in 3D, a physics-based web page or game, or names Rapier, react-three-rapier or React Three Fiber physics.
---

# Physics with react-three-rapier

[pmndrs/react-three-rapier](https://github.com/pmndrs/react-three-rapier) 2.2.0 (MIT), installed from npm with React 19 and React Three
Fiber 9. For 3D without physics use `threejs`; for ray-traced renders use `blender-mcp`.

Docs: `references/readme.md` is the official guide. It is long: `grep -n '^#'` it and read the section you need. Exact props are in
`node_modules/@react-three/rapier/dist/declarations/`. `references/addons.md` covers attractors (`@react-three/rapier-addons`, not installed).

## Video

Run `npm install` at the repository root if `node_modules` is missing, then from there:

```bash
cp -r .claude/skills/react-three-rapier/template my-film
node my-film/render.cjs /tmp/check 0.5 1.5 3     # look at a few moments first
node my-film/render.cjs /tmp/frames              # every frame at 60 fps, then encode with ffmpeg
```

Edit `scene.jsx`; `film.jsx` holds the stepping and rarely needs changes. The project folder must sit inside the repository to find its packages.

- Physics can't jump to a time, only play up to it. `renderAt(t)` steps forward at 240 Hz and replays from 0 when asked to go back.
- Tested: the same time gives an identical image forwards, after a rewind, and in a new run. Keep it so: no `Math.random()`, clock reads,
  or `useFrame` deltas. Drive timed cues and the camera from `t` in `onTime`.
- Don't use React StrictMode, `timeStep="vary"` or interpolation in a render.
- Measured on 4 CPU cores without a GPU: about 0.3-0.4 s a frame at 1080p for 36 objects.
- To land on a composed ending, simulate and pick a good seed, or blend to final poses with `kinematicPosition` bodies.
- For sound, collect hit times and strength with `onContactForce` or `onCollisionEnter` rather than guessing them.

## Web page

Use plain `<Physics>` inside `<Canvas>` and `<Suspense>`; it steps itself. Honour `prefers-reduced-motion`, pause off screen, and cap `dpr` at 2.

## Gotchas

- Bodies gain colliders a moment after mounting; stepping before then leaves them weightless. The template waits for this.
- Move bodies through their ref (`applyImpulse`, `setNextKinematicTranslation`), not by changing `position` each frame.
- Prefer `cuboid`, `ball` or `hull` colliders. `trimesh` is hollow and unreliable on moving bodies.
- Give fast or small bodies `ccd`, or they pass through thin walls. Make floors thick `CuboidCollider`s.
- Keep sizes roughly 0.1-10 units, as if in metres. Add `debug` to `<Physics>` to see the colliders.
- Glow, grain, depth of field and colour: `react-three-postprocessing`.
- Many copies of one shape: `InstancedRigidBodies`.
