import React from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";

export const DURATION = 4;
// Seeded: never Math.random() here, or each render differs
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const COLORS = ["#ff5a36", "#ffc52e", "#2b50ff", "#0a8f5b", "#f7efe2"];

// Runs before every physics step and again before drawing: put camera moves and timed cues here, computed from t
export function onTime(t, { camera }) { camera.position.set(Math.sin(t * .25) * 17, 7, Math.cos(t * .25) * 17); camera.lookAt(0, 1.6, 0); }

export function Scene() {
  return <>
    <color attach="background" args={["#d9d4ea"]} /><fog attach="fog" args={["#d9d4ea", 20, 42]} />
    <hemisphereLight intensity={1.6} groundColor="#8f86b8" />
    <directionalLight position={[5, 9, 4]} intensity={3} castShadow shadow-mapSize={[2048, 2048]}>
      <orthographicCamera attach="shadow-camera" args={[-8, 8, 8, -8, .1, 30]} />
    </directionalLight>
    <RigidBody type="fixed" colliders={false} friction={.9}>
      <CuboidCollider args={[30, .5, 30]} position={[0, -.5, 0]} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[120, 120]} /><meshStandardMaterial color="#d9d4ea" /></mesh>
    </RigidBody>
    {Array.from({ length: 36 }, (_, i) => (
      <RigidBody key={i} colliders={i % 2 ? "ball" : "cuboid"} restitution={.45} friction={.7}
        position={[(rnd(i) - .5) * 2.4, 2.5 + i * .55, (rnd(i + 99) - .5) * 2.4]} rotation={[rnd(i + 7) * 3, rnd(i + 8) * 3, 0]}>
        <mesh castShadow receiveShadow>{i % 2 ? <sphereGeometry args={[.42, 48, 32]} /> : <boxGeometry args={[.75, .75, .75]} />}<meshStandardMaterial color={COLORS[i % 5]} roughness={.35} /></mesh>
      </RigidBody>
    ))}
  </>;
}
