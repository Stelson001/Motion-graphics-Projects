import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import * as K from './kit3d';
import {THREE} from './kit3d';
import '@fontsource/montserrat/800.css'; import '@fontsource/montserrat/700.css'; import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/roboto/400.css'; import '@fontsource/roboto/500.css'; import '@fontsource/roboto/700.css'; import '@fontsource/roboto/900.css';

export const fontsReady = () => Promise.all([['800', 'Montserrat'], ['700', 'Montserrat'], ['400', 'Roboto'], ['500', 'Roboto'], ['700', 'Roboto'], ['900', 'Roboto']].map(([w, f]) => document.fonts.load(`${w} 40px ${f}`, 'Aa0₦•≈→')));
export type Ctx = {scene: THREE.Scene; camera: THREE.PerspectiveCamera; ui: Record<string, THREE.Texture>; look: (p: [number, number, number], t: [number, number, number], roll?: number) => void};
type Props = {build: (c: Ctx) => void; bg?: K.Bg; ui?: string[]; fov?: number; exposure?: number; mood?: 'violet' | 'light'; bloom?: number; /** Slide the whole picture down by this many pixels without changing its perspective. */ down?: number; style?: React.CSSProperties};

export const Stage: React.FC<Props> = ({build, bg, ui = [], fov = 26, exposure = 1, mood = 'violet', bloom = 0.35, down = 0, style}) => {
  const ref = useRef<HTMLCanvasElement>(null), glow = useRef<HTMLCanvasElement>(null); const [handle] = useState(() => delayRender('3D stage', {timeoutInMilliseconds: 240000}));
  useLayoutEffect(() => { (async () => {
    await fontsReady(); const W = 1080, H = 1920; const loader = new THREE.TextureLoader(); const tx: Record<string, THREE.Texture> = {};
    await Promise.all(ui.map(async (n) => { tx[n] = await loader.loadAsync(staticFile(`ui/${n}.png`)); }));
    const r = new THREE.WebGLRenderer({canvas: ref.current!, antialias: true, alpha: !bg, preserveDrawingBuffer: true}); r.setPixelRatio(1); r.setSize(W, H, false); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = exposure; r.setClearColor(0, 0);
    const scene = new THREE.Scene(); scene.environment = K.studio(r, mood); if (bg) scene.add(K.backdrop(bg));
    const camera = new THREE.PerspectiveCamera(fov, W / H, 0.5, 200);
    const look: Ctx['look'] = (p, t, roll = 0) => { camera.position.set(...p); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(...t); };
    look([0, 0, 34], [0, 0, 0]); build({scene, camera, ui: tx, look}); let room: THREE.Texture | null = null;
    // three ignores a material's envMapIntensity when it lights from scene.environment, so give each material the room directly
    const light = (o: THREE.Object3D, env: THREE.Texture) => { const e = o.userData.neutral ? (room ??= K.studio(r, 'neutral')) : env; if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshPhysicalMaterial) o.material.envMap = e; o.children.forEach((c) => light(c, e)); };
    light(scene, scene.environment);
    if (down) camera.setViewOffset(W, H, 0, -down, W, H);
    if (bloom && glow.current) { const g = glow.current.getContext('2d')!; g.filter = 'brightness(0.82) contrast(5) blur(9px)'; 
      // UI is blacked out of the glow pass so white screens stay crisp and their text stays dark
      const faces: THREE.MeshBasicMaterial[] = []; scene.traverse((o) => { if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshBasicMaterial && o.material.map && !o.material.transparent) faces.push(o.material); });
      const keep = faces.map((m) => m.color.clone()); faces.forEach((m) => m.color.set(0)); r.render(scene, camera); g.drawImage(ref.current!, 0, 0, 270, 480); faces.forEach((m, i) => m.color.copy(keep[i])); }
    r.render(scene, camera);
    continueRender(handle);
  })().catch((e) => { throw e; }); }, []);
  return <AbsoluteFill style={style}><canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', width: 1080, height: 1920}} /><canvas ref={glow} width={270} height={480} style={{position: 'absolute', width: 1080, height: 1920, mixBlendMode: 'screen', opacity: bloom}} /></AbsoluteFill>;
};
