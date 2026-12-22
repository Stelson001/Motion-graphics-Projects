import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Stage, Ctx} from './Stage';
import * as K from './kit3d';
import {C, THREE} from './kit3d';
import {A, Bars, Card, Coin, Grain, Head, Leader, Photo, Tick} from './ui';

export type V = [number, number, number];
export const put = (o: THREE.Object3D, p: V, r: V = [0, 0, 0], s = 1) => { o.position.set(...p); o.rotation.set(...r); o.scale.setScalar(s); return o; };
const rr = (x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
export const txt = (x: CanvasRenderingContext2D, t: string, a: number, b: number, font: string, c: string, al: CanvasTextAlign = 'left', ls = 0) => { x.font = font; x.fillStyle = c; x.textAlign = al; x.textBaseline = 'middle'; x.letterSpacing = ls + 'px'; x.fillText(t, a, b); x.letterSpacing = '0px'; };
export const fillG = (x: CanvasRenderingContext2D, w: number, h: number, a: string, b: string) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); };
export const glyph = (x: CanvasRenderingContext2D, k: 'usdt', cx: number, cy: number, r: number) => { x.fillStyle = '#26A17B'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.save(); x.translate(cx - r, cy - r); x.scale(r / 16, r / 16); x.fillStyle = '#fff'; x.fill(new Path2D(USDT), 'evenodd'); x.restore(); };
const USDT = 'M17.922 17.383v-.002c-.11.008-.677.042-1.942.042-1.01 0-1.721-.03-1.971-.042v.003c-3.888-.171-6.79-.848-6.79-1.658 0-.809 2.902-1.486 6.79-1.66v2.644c.254.018.982.061 1.988.061 1.207 0 1.812-.05 1.925-.06v-2.643c3.88.173 6.775.85 6.775 1.658 0 .81-2.895 1.485-6.775 1.657zm0-3.59v-2.366h5.414V7.819H8.595v3.608h5.414v2.365c-4.4.202-7.709 1.074-7.709 2.118 0 1.044 3.309 1.915 7.709 2.118v7.582h3.913v-7.584c4.393-.202 7.694-1.073 7.694-2.116 0-1.043-3.301-1.914-7.694-2.117z';

export const balance: K.Draw = (x, w, h) => { fillG(x, w, h, '#7C3AED', '#3F0FB4'); x.globalAlpha = 0.16; x.fillStyle = '#fff'; x.beginPath(); x.arc(w * 0.93, h * 0.1, h * 0.62, 0, 7); x.fill(); x.globalAlpha = 1; txt(x, 'Naira balance', 48, h * 0.27, '500 37px Roboto', '#dccfff'); txt(x, '₦45.60', 42, h * 0.64, '900 142px Roboto', '#fff', 'left', -4); };
const convert: K.Draw = (x, w, h) => {
  fillG(x, w, h, '#2A1B5E', '#14082F'); txt(x, 'From your crypto', 44, 52, '500 30px Roboto', '#b9a8ec'); glyph(x, 'usdt', 72, 124, 30); txt(x, '33.2226', 118, 126, '700 66px Roboto', '#fff', 'left', -1); txt(x, 'USDT', w - 44, 128, '700 40px Roboto', '#7fe3c1', 'right');
  x.strokeStyle = 'rgba(200,175,255,.25)'; x.lineWidth = 2; x.beginPath(); x.moveTo(44, 184); x.lineTo(w - 44, 184); x.stroke(); x.fillStyle = C.orange; x.beginPath(); x.arc(w / 2, 184, 30, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 6; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(w / 2, 170); x.lineTo(w / 2, 197); x.moveTo(w / 2 - 11, 187); x.lineTo(w / 2, 198); x.lineTo(w / 2 + 11, 187); x.stroke();
  txt(x, 'Tunde receives', 44, 232, '500 30px Roboto', '#b9a8ec'); txt(x, '₦50,000', 40, 308, '900 104px Roboto', '#fff', 'left', -3);
};
export const payPill: K.Draw = (x, w, h) => { fillG(x, w, h, '#ffffff', '#efe8ff'); glyph(x, 'usdt', h / 2 + 4, h / 2, h * 0.31); txt(x, 'Pay with crypto', h + 4, h / 2 + 2, '700 50px Roboto', C.deep, 'left', -1); };
/** Dark glass tile for S07: a line icon over its word. */
const tile = (w: 'Buy' | 'Sell' | 'Hold'): K.Draw => (x, W, H) => {
  fillG(x, W, H, '#3a2580', '#150932'); const g = x.createRadialGradient(W * 0.3, 0, 0, W * 0.3, 0, W); g.addColorStop(0, 'rgba(160,120,255,.42)'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.translate(W / 2, H * 0.36); x.strokeStyle = '#cdbcff'; x.lineWidth = 9; x.lineCap = x.lineJoin = 'round'; x.beginPath();
  if (w === 'Hold') { x.roundRect(-34, -6, 68, 48, 12); x.moveTo(-20, -8); x.lineTo(-20, -22); x.arc(0, -22, 20, Math.PI, 0); x.lineTo(20, -8); }
  else { const d = w === 'Buy' ? 1 : -1; x.moveTo(0, -34 * d); x.lineTo(0, 16 * d); x.moveTo(-20, -4 * d); x.lineTo(0, 16 * d); x.lineTo(20, -4 * d); x.moveTo(-34, 38); x.lineTo(34, 38); }
  x.stroke(); x.restore(); txt(x, w, W / 2, H * 0.76, '800 56px Montserrat', '#efe9ff', 'center', -2);
};
/** The lit slot of the S07 wheel, where "Use it." locks in. */
export const slot: K.Draw = (x, w, h) => { fillG(x, w, h, '#33207a', '#12062e'); const g = x.createRadialGradient(w / 2, h * 1.1, 0, w / 2, h * 1.1, w * 0.6); g.addColorStop(0, 'rgba(255,122,0,.34)'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(214,196,255,.5)'; x.lineWidth = 3; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 66); x.stroke(); };
/** S14: one payment, both currencies. */
export const paidRow = (k: 'send' | 'phone' | 'bolt' | 'cup', name: string, naira: string, usdt: string): K.Draw => (x, w, h) => {
  fillG(x, w, h, '#33207a', '#14082f'); x.fillStyle = '#6A2CF0'; rr(x, 34, h / 2 - 48, 96, 96, 30); x.fill();
  x.save(); x.translate(82, h / 2); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 6; x.lineCap = x.lineJoin = 'round'; x.beginPath();
  if (k === 'send') { x.moveTo(-24, -20); x.lineTo(26, 0); x.lineTo(-24, 20); x.lineTo(-16, 0); x.closePath(); x.fill(); }
  else if (k === 'phone') { x.roundRect(-15, -26, 30, 52, 8); x.moveTo(-5, 15); x.lineTo(5, 15); x.stroke(); }
  else if (k === 'bolt') { x.moveTo(5, -28); x.lineTo(-18, 5); x.lineTo(-2, 5); x.lineTo(-6, 28); x.lineTo(18, -6); x.lineTo(2, -6); x.closePath(); x.fill(); }
  else { x.moveTo(-22, -14); x.lineTo(14, -14); x.lineTo(14, 6); x.arc(0, 6, 14, 0, Math.PI / 2); x.lineTo(-8, 20); x.arc(-8, 6, 14, Math.PI / 2, Math.PI); x.closePath(); x.moveTo(15, -8); x.arc(16, 0, 9, -1.4, 1.4); x.stroke(); }
  x.restore(); txt(x, name, 156, h * 0.31, '500 32px Roboto', '#cdbfff'); txt(x, naira, 153, h * 0.66, '900 60px Roboto', '#fff', 'left', -2);
  txt(x, '−' + usdt, w - 36, h * 0.67, '700 32px Roboto', '#7fe3c1', 'right', -0.5); glyph(x, 'usdt', w - 36 - x.measureText('−' + usdt).width - 26, h * 0.66, 17);
};
export const alertFor = (amount: string): K.Draw => (x, w, h) => { fillG(x, w, h, '#ffffff', '#eef7f4'); x.fillStyle = C.green; rr(x, 40, h / 2 - 62, 124, 124, 36); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 13; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(74, h / 2 + 2); x.lineTo(94, h / 2 + 22); x.lineTo(132, h / 2 - 22); x.stroke(); txt(x, 'Credit alert', 196, h / 2 - 56, '500 32px Roboto', '#56606f'); txt(x, '+₦' + amount, 192, h / 2 + 4, '900 78px Roboto', C.ink, 'left', -2); txt(x, 'From Adaeze Okafor', 196, h / 2 + 66, '400 31px Roboto', '#56606f'); };
const alertCard = alertFor('50,000.00');


/** Coin or phone layer in front of the lens, out of focus. */
const Fore: React.FC<{blur: number; build: (c: Ctx) => void}> = ({blur, build}) => <Stage build={build} bloom={0} style={{filter: `blur(${blur}px)`}} />;
const Fill: React.FC<{children: React.ReactNode; g?: number}> = ({children, g = 0.1}) => <AbsoluteFill style={{background: '#000'}}>{children}<Grain o={g} /></AbsoluteFill>;
const Mark: React.FC<{y: number; s: number; dark?: boolean; word?: number}> = ({y, s, dark, word = 116}) => <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center'}}><Img src={staticFile('brand/logo.png')} style={{width: s, filter: dark ? 'drop-shadow(0 30px 40px rgba(60,20,160,.28))' : 'drop-shadow(0 34px 60px rgba(8,2,25,.55))'}} /><div style={{font: `800 ${word}px/1 Montserrat`, letterSpacing: '-0.045em', color: dark ? C.deep : '#fff', marginTop: s * 0.12}}>Lazervault</div></div>;
export const PlayBadge: React.FC<{y: number; w?: number}> = ({y, w = 500}) => <div style={{position: 'absolute', left: 540 - w / 2, top: y, width: w, height: w * 0.297, background: '#000', border: '2.5px solid #a6a6a6', borderRadius: 22, display: 'flex', alignItems: 'center', gap: 26, paddingLeft: 34, boxSizing: 'border-box', boxShadow: '0 30px 60px rgba(0,0,0,.45)'}}><svg width="78" height="86" viewBox="0 0 78 86"><path d="M4 3v80l41-40z" fill="#00C3FF" /><path d="M4 3l41 40 13-13z" fill="#00E676" /><path d="M4 83l41-40 13 13z" fill="#FF3A44" /><path d="M58 30L45 43l13 13 17-10c3-2 3-4 0-6z" fill="#FFD400" /></svg><div style={{color: '#fff', fontFamily: 'Roboto'}}><div style={{fontSize: 27, letterSpacing: 1.2, fontWeight: 500}}>GET IT ON</div><div style={{fontSize: 58, fontWeight: 500, letterSpacing: -1.5, lineHeight: 1}}>Google Play</div></div></div>;

export const FRAMES: Record<string, React.FC> = {
  F01A: () => <Fill g={0.06}><Photo src="s01" />
    <Bars y={226} size={82} rows={[{t: "The money's there.", k: 'violet'}, {t: <>You just can't <A dark>use it.</A></>, k: 'white'}]} />
    <Leader d="M322 1662 C 130 1640, 90 1500, 170 1330" node={[322, 1662]} /><Leader d="M322 1662 C 430 1710, 590 1700, 640 1580" node={[322, 1662]} />
    <Card x={36} y={1075} w={440} rot="rotateY(16deg) rotateX(3deg) rotateZ(-2deg)"><div style={{fontSize: 32, color: '#b9a8ec', fontWeight: 500}}>Crypto wallet</div><div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 14}}><Coin k="usdt" s={62} /><span style={{fontSize: 64, fontWeight: 700, letterSpacing: -2}}>350 USDT</span></div><div style={{fontSize: 34, color: '#7fe3c1', marginTop: 10, fontWeight: 500}}>≈ ₦526,750</div></Card>
    <Card x={500} y={1310} w={530} tone="violet" rot="rotateY(-14deg) rotateX(5deg) rotateZ(2deg)"><div style={{fontSize: 34, color: '#dccfff', fontWeight: 500}}>Naira balance</div><div style={{fontSize: 138, fontWeight: 900, letterSpacing: -5, lineHeight: 1.08}}>₦45.60</div></Card></Fill>,

  F01B: () => <Fill><Stage down={240} ui={['home']} fov={30} bg={{t: 3, glow: [0.62, 0.5, 0.5, 1.15], kick: [0.05, 0.1, 0.4, 1], angle: 0.7}} build={({scene, ui, look}) => {
      look([-7.5, -5.5, 23], [0.35, 1.0, 0], -0.1); const p = K.phone({screen: ui.home}); scene.add(put(p, [0, -2.6, 0], [-0.12, 0.1, 0]));
      const c = K.slab(6.7, 2.75, 0.55, balance, {gloss: 0.7}); scene.add(put(c, [0.15, 1.55, 2.3], [-0.1, 0.12, 0.02]));
      scene.add(put(K.coin('usdt'), [3.9, 5.1, -2.2], [0.35, -0.65, 0.25], 1.9)); }} />
    <Fore blur={13} build={({scene, look}) => { look([0, 0, 24], [0, 0, 0]); scene.add(put(K.coin('btc'), [-2.55, -4.4, 4], [0.5, 0.75, -0.3], 1.75)); }} />
    <Head y={226} size={124}>Full wallet.<br />Empty <A>Naira.</A></Head></Fill>,

  F02: () => <Fill g={0.06}><Photo src="s02" />
    <Bars y={226} size={84} rows={[{t: 'Convert. Transfer.', k: 'white'}, {t: 'Repeat.', k: 'orange'}]} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}><path d="M250 1210 C 150 1270, 150 1330, 260 1400 M500 1500 C 560 1540, 600 1530, 640 1510 M930 1450 C 960 1400, 950 1370, 915 1340" fill="none" stroke={C.orange} strokeWidth={7} strokeLinecap="round" strokeDasharray="0.1 19" /></svg>
    {([['1', 'Convert', 'Exchange app', 32, 1060, 14, -3, 0.2], ['2', 'Withdraw', 'Waiting…', 60, 1400, 12, 2, 0.55], ['3', 'Transfer', 'Bank app', 606, 1450, -14, 2, 0.8]] as const).map(([n, t, s, x, y, ry, rz, a]) => <Card key={n} x={x} y={y} w={440} pad="26px 30px" rot={`rotateY(${ry}deg) rotateX(4deg) rotateZ(${rz}deg)`}><div style={{display: 'flex', alignItems: 'center', gap: 22}}><div style={{width: 74, height: 74, borderRadius: 24, background: 'linear-gradient(135deg,#7C3AED,#4E15C9)', font: '800 40px/74px Montserrat', textAlign: 'center'}}>{n}</div><div style={{flex: 1}}><div style={{fontSize: 46, fontWeight: 700, letterSpacing: -1}}>{t}</div><div style={{fontSize: 30, color: '#b9a8ec'}}>{s}</div></div><svg width="54" height="54" viewBox="0 0 54 54"><circle cx="27" cy="27" r="21" fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="7" /><circle cx="27" cy="27" r="21" fill="none" stroke={C.orange} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${132 * a} 200`} transform="rotate(-90 27 27)" /></svg></div></Card>)}</Fill>,

  F03A: () => <Fill><Stage down={230} bg={{t: 8, glow: [0.5, 0.36, 0.46, 1.5], kick: [0.9, 0.66, 0.34, 0.9], angle: 1.1}} build={({scene, look}) => {
      look([0, -3.2, 31], [0, 0.35, 0]); scene.add(put(K.naira(), [0.1, -2.2, 0], [-0.1, -0.38, -0.05], 0.94));
      const arc: [V, V, number][] = [[[-3.1, 1.7, -1.5], [0.35, -1.15, 0.2], 0.95], [[-1.6, 3.3, -0.6], [0.9, -0.55, 0.15], 1.2], [[1.45, 2.95, 1.2], [0.45, 0.4, -0.2], 1.75]];
      arc.forEach(([p, r, s]) => scene.add(put(K.coin('usdt'), p, r, s)));
      const rb = K.ribbon([[-5.6, -2.5, -3], [-3.9, 1.2, -2.6], [-1.6, 3.4, -2], [1.4, 3.4, -1.6], [3.3, 1.2, -1.8], [2.6, -2.4, -2.6]], {w: 0.55, th: 0.05, twist: (u) => u * 2.6, from: '#13b487', mid: '#7C3AED', to: '#ff7a00'}); scene.add(rb); }} />
    <Head y={226} size={96}>What if crypto<br />worked like <A>Naira?</A></Head></Fill>,

  F03B: () => <Fill><Stage down={120} fov={34} bg={{t: 12, glow: [0.5, 0.42, 0.5, 2.3], kick: [0.12, 0.2, 0.34, 1.1], angle: 0.3, folds: 1.2}} build={({scene, look}) => {
      look([-3.2, -6.2, 19], [0, -0.7, 0], 0.06); scene.add(K.ribbon([[-7, -7, -4], [-3.4, -3.4, -3], [-0.6, -0.6, -2.4], [2.2, 0.2, -3], [6.5, 4.6, -5]], {w: 2.2, twist: (u) => 0.4 + u * 2.6, from: '#4b1fe0', mid: '#c2409a', to: '#ff7a00'})); scene.add(put(K.naira(), [0, -1.3, 0], [0.02, 0.16, 0.03], 1.02));
      scene.add(put(K.coin('btc'), [2.9, 2.9, -3.5], [0.5, -0.7, 0.2], 1.35)); scene.add(put(K.coin('usdt'), [-3.9, 2.4, -4.5], [0.3, 0.8, -0.2], 1.4)); scene.add(put(K.coin('eth'), [4.1, -4.9, -2], [0.5, -0.6, 0.2], 1.05)); }} />
    <Fore blur={16} build={({scene, look}) => { look([0, 0, 24], [0, 0, 0]); scene.add(put(K.coin('usdc'), [-2.4, -4.3, 5], [0.4, 0.7, 0.2], 1.5)); }} />
    <Head y={226} size={96}>Crypto that spends<br />like <A>Naira.</A></Head></Fill>,

  F04: () => <Fill g={0.06}><Photo src="s04" />
    <Leader d="M842 1470 C 740 1420, 680 1420, 590 1400" node={[850, 1472]} />
    <Card x={40} y={1190} w={560} rot="rotateY(14deg) rotateX(4deg) rotateZ(-2deg)"><div style={{fontSize: 34, color: '#b9a8ec', fontWeight: 500}}>Pay with</div><div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 12}}><Coin k="usdt" s={84} /><div><div style={{fontSize: 60, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05}}>350 USDT</div><div style={{fontSize: 34, color: '#7fe3c1', fontWeight: 500}}>≈ ₦526,750</div></div><div style={{marginLeft: 'auto'}}><Tick s={56} /></div></div></Card>
    <Bars y={226} size={88} rows={[{t: 'Spend crypto.', k: 'violet'}, {t: 'No converting first.', k: 'white'}]} /></Fill>,

  F05A: () => <Fill><Stage bg={{t: 5, glow: [0.5, 0.56, 0.42, 1.5], kick: [0.95, 0.1, 0.4, 1], angle: 0.2}} build={({scene, look}) => {
      look([0, 0, 34], [0, 0, 0]);
      scene.add(K.ribbon([[-9, 7.4, -6], [-4.5, 5.0, -3], [0, 6.6, -4], [4.4, 5.4, -3], [9, 9.4, -7]], {w: 3.4, twist: (u) => 0.5 + Math.sin(u * 5) * 0.9, from: '#2c12b8', mid: '#5b21d6', to: '#8b5cff'}));
      scene.add(K.ribbon([[-8, -9.5, 2], [-3.6, -5.2, 1], [0.4, -6.6, 2.5], [3.8, -5.0, 0], [8.5, -1.5, -5]], {w: 3.6, twist: (u) => -0.4 + Math.sin(u * 4 + 1) * 1.1, from: '#4b1fe0', mid: '#b23a9a', to: '#ff7a00'})); }} />
    <Mark y={560} s={470} word={138} /></Fill>,

  F05B: () => <Fill g={0.05}><Stage ui={['crypto']} mood="light" fov={28} bg={{t: 9, light: 1, glow: [0.5, 0.62, 0.34, 1.2], kick: [0.9, 0.08, 0.4, 1], angle: 0.9, folds: 0.8}} bloom={0} build={({scene, ui, look}) => {
      look([5.5, -5.5, 25], [0, 0.5, 0], 0.03); scene.add(put(K.phone({screen: ui.crypto}), [0.1, -6.3, 0], [-0.32, -0.12, 0.06], 1.06)); }} />
    <Mark y={240} s={330} word={128} dark /></Fill>,

  F06: () => <Fill><Stage down={170} ui={['home', 'crypto']} fov={28} bg={{t: 14, glow: [0.45, 0.5, 0.5, 1.2], kick: [0.95, 0.75, 0.36, 0.9], angle: 1.3}} build={({scene, ui, look}) => {
      look([0, -3, 31], [0, 0.4, 0]); scene.add(put(K.phone({screen: ui.home}), [-1.95, -1.5, -1.6], [-0.08, 0.36, 0.08], 0.86)); scene.add(put(K.phone({screen: ui.crypto}), [1.85, -4.3, 2], [-0.1, -0.36, -0.07], 0.86)); }} />
    <Head y={226} size={122}>Naira + crypto.<br /><A>One space.</A></Head></Fill>,

  F07A: () => <Fill><Stage exposure={0.78} bg={{t: 20, glow: [0.5, 0.34, 0.5, 1.5], kick: [0.1, 0.05, 0.45, 1.1], angle: 0.5, folds: 1.2}} build={({scene, look}) => {
      look([0, -2, 26], [0, 0, 0]); scene.add(put(K.coin('usdt'), [0.4, -5.0, 0], [-0.8, 0.12, 0.2], 3.9));
      ([['Buy', -2.2, 3.3, 0.45, 0.09], ['Sell', 0, 3.55, 0, 0], ['Hold', 2.2, 3.3, -0.45, -0.09]] as const).forEach(([w, x, y, ry, rz]) => scene.add(put(K.slab(2.3, 2.3, 0.56, tile(w), {gloss: 0.55, edge: '#6b3df0', shadow: 0.4}), [x, y, -1], [0.16, ry, rz], 0.86)));
      scene.add(put(K.slab(5.0, 1.12, 0.56, payPill, {gloss: 0.25, edge: '#cbb6ff'}), [0, -2.05, 3.1], [-0.12, -0.12, 0.03])); }} />
    <Head y={690} size={252} lh={1}><A>Use it.</A></Head></Fill>,

  F07B: () => <Fill><Stage exposure={0.78} bg={{t: 24, glow: [0.5, 0.42, 0.46, 1.7], kick: [0.92, 0.08, 0.42, 1.1], angle: 1.1, folds: 1.1}} build={({scene, look}) => {
      look([0, -2, 26], [0, 0, 0]); scene.add(put(K.coin('usdt'), [0.4, -5.0, 0], [-0.8, 0.12, 0.2], 3.9));
      scene.add(put(K.slab(6.0, 1.9, 0.7, slot, {gloss: 0.5, edge: '#8b5cff'}), [0, 0.78, 0], [0, 0, 0]));
      scene.add(put(K.slab(5.0, 1.12, 0.56, payPill, {gloss: 0.25, edge: '#cbb6ff'}), [0, -2.05, 3.1], [-0.12, -0.12, 0.03])); }} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 1920, perspective: 1500, perspectiveOrigin: '50% 840px', textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, letterSpacing: '-0.04em'}}>
      {([['Buy', 226, 58, 0.34, 2.6], ['Sell', 350, 43, 0.54, 1.2], ['Hold', 500, 26, 0.78, 0]] as const).map(([w, y, rx, o, b]) => <div key={w} style={{position: 'absolute', left: 0, right: 0, top: y, fontSize: 168, lineHeight: 1, color: '#efe9ff', opacity: o, filter: `blur(${b}px)`, transform: `rotateX(${rx}deg)`}}>{w}</div>)}</div>
    <Head y={722} size={212} lh={1}><A>Use it.</A></Head></Fill>,

  F08A: () => <Fill><Stage down={230} ui={['amount']} fov={30} bg={{t: 17, glow: [0.4, 0.5, 0.5, 1.2], kick: [0.95, 0.4, 0.4, 0.9], angle: 0.8}} build={({scene, ui, look}) => {
      look([5, -5, 27], [0.1, 0.4, 0], 0.05); scene.add(put(K.phone({screen: ui.amount}), [0.3, -3.6, 0], [-0.1, -0.05, 0]));
      scene.add(put(K.slab(5.9, 3.75, 0.5, convert, {gloss: 0.4}), [-0.35, 1.35, 2.4], [-0.12, -0.04, -0.02])); }} />
    <Head y={226} size={124}>Send <A>Naira.</A><br /><span style={{fontSize: 92}}>Pay from crypto.</span></Head></Fill>,

  F08B: () => <Fill g={0.06}><Photo src="s08" s={1.35} x={-330} y={-560} />
    <Stage ui={['review']} fov={24} bloom={0} build={({scene, ui, look}) => { look([0, 0, 40], [0, 0, 0]); scene.add(put(K.phone({screen: ui.review}), [2.55, -2.5, 0], [-0.06, -0.42, 0.05], 0.7)); }} />
    <Bars y={226} size={84} rows={[{t: 'Type the amount.', k: 'white'}, {t: 'We convert it.', k: 'violet'}]} /></Fill>,

  F09: () => <Fill><Stage down={190} ui={['success', 'alert']} fov={28} bg={{t: 24, glow: [0.6, 0.5, 0.5, 1.1], kick: [0.05, 0.3, 0.4, 0.9], angle: 1.7}} build={({scene, ui, look}) => {
      look([1, -3, 31], [0, 0.3, 0]); scene.add(put(K.phone({screen: ui.success}), [-2.7, -0.4, -3.5], [-0.05, 0.42, 0.07])); scene.add(put(K.phone({screen: ui.alert, tint: '#8f949c'}), [0.95, -4.2, 1.5], [-0.12, -0.3, -0.05]));
      scene.add(put(K.slab(6.9, 2.3, 0.6, alertCard, {gloss: 0.2, edge: '#bfeede'}), [0.55, -3.05, 4], [-0.1, -0.2, -0.04], 0.88)); }} />
    <Head y={226} size={114}>They get <A>Naira.</A></Head></Fill>,

  F10A: () => <Fill g={0.06}><Photo src="s10" />
    <Bars y={226} size={80} rows={[{t: 'Airtime. Data. Bills.', k: 'white'}, {t: 'Paid from crypto.', k: 'violet'}]} />
    <Leader d="M935 1690 C 1010 1650, 1010 1610, 960 1570" node={[930, 1696]} />
    {([['Airtime', '₦2,000', '1.3289 USDT', 385, 1130], ['MTN 1GB Weekly', '₦425', '0.2824 USDT', 365, 1292], ['Electricity', '₦1,000', '0.6645 USDT', 345, 1454]] as const).map(([t, n, u, x, y], i) => <Card key={t} x={x} y={y} w={655} pad="22px 28px" rot="rotateY(-12deg) rotateX(4deg)"><div style={{display: 'flex', alignItems: 'center', gap: 22}}><svg style={{flex: 'none'}} width="82" height="82" viewBox="0 0 82 82"><rect width="82" height="82" rx="26" fill="#6A2CF0" />{i === 0 ? <><rect x="27" y="18" width="28" height="46" rx="7" fill="none" stroke="#fff" strokeWidth="5" /><path d="M37 55h8" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></> : i === 1 ? <><path d="M20 37c12-12 30-12 42 0M28 46c8-8 18-8 26 0" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" /><circle cx="41" cy="56" r="4.5" fill="#fff" /></> : <path d="M45 16L25 45h14l-3 21 21-30H43z" fill="#fff" />}</svg><div style={{flex: 1}}><div style={{fontSize: 32, color: '#cdbfff', fontWeight: 500, letterSpacing: -0.5, whiteSpace: 'nowrap'}}>{t}</div><div style={{fontSize: 52, fontWeight: 900, letterSpacing: -1.5, lineHeight: 1.05}}>{n}</div></div><div style={{fontSize: 29, color: '#7fe3c1', fontWeight: 500, whiteSpace: 'nowrap'}}>{u}</div><div style={{flex: 'none', display: 'flex'}}><Tick s={52} /></div></div></Card>)}</Fill>,

  F10B: () => <Fill><Stage down={170} ui={['airtime', 'data', 'electricity']} fov={28} bg={{t: 28, glow: [0.5, 0.5, 0.52, 1.35], kick: [0.5, 0.04, 0.5, 0.9], angle: 0.1}} build={({scene, ui, look}) => {
      look([0, -3.5, 29], [0, -0.2, 0]); scene.add(put(K.phone({screen: ui.airtime}), [-2.95, -1.9, -2.5], [-0.05, 0.42, 0.12], 0.8)); scene.add(put(K.phone({screen: ui.electricity}), [2.95, -1.9, -2.5], [-0.05, -0.42, -0.12], 0.8)); scene.add(put(K.phone({screen: ui.data}), [0, -3.0, 1.2], [-0.1, 0, 0], 0.76));
      scene.add(put(K.slab(5.7, 1.24, 0.62, payPill, {gloss: 0.2, edge: '#cbb6ff'}), [0, -3.9, 4.2], [-0.08, 0, 0], 1)); }} />
    <Head y={226} size={92}>Airtime. Data. Bills.<br /><A>From crypto.</A></Head></Fill>,

  F11: () => <Fill><Stage down={230} ui={['swap']} fov={30} bg={{t: 33, glow: [0.55, 0.46, 0.5, 1.2], kick: [0.05, 0.7, 0.4, 0.9], angle: 1.5}} build={({scene, ui, look}) => {
      look([-6, -4, 24.5], [0, 0.6, 0], -0.06); scene.add(put(K.phone({screen: ui.swap}), [0.2, -3.0, 0], [-0.12, 0.05, 0]));
      scene.add(put(K.coin('usdt'), [-4.0, 2.4, -2.2], [0.25, 0.4, -0.15], 1.75)); scene.add(put(K.coin('btc'), [3.6, -4.3, 2.6], [0.3, -0.5, 0.2], 1.35)); scene.add(put(K.coin('eth'), [4.3, 4.3, -3], [0.5, -0.8, 0.1], 1.35)); scene.add(put(K.coin('usdc'), [-4.4, -5.0, -2], [0.4, 0.9, 0], 1.3)); }} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 196, textAlign: 'center', letterSpacing: '-0.04em', fontFamily: 'Montserrat', fontWeight: 800}}><div style={{fontSize: 62, color: 'rgba(248,249,255,.30)', filter: 'blur(2.5px)', transform: 'scaleY(.8)'}}>Buy. Sell.</div><div style={{fontSize: 82, lineHeight: 1, color: 'rgba(248,249,255,.62)', filter: 'blur(.6px)'}}>Send.</div><div style={{fontSize: 158, lineHeight: 1.06}}><A>Swap.</A></div></div></Fill>,

  F12: () => <Fill g={0.06}><Photo src="cafe" s={1.16} x={-100} y={-20} />
    <Bars y={226} size={104} rows={[{t: 'Just one app.', k: 'violet'}]} />
    <Leader d="M842 1600 C 760 1690, 560 1660, 470 1560" node={[850, 1592]} />
    <Card x={44} y={1210} w={560} rot="rotateY(13deg) rotateX(4deg) rotateZ(-1.5deg)"><div style={{display: 'flex', alignItems: 'center', gap: 16}}><Tick s={56} /><span style={{fontSize: 36, color: '#cdbfff', fontWeight: 500}}>Paid · Palmview Café</span></div><div style={{fontSize: 116, fontWeight: 900, letterSpacing: -4, lineHeight: 1.12}}>₦4,500</div><div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 36, color: '#7fe3c1', fontWeight: 500}}><Coin k="usdt" s={44} />2.9900 USDT</div></Card></Fill>,

  F13A: () => <Fill><Stage down={140} bg={{t: 38, glow: [0.45, 0.42, 0.46, 1.6], kick: [0.92, 0.6, 0.4, 1.1], angle: 0.6}} build={({scene, look}) => {
      look([0, -2.5, 30], [0, 0.6, 0]); scene.add(K.ribbon([[-8, -9, -2], [-4.4, -6.4, -1], [-1.6, -3.6, -2.6], [1.6, -1.6, -2.8], [3.2, 2.2, -2.4], [8, 5.2, -4]], {w: 2.6, twist: (u) => 0.6 + u * 2.4, from: '#4b1fe0', mid: '#a23bb0', to: '#ff7a00'}));
      scene.add(put(K.naira(), [-0.95, -2.75, 1.2], [-0.05, 0.36, 0.06], 0.86)); scene.add(put(K.coin('usdt'), [1.75, 1.9, -0.8], [0.12, -0.42, -0.1], 2.15)); }} />
    <Head y={226} size={122}>Your money,<br /><A>any currency.</A></Head></Fill>,

  F13B: () => <Fill><Stage down={190} ui={['crypto', 'home']} fov={28} bg={{t: 43, glow: [0.35, 0.5, 0.5, 1.3], kick: [0.95, 0.25, 0.4, 1.1], angle: 2.0}} build={({scene, ui, look}) => {
      look([0, -2.5, 31], [0, 0.2, 0]); scene.add(put(K.phone({screen: ui.crypto}), [2.1, -1.6, -2.4], [0.02, Math.PI - 0.5, -0.14], 0.98)); scene.add(put(K.phone({screen: ui.home}), [-1.55, -4.6, 1.8], [-0.12, 0.34, 0.07], 0.92)); }} />
    <Head y={226} size={112}>Access. Manage.<br /><A>Spend.</A></Head></Fill>,

  F14: () => <Fill><Stage down={120} ui={['cryptoend']} fov={30} bg={{t: 50, glow: [0.42, 0.5, 0.5, 1.3], kick: [0.95, 0.7, 0.42, 1.1], angle: 1.9}} build={({scene, ui, look}) => {
      look([-5.5, -5, 25], [0.1, 0.5, 0], -0.05); scene.add(put(K.phone({screen: ui.cryptoend}), [0.35, -3.1, 0], [-0.14, 0.1, 0.02]));
      ([['send', 'Sent to Tunde', '₦50,000', '33.2226', -0.35, -0.4, 1.6], ['phone', 'Airtime', '₦2,000', '1.3289', 0.15, -1.9, 2.1], ['cup', 'Palmview Café', '₦4,500', '2.9900', -0.25, -3.4, 2.6]] as const).forEach(([k, n, a, u, x, y, z]) => scene.add(put(K.slab(6.0, 1.36, 0.42, paidRow(k, n, a, u), {gloss: 0.35, edge: '#8b5cff'}), [x, y, z], [-0.1, 0.12, 0.015]))); }} />
    <Head y={226} size={104}>Naira and crypto<br />move as <A>one.</A></Head></Fill>,

  F15: () => <Fill g={0.04}><AbsoluteFill style={{background: 'radial-gradient(58% 34% at 50% 24%, rgba(150,112,255,.50), rgba(150,112,255,.16) 58%, transparent 100%), radial-gradient(62% 36% at 104% 84%, rgba(255,166,96,.50), transparent 100%), radial-gradient(60% 34% at -6% 74%, rgba(176,146,255,.46), transparent 100%), linear-gradient(180deg,#fbfaff 0%,#f3eeff 48%,#fdf6f1 100%)'}} />
    <Stage mood="light" ui={['cryptoend', 'swapend']} fov={26} bloom={0} build={({scene, ui, look}) => { look([0, 0, 40], [0, 0, 0]);
      scene.add(put(K.phone({screen: ui.cryptoend}), [-2.3, -9.65, 0], [-0.08, 0.16, 0.19], 0.64)); scene.add(put(K.phone({screen: ui.swapend}), [2.3, -9.65, 0], [-0.08, -0.16, -0.19], 0.64)); }} />
    <Mark y={222} s={372} word={136} dark />
    <div style={{position: 'absolute', left: 0, right: 0, top: 800, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, letterSpacing: '-0.04em', color: C.deep, fontSize: 64, lineHeight: 1.12}}>Finance that knows and<div style={{fontSize: 104, lineHeight: 1.08}}><A dark>understands you.</A></div></div>
    <PlayBadge y={1048} w={490} /></Fill>,
};
