// Animated 3D stage. One WebGL renderer is shared by every scene in the page; each scene is built once,
// then only posed and drawn per frame. Fast moves are drawn several times inside the frame and averaged: real motion blur.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import * as K from '../kit3d'; import {THREE} from '../kit3d'; import {fontsReady} from '../Stage';

const W = 1080, H = 1920;
export type Mood = 'violet' | 'light';
export type Cam = {pos: number[]; to: number[]; roll?: number; fov: number; down?: number};
export type Live3D = {scene: THREE.Scene; ui: Record<string, THREE.Texture>; img: Record<string, HTMLImageElement>; bg: THREE.Mesh | null; cam: (c: Cam) => void; camera: THREE.PerspectiveCamera; mood: (m: Mood) => void};
type Build = (c: Live3D) => (t: number) => void;

let shared: {r: THREE.WebGLRenderer; envs: Record<string, THREE.Texture>} | null = null;
const gpu = () => { if (shared) return shared; const r = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true}); r.setPixelRatio(1); r.setSize(W, H, false); r.toneMapping = THREE.NeutralToneMapping; r.setClearColor(0, 0);
  return (shared = {r, envs: {violet: K.studio(r, 'violet'), light: K.studio(r, 'light'), neutral: K.studio(r, 'neutral')}}); };
const images: Record<string, Promise<HTMLImageElement>> = {}, textures: Record<string, THREE.Texture> = {};
const image = (n: string) => (images[n] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('ui ' + n)); i.src = staticFile(n.includes('/') ? n : `ui/${n}.png`); }));
const texture = (n: string, i: HTMLImageElement) => (textures[n] ??= Object.assign(new THREE.Texture(i), {needsUpdate: true, colorSpace: THREE.SRGBColorSpace}));
const each = (o: THREE.Object3D, neutral: boolean, f: (m: THREE.MeshPhysicalMaterial, neutral: boolean) => void) => { const n = neutral || !!o.userData.neutral; if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshPhysicalMaterial) f(o.material, n); o.children.forEach((c) => each(c, n, f)); };

/** The living gradient, painted once per frame at a third of the size (it has no hard edges), then laid behind the scene with fresh dither so it never bands. */
const living = (o: K.Bg) => { const fluid = K.backdrop(o), room = new THREE.Scene(), eye = new THREE.Camera(); room.add(fluid); const rt = new THREE.WebGLRenderTarget(W / 3, H / 3, {type: THREE.HalfFloatType, depthBuffer: false});
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({depthTest: false, depthWrite: false, toneMapped: false, uniforms: {m: {value: rt.texture}, ho: {value: 0}}, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,1.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D m;uniform float ho;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}void main(){vec3 c=texture2D(m,v).rgb;c+=(h(gl_FragCoord.xy+.37)-.5)/255.*1.5*(.02+sqrt(max(c,0.)));gl_FragColor=vec4(c,ho>0.?smoothstep(ho-.10,ho+.02,length(vec2(v.x,v.y*1.7778)-vec2(.5,.62))):1.);
#include <colorspace_fragment>
}`})); quad.frustumCulled = false; quad.renderOrder = -100; quad.userData.fluid = (fluid.material as THREE.ShaderMaterial).uniforms;
  return {quad, paint: (r: THREE.WebGLRenderer) => { if (!quad.visible) return; r.setRenderTarget(rt); r.render(room, eye); r.setRenderTarget(null); }}; };

/** `t` is film time in seconds. `blur` lists [from, to] windows that get motion blur (third value: samples). */
export const Live: React.FC<{t: number; build: Build; bg?: K.Bg; ui?: string[]; mood?: Mood; bloom?: number; exposure?: number; blur?: [number, number, number?][]; style?: React.CSSProperties}> = ({t, build, bg, ui = [], mood = 'violet', bloom = 0.35, exposure = 1, blur = [], style}) => {
  const view = useRef<HTMLCanvasElement>(null), glow = useRef<HTMLCanvasElement>(null), draw = useRef<((t: number) => void) | null>(null); const [ready, setReady] = useState(false); const [handle] = useState(() => delayRender('scene build', {timeoutInMilliseconds: 300000}));
  useLayoutEffect(() => { let scene: THREE.Scene | null = null; (async () => {
    await fontsReady(); const {r, envs} = gpu(); const list = await Promise.all(ui.map(image)); const tx: Record<string, THREE.Texture> = {}, im: Record<string, HTMLImageElement> = {}; ui.forEach((n, i) => { im[n] = list[i]; tx[n] = texture(n, list[i]); });
    scene = new THREE.Scene(); const back = bg ? living(bg) : null; if (back) scene.add(back.quad); const camera = new THREE.PerspectiveCamera(26, W / H, 0.5, 200); let now: Mood | '' = '';
    const setMood = (m: Mood) => { if (m === now) return; now = m; scene!.environment = envs[m]; each(scene!, false, (mt, n) => { mt.envMap = n ? envs.neutral : envs[m]; }); };
    const cam = (c: Cam) => { const a = c.roll ?? 0; camera.fov = c.fov; camera.position.set(c.pos[0], c.pos[1], c.pos[2]); camera.up.set(Math.sin(a), Math.cos(a), 0); camera.lookAt(c.to[0], c.to[1], c.to[2]); if (c.down) camera.setViewOffset(W, H, 0, -c.down, W, H); else camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); };
    const pose = build({scene, ui: tx, img: im, bg: back?.quad ?? null, cam, camera, mood: setMood}); setMood(mood);
    const faces: THREE.MeshBasicMaterial[] = []; scene.traverse((o) => { if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshBasicMaterial && o.material.map && !o.material.transparent) faces.push(o.material); });
    draw.current = (at) => {
      const g = view.current!.getContext('2d')!; const w = blur.find(([a, b]) => at >= a && at <= b), n = w ? w[2] ?? 9 : 1; r.toneMappingExposure = exposure; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
      pose(at); back?.paint(r);
      if (bloom && glow.current) { const q = glow.current.getContext('2d')!; q.clearRect(0, 0, 270, 480); q.filter = 'brightness(0.82) contrast(5) blur(9px)'; const keep = faces.map((m) => m.color.clone()); faces.forEach((m) => m.color.set(0)); r.setViewport(0, 0, W / 4, H / 4); r.render(scene!, camera); q.drawImage(r.domElement, 0, H * 0.75, W / 4, H / 4, 0, 0, 270, 480); faces.forEach((m, i) => m.color.copy(keep[i])); r.setViewport(0, 0, W, H); }
      // half-frame shutter, centred on the frame
      for (let i = 0; i < n; i++) { pose(at + (n > 1 ? ((i + 0.5) / n - 0.5) * (0.6 / 30) : 0)); r.render(scene!, camera); g.globalCompositeOperation = i ? 'source-over' : 'copy'; g.globalAlpha = 1 / (i + 1); g.drawImage(r.domElement, 0, 0); }
    };
    setReady(true);
  })().catch((e) => { throw e; });
  return () => { scene?.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); const m = o.material as THREE.MeshBasicMaterial; if (m.map instanceof THREE.CanvasTexture) m.map.dispose(); m.dispose?.(); } }); draw.current = null; continueRender(handle); }; }, []);
  useLayoutEffect(() => { if (ready && draw.current) { draw.current(t); continueRender(handle); } }, [t, ready]);
  return <AbsoluteFill style={style}><canvas ref={view} width={W} height={H} style={{position: 'absolute', width: W, height: H}} />{bloom ? <canvas ref={glow} width={270} height={480} style={{position: 'absolute', width: W, height: H, mixBlendMode: 'screen', opacity: bloom}} /> : null}</AbsoluteFill>;
};

export type Px = CanvasRenderingContext2D;
/** A phone screen that can change: drawn in the app's own 720 x 1612 grid. Only redrawn when `key` changes. */
export const screen = () => { const c = document.createElement('canvas'); c.width = 1080; c.height = 2418; const x = c.getContext('2d')!; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; let last = '';
  return {tex, draw: (key: string, f: (x: Px) => void) => { if (key === last) return; last = key; x.setTransform(1.5, 0, 0, 1.5, 0, 0); x.globalAlpha = 1; f(x); tex.needsUpdate = true; }}; };
export const page = (x: Px, i: HTMLImageElement, dx = 0, dy = 0) => x.drawImage(i, dx, dy, 720, 1612);
/** Press feedback: the control dims, then a ripple runs out from the finger. p runs 0 to 1. */
export const press = (x: Px, a: number, b: number, w: number, h: number, r: number, p: number, c = '255,255,255') => { if (p <= 0 || p >= 1) return; x.save(); x.beginPath(); x.roundRect(a, b, w, h, r); x.clip(); x.fillStyle = `rgba(${c},${0.22 * (1 - p)})`; x.fillRect(a, b, w, h); x.fillStyle = `rgba(${c},${0.5 * (1 - p)})`; x.beginPath(); x.arc(a + w / 2, b + h / 2, (Math.max(w, h) * 0.75) * (1 - (1 - p) ** 3), 0, 7); x.fill(); x.restore(); };
export const place = (o: THREE.Object3D, v: number[]) => { o.position.set(v[0], v[1], v[2]); o.rotation.set(v[3], v[4], v[5]); o.scale.setScalar(Math.max(v[6], 0.0001)); o.visible = v[6] > 0.001; };
export const setBg = (m: THREE.Mesh | null, o: K.Bg & {hole?: number}) => { if (!m) return; const u = m.userData.fluid; if (o.t !== undefined) u.t.value = o.t; if (o.glow) u.g.value.set(...o.glow); if (o.kick) u.k.value.set(...o.kick); if (o.light !== undefined) u.li.value = o.light; if (o.folds !== undefined) u.fo.value = o.folds; if (o.hole !== undefined) { const a = m.material as THREE.ShaderMaterial; a.uniforms.ho.value = o.hole; a.transparent = a.depthTest = o.hole > 0; } };
