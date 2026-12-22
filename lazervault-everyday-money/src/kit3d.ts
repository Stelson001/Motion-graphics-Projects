// Reusable 3D kit: studio lighting, titanium phone, coins, glass ₦, ribbons, lifted UI cards, living background.
// Everything is a pure function of its inputs, so the same kit drives stills now and frames later.
import * as THREE from 'three';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
import ClipperLib from 'clipper-lib';

export const C = {deep: '#1A0B3D', ink: '#0B0614', violet: '#5B21D6', accent: '#7C3AED', light: '#E6D9FF', orange: '#FF7A00', white: '#F8F9FF', green: '#10B981'};
const PH = {w: 7.42, h: 16.1, d: 0.8, r: 1.12, bezel: 0.15, rim: 0.11};
export const SCREEN = {w: PH.w - 2 * (PH.bezel + PH.rim), h: 0, r: 0};
SCREEN.h = SCREEN.w * (1612 / 720); SCREEN.r = PH.r - PH.rim - PH.bezel * 0.75;
PH.h = SCREEN.h + 2 * (PH.bezel + PH.rim);

/** Continuous-curvature (squircle) rounded rectangle. */
export const roundRect = (w: number, h: number, r: number, n = 2.6, Type: any = THREE.Shape) => {
  const s = new Type(); const pts: THREE.Vector2[] = []; const k = 18; r *= 1.12;
  const corner = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i <= k; i++) {
      const a = a0 + (i / k) * Math.PI / 2, c = Math.cos(a), q = Math.sin(a);
      pts.push(new THREE.Vector2(cx + r * Math.sign(c) * Math.abs(c) ** (2 / n), cy + r * Math.sign(q) * Math.abs(q) ** (2 / n)));
    }
  };
  corner(w / 2 - r, h / 2 - r, 0); corner(-w / 2 + r, h / 2 - r, Math.PI / 2); corner(-w / 2 + r, -h / 2 + r, Math.PI); corner(w / 2 - r, -h / 2 + r, 1.5 * Math.PI);
  s.setFromPoints(pts); s.closePath(); return s;
};
const planarUV = (g: THREE.BufferGeometry, w: number, h: number) => {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[2 * i] = p.getX(i) / w + 0.5; uv[2 * i + 1] = p.getY(i) / h + 0.5; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
};
/** Softbox studio. `mood` shifts the kicker colours; everything reflective in the film sees this room. */
export const studio = (renderer: THREE.WebGLRenderer, mood: 'violet' | 'light' | 'neutral' = 'violet') => {
  const n = mood === 'neutral'; // coins see a near-white room, so green stays green and gold stays gold
  const s = new THREE.Scene(); const add = (c: string, i: number, w: number, h: number, p: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide}));
    m.position.set(...p); m.lookAt(0, 0, 0); s.add(m);
  };
  s.background = new THREE.Color(mood === 'light' ? '#8d86a8' : n ? '#3a3542' : '#120826').multiplyScalar(mood === 'light' ? 1 : 0.9);
  add('#ffffff', 9, 9, 3.2, [1.5, 9, 3]);        // overhead softbox
  add('#fff7ee', 11, 1.3, 13, [-8.5, 1, 4.5]);   // tall key strip, left
  add(n ? '#efe6ff' : '#8d5cff', n ? 5 : 9, 2.6, 12, [9, 0, 1.5]);       // violet strip, right
  add('#ffffff', 7, 0.7, 12, [7.2, 1, 6.5]);     // thin white edge strip
  add('#ff7a00', 8, 7, 1.6, [3, -8, -2]);        // orange kicker, below
  add(n ? '#cfc4e8' : '#6a35ff', n ? 2 : 5, 12, 5, [0, 0, -10]);         // back wash
  add('#ffffff', 1.7, 11, 7, [-3, 4, 11]);       // soft front fill, neutral so brand colours stay true
  const pm = new THREE.PMREMGenerator(renderer); const t = pm.fromScene(s, 0.012).texture; pm.dispose(); return t;
};

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.55;for(int i=0;i<4;i++){v+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p*.98;a*=.42;}return v;}`;
export type Bg = {t?: number; glow?: [number, number, number, number]; kick?: [number, number, number, number]; light?: number; folds?: number; scale?: number; angle?: number};
/** Living fluid gradient. glow and kick are [x, y, radius, strength] with y measured from the bottom. */
export const backdrop = (o: Bg) => {
  const m = new THREE.ShaderMaterial({depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: {t: {value: o.t ?? 0}, g: {value: new THREE.Vector4(...(o.glow ?? [0.5, 0.45, 0.42, 1]))}, k: {value: new THREE.Vector4(...(o.kick ?? [0.85, 0.12, 0.3, 0.7]))}, li: {value: o.light ?? 0}, fo: {value: o.folds ?? 1}, sc: {value: o.scale ?? 1}, an: {value: o.angle ?? 0.5}, ho: {value: 0}},
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,1.,1.);}`,
    fragmentShader: `varying vec2 v;uniform float t,li,fo,sc,an,ho;uniform vec4 g,k;${NOISE}
    vec3 s2l(vec3 c){return pow(c,vec3(2.2));}
    void main(){vec2 p=vec2(v.x,v.y*1.7778);float T=t*.35;
      vec2 r2=mat2(cos(an),-sin(an),sin(an),cos(an))*p*vec2(.75,1.55)*sc;
      vec2 q=vec2(fbm(r2*1.1+vec2(0.,T*.11)),fbm(r2*1.1+vec2(5.2,1.3-T*.09)));
      float n=fbm(r2*.9+2.6*q+vec2(1.7,9.2)+T*.05);
      float w=n*7.5+q.x*3.;float ridge=pow(.5+.5*sin(w),3.5);float crease=pow(.5+.5*sin(w+1.1),14.);
      float dg=exp(-pow(length((p-vec2(g.x,g.y*1.7778)))/g.z,2.));float dk=exp(-pow(length((p-vec2(k.x,k.y*1.7778))*vec2(.8,1.))/k.z,2.));
      vec3 ink=s2l(vec3(.035,.018,.075)),deep=s2l(vec3(.102,.043,.239)),vio=s2l(vec3(.357,.129,.839)),lil=s2l(vec3(.62,.40,1.)),ora=s2l(vec3(1.,.478,0.));
      vec3 c=mix(ink,deep,smoothstep(.15,.85,n+.25*dg));
      c+=vio*(dg*g.w*(.55+.6*n)+ridge*fo*(.10+.55*dg));
      c+=lil*crease*fo*(.03+.30*dg*g.w);
      c+=ora*k.w*dk*(.16+.95*ridge*fo+.6*crease*fo);
      c*=mix(1.,.62,smoothstep(.55,1.15,length((v-.5)*vec2(1.,1.25))*1.55));
      vec3 L=mix(vec3(.93,.915,.985),vec3(.80,.755,.965),smoothstep(.25,.95,n));L-=vec3(.22,.27,.06)*ridge*fo*.55;L+=vec3(.05)*crease;L=mix(L,vec3(.985,.98,1.),dg*g.w*.8);L=mix(L,vec3(1.,.80,.62),dk*k.w*.55*(.4+ridge));
      float le=li>0.&&li<1.?smoothstep((1.-li)*2.0-.45,(1.-li)*2.0,length(p-vec2(.5,.75))):li;c=mix(c,s2l(clamp(L,0.,1.)),le);
      c+=(h21(gl_FragCoord.xy+.37)-.5)/255.*1.5*(.02+sqrt(max(c,0.)));
      gl_FragColor=vec4(c,ho>0.?smoothstep(ho-.10,ho+.02,length(p-vec2(.5,.62))):1.);
      #include <colorspace_fragment>
    }`});
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = -100; return q;
};

const mat = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);
let brushedTex: THREE.CanvasTexture | null = null;
const brushed = () => {
  if (brushedTex) return brushedTex; const c = document.createElement('canvas'); c.width = 64; c.height = 1024; const x = c.getContext('2d')!; let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 1024; y++) { const v = 150 + rnd() * 70; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, y, 64, 1); }
  brushedTex = new THREE.CanvasTexture(c); brushedTex.wrapS = brushedTex.wrapT = THREE.RepeatWrapping; brushedTex.repeat.set(0.4, 1); return brushedTex;
};

export type PhoneOpts = {screen: THREE.Texture; tint?: string; sheen?: number; bright?: number};
/** Unbranded titanium handset: squircle body, bevelled frame, glass bezel, punch-hole, side keys, camera plateau. */
export const phone = ({screen, tint = '#a59bb8', sheen = 1, bright = 1}: PhoneOpts) => {
  const g = new THREE.Group(); const {w, h, d, r} = PH, bv = 0.17;
  const ti = mat({color: tint, metalness: 1, roughness: 0.42, roughnessMap: brushed(), envMapIntensity: 1.25});
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(roundRect(w - 2 * bv, h - 2 * bv, r - bv), {depth: d - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 10, curveSegments: 1}), ti);
  body.position.z = -d / 2 + bv; g.add(body);
  // polished chamfer line where glass meets metal
  const chamfer = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const s = roundRect(w - 0.2, h - 0.2, r - 0.1); s.holes.push(roundRect(w - 0.27, h - 0.27, r - 0.135, 2.6, THREE.Path)); return s; })(), {depth: 0.035, bevelEnabled: false}), mat({color: '#e9e2ff', metalness: 1, roughness: 0.12}));
  chamfer.position.z = d / 2 - 0.005; g.add(chamfer);
  const glass = new THREE.Mesh(new THREE.ExtrudeGeometry(roundRect(w - 0.3, h - 0.3, r - 0.15), {depth: 0.02, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4}), mat({color: '#030306', roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.4}));
  glass.position.z = d / 2 - 0.01; g.add(glass);
  screen.colorSpace = THREE.SRGBColorSpace; screen.anisotropy = 8;
  const disp = new THREE.Mesh(planarUV(new THREE.ShapeGeometry(roundRect(SCREEN.w, SCREEN.h, SCREEN.r)), SCREEN.w, SCREEN.h), new THREE.MeshBasicMaterial({map: screen, toneMapped: false, color: new THREE.Color(bright, bright, bright)}));
  disp.position.z = d / 2 + 0.046; g.add(disp);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.17, 48), new THREE.MeshBasicMaterial({color: '#000'})); hole.position.set(0, SCREEN.h / 2 - 0.36, d / 2 + 0.05); g.add(hole);
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 16), mat({color: '#0a0a18', roughness: 0.05, clearcoat: 1, iridescence: 1})); lens.scale.z = 0.12; lens.position.set(0, SCREEN.h / 2 - 0.36, d / 2 + 0.052); g.add(lens);
  // cover glass: adds reflections only
  const cover = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(w - 0.28, h - 0.28, r - 0.14)), mat({color: '#000', roughness: 0.1, metalness: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, envMapIntensity: 0.4 * sheen}));
  cover.position.z = d / 2 + 0.07; cover.renderOrder = 5; g.add(cover);
  const key = (y: number, len: number, side: number) => { const k = new THREE.Mesh(new THREE.ExtrudeGeometry(roundRect(0.26, len, 0.12), {depth: 0.05, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 4}), ti); k.rotation.y = side * Math.PI / 2; k.position.set(side * (w / 2 - 0.02), y, 0); g.add(k); };
  key(3.1, 1.7, 1); key(3.9, 0.75, -1); key(2.5, 1.15, -1); key(1.1, 1.15, -1);
  for (const [y, s] of [[h / 2 - 1.75, 1], [h / 2 - 1.75, -1], [-h / 2 + 1.75, 1], [-h / 2 + 1.75, -1]]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, d - 2 * bv + 0.1), mat({color: '#6d6482', roughness: 0.6, metalness: 0.2})); a.position.set(s * (w / 2 - 0.009), y, 0); g.add(a); }
  // back: satin glass, camera plateau, three lenses
  const back = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(w - 0.34, h - 0.34, r - 0.17)), mat({color: '#4a2f86', metalness: 0.55, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25})); back.rotation.y = Math.PI; back.position.z = -d / 2 - 0.004; g.add(back);
  const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(roundRect(w - 0.7, 3.5, 1.05), {depth: 0.16, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 8}), mat({color: '#5b3d9c', metalness: 0.7, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15})); plate.rotation.y = Math.PI; plate.position.set(0, h / 2 - 2.25, -d / 2); g.add(plate);
  for (const [x, y] of [[2.15, 0.82], [2.15, -0.82], [0.62, 0]]) {
    const L = new THREE.Group(); const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.77, 0.26, 72), mat({color: '#b9aed0', metalness: 1, roughness: 0.2})); ring.rotation.x = Math.PI / 2; L.add(ring);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.28, 72), mat({color: '#04040a', roughness: 0.03, clearcoat: 1})); gl.rotation.x = Math.PI / 2; L.add(gl);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 16, 64), mat({color: '#2a2150', metalness: 0.8, roughness: 0.25})); inner.position.z = -0.14; L.add(inner);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.27, 40, 20), mat({color: '#12082e', roughness: 0.02, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8})); eye.scale.z = 0.35; eye.position.z = -0.14; L.add(eye);
    L.position.set(x, h / 2 - 2.25 + y, -d / 2 - 0.36); g.add(L);
  }
  const flash = new THREE.Mesh(new THREE.CircleGeometry(0.2, 40), mat({color: '#fff3d6', roughness: 0.4, emissive: '#fff3d6', emissiveIntensity: 0.25})); flash.rotation.y = Math.PI; flash.position.set(-2.2, h / 2 - 2.25 + 0.6, -d / 2 - 0.27); g.add(flash);
  return g;
};

const GLYPH: Record<string, string> = {
  usdt: 'M16 32m1.922-18.207v-2.366h5.414V7.819H8.595v3.608h5.414v2.365c-4.4.202-7.709 1.074-7.709 2.118 0 1.044 3.309 1.915 7.709 2.118v7.582h3.913v-7.584c4.393-.202 7.694-1.073 7.694-2.116 0-1.043-3.301-1.914-7.694-2.117zm0 3.59v-.002c-.11.008-.677.042-1.942.042-1.01 0-1.721-.03-1.971-.042v.003c-3.888-.171-6.79-.848-6.79-1.658 0-.809 2.902-1.486 6.79-1.66v2.644c.254.018.982.061 1.988.061 1.207 0 1.812-.05 1.925-.06v-2.643c3.88.173 6.775.85 6.775 1.658 0 .81-2.895 1.485-6.775 1.657z',
  btc: 'M16 32m7.189-17.98c.314-2.096-1.283-3.223-3.465-3.975l.708-2.84-1.728-.43-.69 2.765c-.454-.114-.92-.22-1.385-.326l.695-2.783L15.596 6l-.708 2.839c-.376-.086-.746-.17-1.104-.26l.002-.009-2.384-.595-.46 1.846s1.283.294 1.256.312c.7.175.826.638.805 1.006l-.806 3.235c.048.012.11.03.18.057l-.183-.045-1.13 4.532c-.086.212-.303.531-.793.41.018.025-1.256-.313-1.256-.313l-.858 1.978 2.25.561c.418.105.828.215 1.231.318l-.715 2.872 1.727.43.708-2.84c.472.127.93.245 1.378.357l-.706 2.828 1.728.43.715-2.866c2.948.558 5.164.333 6.097-2.333.752-2.146-.037-3.385-1.588-4.192 1.13-.26 1.98-1.003 2.207-2.538zm-3.95 5.538c-.533 2.147-4.148.986-5.32.695l.95-3.805c1.172.293 4.929.872 4.37 3.11zm.535-5.569c-.487 1.953-3.495.96-4.47.717l.86-3.45c.975.243 4.118.696 3.61 2.733z',
  eth: 'M16 32m7.994-15.781L16.498 4 9 16.22l7.498 4.353 7.496-4.354zM24 17.616l-7.502 4.351L9 17.617l7.498 10.378L24 17.616z',
  usdc: 'M16 0m3.352 5.56c-.244-.12-.488 0-.548.243-.061.061-.061.122-.061.243v.85l.01.104a.86.86 0 00.355.503c4.754 1.7 7.192 6.98 5.424 11.653-.914 2.55-2.925 4.491-5.424 5.402-.244.121-.365.303-.365.607v.85l.005.088a.45.45 0 00.36.397c.061 0 .183 0 .244-.06a10.895 10.895 0 007.13-13.717c-1.096-3.46-3.778-6.07-7.13-7.162zm-6.46-.06c-.061 0-.183 0-.244.06a10.895 10.895 0 00-7.13 13.717c1.096 3.4 3.717 6.01 7.13 7.102.244.121.488 0 .548-.243.061-.06.061-.122.061-.243v-.85l-.01-.08c-.042-.169-.199-.362-.355-.466-4.754-1.7-7.192-6.98-5.424-11.653.914-2.55 2.925-4.491 5.424-5.402.244-.121.365-.303.365-.607v-.85l-.005-.088a.45.45 0 00-.36-.397zm3.535 3.156h-.915l-.088.008c-.2.04-.346.212-.4.478v1.396l-.207.032c-1.708.304-2.778 1.483-2.778 2.942 0 2.002 1.218 2.791 3.778 3.095 1.707.303 2.255.668 2.255 1.639 0 .97-.853 1.638-2.011 1.638-1.585 0-2.133-.667-2.316-1.578-.06-.242-.244-.364-.427-.364h-1.036l-.079.007a.413.413 0 00-.347.418v.06l.033.18c.29 1.424 1.266 2.443 3.197 2.734v1.457l.008.088c.04.198.213.344.48.397h.914l.088-.008c.2-.04.346-.212.4-.477V21.34l.207-.04c1.713-.362 2.84-1.601 2.84-3.177 0-2.124-1.28-2.852-3.84-3.156-1.829-.243-2.194-.728-2.194-1.578 0-.85.61-1.396 1.828-1.396 1.097 0 1.707.364 2.011 1.275a.458.458 0 00.427.303h.975l.079-.006a.413.413 0 00.348-.419v-.06l-.037-.173a3.04 3.04 0 00-2.706-2.316V9.142l-.008-.088c-.04-.199-.213-.345-.48-.398z',
};
const METAL: Record<string, [string, string]> = {usdt: ['#1f9c78', '#d6fff0'], btc: ['#f08c12', '#fff0d2'], eth: ['#7f8fe0', '#f2f4ff'], usdc: ['#2467c9', '#e2eeff']};
/** Minted coin, radius 1: struck rim, reeded edge, bevelled raised symbol on both faces. */
export const coin = (k: 'usdt' | 'btc' | 'eth' | 'usdc') => {
  const g = new THREE.Group(); const [a, b] = METAL[k]; const T = 0.11;
  const base = mat({color: a, metalness: 0.62, roughness: 0.3, envMapIntensity: 1.15, emissive: a, emissiveIntensity: 0.22, side: THREE.DoubleSide}), hi = mat({color: b, metalness: 0.5, roughness: 0.24, envMapIntensity: 1.1, emissive: b, emissiveIntensity: 0.28}), rim = mat({color: a, metalness: 0.9, roughness: 0.18, envMapIntensity: 1.5, emissive: a, emissiveIntensity: 0.15});
  const prof = [[0, T - 0.035], [0.8, T - 0.035], [0.835, T - 0.02], [0.85, T + 0.018], [0.875, T + 0.028], [0.95, T + 0.028], [0.985, T + 0.012], [1, T - 0.02], [1, -T + 0.02], [0.985, -T - 0.012], [0.95, -T - 0.028], [0.875, -T - 0.028], [0.85, -T - 0.018], [0.835, -T + 0.02], [0.8, -T + 0.035], [0, -T + 0.035]].map(([x, y]) => new THREE.Vector2(x, y));
  const lathe = new THREE.Mesh(new THREE.LatheGeometry(prof.reverse(), 200), base); lathe.rotation.x = Math.PI / 2; g.add(lathe);
  const N = 150, teeth = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0125, 0.0125, 2 * T - 0.05, 8), rim, N); const M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  for (let i = 0; i < N; i++) { const t = (i / N) * Math.PI * 2; M.compose(new THREE.Vector3(Math.cos(t), Math.sin(t), 0), Q, new THREE.Vector3(1, 1, 1)); teeth.setMatrixAt(i, M); } g.add(teeth);
  const paths = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${GLYPH[k]}"/></svg>`).paths; const shapes = paths.flatMap((p: any) => p.toShapes());
  const geo = new THREE.ExtrudeGeometry(shapes, {depth: 0.5, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 0.22, bevelOffset: -0.12, bevelSegments: 5, curveSegments: 16}); geo.translate(-16, -16, 0); const s = 0.052;
  for (const f of [1, -1]) { const m = new THREE.Mesh(geo, hi); const h = new THREE.Group(); m.scale.set(s, -s, s); m.rotation.y = 0; h.add(m); h.position.z = f * (T - 0.03); if (f < 0) h.rotation.y = Math.PI; g.add(h); }
  (hi as any).side = THREE.DoubleSide; g.userData.neutral = true;
  return g;
};

/** Padlock in the kit's violet and titanium. `shackle` slides on y: 0 is shut, 0.9 is open. */
export const padlock = () => {
  const g = new THREE.Group(), shackle = new THREE.Group(); const metal = mat({color: '#c9c0dc', metalness: 1, roughness: 0.2, envMapIntensity: 1.5});
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(roundRect(4.7, 4.1, 0.95), {depth: 1.1, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.18, bevelSegments: 10}), mat({color: '#5a2fd0', metalness: 0.55, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.12, emissive: '#4a1fd0', emissiveIntensity: 0.18})); body.position.z = -0.55; g.add(body);
  const pts: THREE.Vector3[] = [new THREE.Vector3(-1.4, -1.6, 0), new THREE.Vector3(-1.4, 0.2, 0), new THREE.Vector3(-1.4, 1.2, 0)]; for (let i = 1; i < 16; i++) { const a = Math.PI - (i / 16) * Math.PI; pts.push(new THREE.Vector3(1.4 * Math.cos(a), 1.3 + 1.4 * Math.sin(a), 0)); } pts.push(new THREE.Vector3(1.4, 1.2, 0), new THREE.Vector3(1.4, 0.2, 0), new THREE.Vector3(1.4, -1.6, 0));
  const bar = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 160, 0.4, 32), metal); shackle.add(bar); shackle.position.y = 2; g.add(shackle);
  return {g, shackle};
};

/** ₦ outline with rounded joins, as one solid so glass refracts cleanly. */
const nairaShapes = () => {
  const S = 1000, P = (a: number[][]) => a.map(([X, Y]) => ({X: Math.round(X * S), Y: Math.round(Y * S)}));
  const W = 2.7, H = 3.35, st = 0.98, dg = 1.22; const polys = [
    P([[-W, -H], [-W + st, -H], [-W + st, H], [-W, H]]), P([[W - st, -H], [W, -H], [W, H], [W - st, H]]), P([[-W, H], [-W + dg, H], [W, -H], [W - dg, -H]]),
    P([[-3.65, 0.3], [3.65, 0.3], [3.65, 0.86], [-3.65, 0.86]]), P([[-3.65, -0.86], [3.65, -0.86], [3.65, -0.3], [-3.65, -0.3]])];
  const c = new (ClipperLib as any).Clipper(); polys.forEach((p) => { if (!(ClipperLib as any).Clipper.Orientation(p)) p.reverse(); c.AddPath(p, 0, true); }); let sol: any = new (ClipperLib as any).Paths(); c.Execute(1, sol, 1, 1);
  const off = (ps: any, d: number) => { const o = new (ClipperLib as any).ClipperOffset(2, 0.6); o.AddPaths(ps, (ClipperLib as any).JoinType.jtRound, (ClipperLib as any).EndType.etClosedPolygon); const r = new (ClipperLib as any).Paths(); o.Execute(r, d * S); return r; };
  sol = off(off(off(sol, -0.12), 0.27), -0.15);
  const outer = sol.filter((p: any) => (ClipperLib as any).Clipper.Orientation(p)), holes = sol.filter((p: any) => !(ClipperLib as any).Clipper.Orientation(p)); const v = (p: any) => p.map((q: any) => new THREE.Vector2(q.X / S, q.Y / S));
  return outer.map((p: any) => { const s = new THREE.Shape(v(p)); for (const h of holes) if ((ClipperLib as any).Clipper.PointInPolygon(h[0], p) !== 0) s.holes.push(new THREE.Path(v(h))); return s; });
};
export const naira = (style: 'glass' | 'deep' | 'pearl' = 'glass') => {
  const geo = new THREE.ExtrudeGeometry(nairaShapes(), {depth: 1.1, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.13, bevelOffset: -0.1, bevelSegments: 12, curveSegments: 1}); geo.translate(0, 0, -0.55);
  if (style === 'pearl') { const g = new THREE.Group(); g.add(new THREE.Mesh(geo, mat({color: '#e9deff', metalness: 0.3, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, iridescence: 0.5, iridescenceIOR: 1.35, envMapIntensity: 1.2, emissive: '#8f63ff', emissiveIntensity: 0.12}))); return g; }
  const deep = style === 'deep';
  const m = mat({color: '#ffffff', transmission: 1, thickness: 1.5, ior: 1.42, roughness: 0.13, attenuationColor: new THREE.Color(deep ? '#a56bff' : '#ead8ff'), attenuationDistance: deep ? 2.2 : 5, dispersion: 4, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 0.6, iridescenceIOR: 1.35, envMapIntensity: 1.5, emissive: '#b48bff', emissiveIntensity: deep ? 0.1 : 0.24});
  // light gathers in the edges of thick glass and leaves the faces clear
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= 0.7 + 2.6 * pow(1.0 - abs(normal.z), 1.4);'); };
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo, m)); return g;
};

/** Ribbon in the logo's language: thick satin band along a curve, violet to orange. */
export const ribbon = (pts: [number, number, number][], o: {w?: number; th?: number; twist?: (u: number) => number; from?: string; to?: string; mid?: string; seg?: number} = {}) => {
  const {w = 1.6, th = 0.09, twist = () => 0, from = '#4b1fe0', to = '#ff7a00', mid, seg = 320} = o; const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const cross: [number, number, number, number][] = []; const K = 6, hw = w / 2, ht = th / 2; // x, y, nx, ny
  for (let i = 0; i <= 12; i++) cross.push([-hw + (w * i) / 12, ht, 0, 1]); for (let i = 1; i < K; i++) { const a = Math.PI / 2 - (Math.PI * i) / K; cross.push([hw + Math.cos(a) * ht, Math.sin(a) * ht, Math.cos(a), Math.sin(a)]); }
  for (let i = 0; i <= 12; i++) cross.push([hw - (w * i) / 12, -ht, 0, -1]); for (let i = 1; i < K; i++) { const a = -Math.PI / 2 - (Math.PI * i) / K; cross.push([-hw + Math.cos(a) * ht, Math.sin(a) * ht, Math.cos(a), Math.sin(a)]); }
  const n = cross.length, pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = []; const A = new THREE.Color(from), B = new THREE.Color(to), Md = mid ? new THREE.Color(mid) : null, c = new THREE.Color(); const Z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, p = curve.getPointAt(u), t = curve.getTangentAt(u); const side = new THREE.Vector3().crossVectors(t, Z).normalize(), up = new THREE.Vector3().crossVectors(side, t).normalize(); const a = twist(u), ca = Math.cos(a), sa = Math.sin(a);
    const S = side.clone().multiplyScalar(ca).addScaledVector(up, sa), U = up.clone().multiplyScalar(ca).addScaledVector(side, -sa); const e = u * u * (3 - 2 * u);
    if (Md) u < 0.5 ? c.lerpColors(A, Md, u * 2) : c.lerpColors(Md, B, u * 2 - 1); else c.lerpColors(A, B, e);
    for (const [x, y, nx, ny] of cross) { const q = p.clone().addScaledVector(S, x).addScaledVector(U, y), m = S.clone().multiplyScalar(nx).addScaledVector(U, ny); pos.push(q.x, q.y, q.z); nor.push(m.x, m.y, m.z); col.push(c.r, c.g, c.b); }
    if (i < seg) for (let j = 0; j < n; j++) { const k = (j + 1) % n, r0 = i * n, r1 = r0 + n; idx.push(r0 + j, r1 + j, r0 + k, r1 + j, r1 + k, r0 + k); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const m = mat({vertexColors: true, side: THREE.DoubleSide, roughness: 0.46, metalness: 0.1, clearcoat: 0.55, clearcoatRoughness: 0.32, envMapIntensity: 0.8});
  // satin body: the band carries some of its own colour, so it never falls to black in a dark room
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * (0.16 + 0.5 * pow(abs(normal.z), 1.5));'); };
  return new THREE.Mesh(g, m);
};

export type Draw = (x: CanvasRenderingContext2D, w: number, h: number) => void;
/** A UI component lifted off the glass: a real slab in the same light as the phone. w and h in world units, 200 px per unit. */
export const slab = (w: number, h: number, r: number, draw: Draw, o: {edge?: string; depth?: number; shadow?: number; gloss?: number; px?: number} = {}) => {
  const {edge = '#7c4dff', depth = 0.14, shadow = 0.55, gloss = 0.5, px = 220} = o; const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const x = c.getContext('2d')!; x.scale(px / 100, px / 100); draw(x, w * 100, h * 100); g.userData.redraw = (d: Draw) => { x.clearRect(0, 0, w * 100, h * 100); d(x, w * 100, h * 100); tx.needsUpdate = true; };
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 16; const b = 0.04;
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(roundRect(w - 0.02, h - 0.02, r, 2.4), {depth, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 6}), mat({color: edge, metalness: 0.2, roughness: 0.18, clearcoat: 1, emissive: edge, emissiveIntensity: 0.12})); body.position.z = -depth - b; g.add(body);
  const face = new THREE.Mesh(planarUV(new THREE.ShapeGeometry(roundRect(w, h, r, 2.4)), w, h), new THREE.MeshBasicMaterial({map: tx, toneMapped: false})); face.position.z = 0.004; g.add(face);
  const gl = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(w, h, r, 2.4)), mat({color: '#000', roughness: 0.16, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, envMapIntensity: gloss * 0.45})); gl.position.z = 0.012; gl.renderOrder = 6; g.add(gl);
  if (shadow) { const s = document.createElement('canvas'); s.width = 256; s.height = 256; const y = s.getContext('2d')!; y.filter = 'blur(22px)'; y.fillStyle = '#05010f'; y.beginPath(); y.roundRect(48, 48, 160, 160, 30); y.fill(); const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.6, h * 1.6), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(s), transparent: true, opacity: shadow, depthWrite: false})); m.position.set(0.12, -0.32, -0.55); m.renderOrder = 4; m.name = 'shadow'; g.add(m); }
  return g;
};
export {THREE};
