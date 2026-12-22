// renderAt() plumbing: physics advances only when asked, so every render of a frame is identical.
import * as THREE from "three";
import React, { Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Canvas, advance, useThree } from "@react-three/fiber";
import { Physics, useRapier } from "@react-three/rapier";
import { Scene, DURATION, onTime } from "./scene.jsx";

const HZ = 240, W = 1920, H = 1080;           // physics steps a second (a multiple of the frame rate), output size
let api = null, done = 0, restart = null;

function Stepper({ run }) {
  const { step, world } = useRapier(), state = useThree();
  useEffect(() => { api = { step, world, state, run }; done = 0; }, [run]);
  return null;
}
function App() {
  const [run, setRun] = useState(0); restart = () => setRun(r => r + 1);
  return (
    <Canvas frameloop="never" shadows={{ type: THREE.PCFShadowMap }} dpr={1} gl={{ preserveDrawingBuffer: true, antialias: true }} camera={{ fov: 32, near: .1, far: 100 }} style={{ width: W, height: H }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; }}>
      <Suspense fallback={null}>
        {/* a new key rebuilds the world from the start; paused stops the library stepping by itself */}
        <Physics key={run} paused timeStep={1 / HZ} interpolate={false} gravity={[0, -9.81, 0]}><Scene /><Stepper run={run} /></Physics>
      </Suspense>
    </Canvas>
  );
}
const until = async f => { while (!f()) await new Promise(r => setTimeout(r, 10)); };
// Colliders attach a render or two after their bodies. Stepping before that leaves massless bodies hanging, so wait for a steady count.
const settled = async () => { let last = "", same = 0; while (same < 6) { const n = `${api.world.bodies.len()}/${api.world.colliders.len()}`; same = n === last ? same + 1 : 0; last = n; await new Promise(r => setTimeout(r, 10)); } };
createRoot(document.getElementById("root")).render(<App />);   // no StrictMode: it builds the physics world twice

window.ready = until(() => api).then(settled);
window.renderAt = async t => {
  const target = Math.round(t * HZ);
  if (target < done) { const next = api.run + 1; flushSync(() => restart()); await until(() => api.run === next); await settled(); api.state.clock.elapsedTime = 0; }   // going back: replay from 0
  while (done < target) { onTime?.(done / HZ, api.state); api.step(1 / HZ); done++; }
  onTime?.(t, api.state); advance(t);
};
window.shot = async t => { await renderAt(t); return document.querySelector("canvas").toDataURL("image/jpeg", .95).slice(23); };
window.DURATION = DURATION;
if (!navigator.webdriver) ready.then(() => { const t0 = performance.now(); (async function f() { await renderAt(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(f); })(); });
