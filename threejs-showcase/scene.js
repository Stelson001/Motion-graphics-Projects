import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

// Every frame is a pure function of t (seconds). 120 BPM: scenes change every 2 s.
const DURATION = 10, W = 1920, H = 1080, N = 8000;
const PALE = new THREE.Color( '#dce3e6' ), DARK = new THREE.Color( '#0d1013' ), CORAL = new THREE.Color( '#f5300f' ), INK = new THREE.Color( '#15181c' ), BONE = new THREE.Color( '#cfd6d8' );

// ---------- helpers
const { clamp, lerp } = THREE.MathUtils;
const prog = ( t, a, d ) => clamp( ( t - a ) / d, 0, 1 );
const outQ = x => 1 - ( 1 - x ) ** 4;
const inOut = x => x < .5 ? 8 * x ** 4 : 1 - ( - 2 * x + 2 ) ** 4 / 2;
const smooth = x => x * x * ( 3 - 2 * x );
const back = x => 1 + 2.4 * ( x - 1 ) ** 3 + 1.4 * ( x - 1 ) ** 2;
let seed = 7; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let r = Math.imul( seed ^ seed >>> 15, 1 | seed ); r = r + Math.imul( r ^ r >>> 7, 61 | r ) ^ r; return ( ( r ^ r >>> 14 ) >>> 0 ) / 4294967296; };

// ---------- renderer, light
await document.fonts.load( '700 100px Bric' );
const stage = document.getElementById( 'stage' );
const renderer = new THREE.WebGLRenderer( { antialias: true, preserveDrawingBuffer: true } );
renderer.setSize( W, H ); renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
stage.append( renderer.domElement );
const scene = new THREE.Scene(); scene.background = PALE.clone();
scene.environment = new THREE.PMREMGenerator( renderer ).fromScene( new RoomEnvironment(), .03 ).texture;
const camera = new THREE.PerspectiveCamera( 32, W / H, .1, 80 );

const key = new THREE.DirectionalLight( 0xffffff, 2.2 ); key.position.set( 3.5, 8, 5 ); key.castShadow = true;
key.shadow.mapSize.set( 2048, 2048 ); key.shadow.radius = 6; key.shadow.bias = - .0005; key.shadow.normalBias = .02;
Object.assign( key.shadow.camera, { left: - 7, right: 7, top: 7, bottom: - 7, near: 1, far: 25 } );
const spot = new THREE.SpotLight( 0xfff1e0, 0, 40, .5, .7, 1.4 ); spot.castShadow = true; spot.shadow.mapSize.set( 2048, 2048 ); spot.shadow.radius = 3; spot.shadow.normalBias = .02;
const warm = new THREE.PointLight( CORAL, 0, 14, 1.6 ), cool = new THREE.PointLight( '#4fb7ff', 0, 14, 1.6 );
scene.add( key, spot, spot.target, warm, cool );
const floor = new THREE.Mesh( new THREE.PlaneGeometry( 60, 60 ), new THREE.ShadowMaterial( { opacity: .2, color: 0x1c2c38 } ) );
floor.rotation.x = - Math.PI / 2; floor.position.y = - 2.35; floor.receiveShadow = true; scene.add( floor );

// ---------- hero surface: sheet -> tube -> torus knot
const R0 = .4, SHEET = 2 * Math.PI * R0, LEN = 7.4, KR = 1.32;
const knotC = ( u, o ) => { const c = Math.cos( 1.5 * u ); return o.set( KR * ( 2 + c ) * .5 * Math.cos( u ), KR * ( 2 + c ) * .5 * Math.sin( u ), KR * Math.sin( 1.5 * u ) * .5 ); };
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _t = new THREE.Vector3(), _n = new THREE.Vector3(), _bn = new THREE.Vector3();
function knotPoint( u, v, o ) {
	const w = u * 4 * Math.PI, a = ( v - .5 ) * 2 * Math.PI;
	knotC( w, _a ); knotC( w + .01, _b ); _t.subVectors( _b, _a ); _n.addVectors( _b, _a ); _bn.crossVectors( _t, _n ).normalize(); _n.crossVectors( _bn, _t ).normalize();
	return o.copy( _a ).addScaledVector( _n, R0 * Math.cos( a ) ).addScaledVector( _bn, - R0 * Math.sin( a ) );
}
const _k = new THREE.Vector3();
function surface( u, v, t, o ) {
	const ext = lerp( .3, 1, outQ( prog( t, 0, .7 ) ) );
	const curl = Math.max( .001, inOut( prog( t, .25 + Math.abs( u - .5 ) * .3, .65 ) ) );
	const a = ( v - .5 ) * 2 * Math.PI * curl, r = R0 / curl;
	const x = ( u - .5 ) * LEN * ext;
	const ripple = .14 * Math.sin( u * 14 - t * 9 ) * ( 1 - curl );
	o.set( x, r * Math.sin( a ), r * Math.cos( a ) - r + R0 * curl + ripple );
	const m = inOut( prog( t, .7 + Math.abs( u - .5 ) * .35, .85 ) );
	return m > 0 ? o.lerp( knotPoint( u, v, _k ), m ) : o;
}
const NU = 360, NV = 36, solidGeo = new THREE.BufferGeometry();
{
	const idx = [];
	for ( let i = 0; i < NU; i ++ ) for ( let j = 0; j < NV; j ++ ) { const a = i * ( NV + 1 ) + j, b = a + NV + 1; idx.push( a, b, a + 1, b, b + 1, a + 1 ); }
	solidGeo.setIndex( idx );
	for ( const n of [ 'position', 'normal' ] ) solidGeo.setAttribute( n, new THREE.BufferAttribute( new Float32Array( ( NU + 1 ) * ( NV + 1 ) * 3 ), 3 ) );
}
const EU = 5, EV = 3, wirePos = new Float32Array( ( ( NV / EV + 1 ) * NU + ( NU / EU + 1 ) * NV ) * 6 );
const wireGeo = new LineSegmentsGeometry(); wireGeo.setPositions( wirePos );
const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), p2 = new THREE.Vector3();
let built = - 1;
function buildSurface( t ) {
	t = Math.min( t, 2 ); if ( t === built ) return; built = t;
	const P = solidGeo.attributes.position, Q = solidGeo.attributes.normal, e = .0015;
	for ( let i = 0, k = 0; i <= NU; i ++ ) for ( let j = 0; j <= NV; j ++, k ++ ) {
		const u = i / NU, v = j / NV; surface( u, v, t, p0 ); P.setXYZ( k, p0.x, p0.y, p0.z );
		surface( u + e, v, t, p1 ).sub( p0 ); surface( u, v + e, t, p2 ).sub( p0 ); p1.cross( p2 ).normalize(); Q.setXYZ( k, p1.x, p1.y, p1.z );
	}
	P.needsUpdate = Q.needsUpdate = true; solidGeo.computeBoundingSphere();
	const A = P.array; let k = 0;
	const seg = ( a, b ) => { for ( let n = 0; n < 3; n ++ ) { wirePos[ k + n ] = A[ a * 3 + n ]; wirePos[ k + 3 + n ] = A[ b * 3 + n ]; } k += 6; };
	for ( let i = 0; i <= NU; i ++ ) for ( let j = 0; j <= NV; j ++ ) { const q = i * ( NV + 1 ) + j; if ( i < NU && j % EV === 0 ) seg( q, q + NV + 1 ); if ( j < NV && i % EU === 0 ) seg( q, q + 1 ); }
	wireGeo.setPositions( wirePos );
}

// Material layers are separated by travelling clip planes.
const SW = new THREE.Vector3( .88, .47, 0 ).normalize();
const sweeps = [ [ - 9, .1 ], [ 1.6, .65 ], [ 2.45, .6 ], [ 3.1, .6 ], [ 3.8, .6 ] ];
const front = ( i, t ) => i === 0 ? 99 : lerp( - 2.7, 2.7, smooth( prog( t, ...sweeps[ i ] ) ) ) + ( t < sweeps[ i ][ 0 ] ? - 90 : t >= sweeps[ i ][ 0 ] + sweeps[ i ][ 1 ] ? 90 : 0 );
const planes = [ 0, 1, 2, 3 ].map( () => [ new THREE.Plane( SW.clone().negate(), 0 ), new THREE.Plane( SW.clone(), 0 ) ] );
const hero = new THREE.Group(); scene.add( hero );
const wireFill = { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 8, clippingPlanes: planes[ 0 ], clipShadows: true };
const layers = [
	new THREE.Mesh( solidGeo, new THREE.MeshBasicMaterial( { color: '#edf1f2', toneMapped: false, ...wireFill } ) ),
	new THREE.Mesh( solidGeo, new THREE.MeshStandardMaterial( { color: CORAL, roughness: .75, clippingPlanes: planes[ 1 ], clipShadows: true, side: THREE.DoubleSide } ) ),
	new THREE.Mesh( solidGeo, new THREE.MeshStandardMaterial( { color: '#f4f6f7', metalness: 1, roughness: .07, clippingPlanes: planes[ 2 ], clipShadows: true, side: THREE.DoubleSide } ) ),
	new THREE.Mesh( solidGeo, new THREE.MeshPhysicalMaterial( { color: '#ffffff', roughness: .04, transmission: 1, thickness: .8, ior: 1.38, dispersion: 6, envMapIntensity: 1.6, attenuationColor: new THREE.Color( '#b4e2ee' ), attenuationDistance: 2.6, iridescence: 1, iridescenceIOR: 1.6, clippingPlanes: planes[ 3 ], clipShadows: true, side: THREE.DoubleSide } ) ),
];
layers.forEach( m => { m.castShadow = true; m.receiveShadow = m !== layers[ 0 ]; m.frustumCulled = false; hero.add( m ); } );
const wire = new LineSegments2( wireGeo, new LineMaterial( { color: INK, linewidth: 2.2, clippingPlanes: planes[ 0 ], toneMapped: false } ) );
wire.material.clipping = true; wire.material.resolution.set( W, H ); wire.frustumCulled = false; hero.add( wire );

// ---------- 8,000 instances
const cubes = new THREE.InstancedMesh( new RoundedBoxGeometry( 1, 1, 1, 1, .1 ), new THREE.MeshStandardMaterial( { roughness: .42, metalness: .05 } ), N );
cubes.castShadow = cubes.receiveShadow = true; cubes.frustumCulled = false; scene.add( cubes );
for ( let i = 0; i < N; i ++ ) cubes.setColorAt( i, CORAL );
const FY = - 1.35, SP = .18, inst = [];
const byX = a => a.sort( ( p, q ) => p.x - q.x );
{
	const c = document.createElement( 'canvas' ); c.width = 1400; c.height = 420; const g = c.getContext( '2d', { willReadFrequently: true } );
	g.font = '700 300px Bric'; g.textAlign = 'center'; g.letterSpacing = '-4px'; g.fillText( 'three.js', 700, 290 );
	const d = g.getImageData( 0, 0, 1400, 420 ).data, DEPTH = 4;
	const ink = ( x, y ) => d[ ( Math.floor( y ) * 1400 + Math.floor( x ) ) * 4 + 3 ] > 127;
	let step = 5, cells; // coarsest grid that still fits N cubes
	for ( ; ; step += .1 ) { cells = []; for ( let y = 0; y < 420; y += step ) for ( let x = 0; x < 1400; x += step ) if ( ink( x, y ) || ( ink( x - step, y ) && ink( x + step, y ) ) ) cells.push( [ x, y ] ); if ( cells.length * DEPTH <= N ) break; }
	const xs = cells.map( q => q[ 0 ] ), ys = cells.map( q => q[ 1 ] ), x0 = ( Math.min( ...xs ) + Math.max( ...xs ) ) / 2, y0 = ( Math.min( ...ys ) + Math.max( ...ys ) ) / 2, s = 8.2 / ( Math.max( ...xs ) - Math.min( ...xs ) );
	const slots = []; for ( let i = 0; i < N; i ++ ) { const q = cells[ i % cells.length ], z = Math.floor( i / cells.length ); slots.push( { x: ( q[ 0 ] - x0 ) * s, y: - ( q[ 1 ] - y0 ) * s + .25, z: ( ( z % DEPTH ) - ( DEPTH - 1 ) / 2 ) * step * s, on: z < DEPTH } ); }
	const field = []; for ( let i = 0; i < 125; i ++ ) for ( let j = 0; j < 64; j ++ ) field.push( { x: ( i - 62 ) * SP, z: 5.1 - j * SP } );
	const ball = []; for ( let i = 0; i < N; i ++ ) { const y = 1 - 2 * ( i + .5 ) / N, r = Math.sqrt( 1 - y * y ), a = i * 2.399963; ball.push( { x: r * Math.cos( a ), y, z: r * Math.sin( a ) } ); }
	const knot = []; for ( let i = 0; i < N; i ++ ) { const p = knotPoint( Math.floor( i / 25 ) / 320, ( i % 25 ) / 25, new THREE.Vector3() ); knot.push( p ); }
	[ slots, field, ball, knot ].forEach( byX );
	for ( let i = 0; i < N; i ++ ) inst.push( { knot: knot[ i ], ball: new THREE.Vector3( ball[ i ].x, ball[ i ].y, ball[ i ].z ), field: field[ i ], word: slots[ i ], r: rnd(), r2: rnd(), axis: new THREE.Vector3( rnd() - .5, rnd() - .5, rnd() - .5 ).normalize(), size: step * s } );
}
const M = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), tmp = new THREE.Vector3(), col = new THREE.Color(), Z = new THREE.Vector3( 0, 0, 1 ), ID = new THREE.Quaternion(), YUP = new THREE.Vector3( 0, 1, 0 );
const wave = ( x, z, t ) => .34 * Math.sin( x * .85 + t * 2.3 ) * Math.cos( z * .75 - t * 1.4 ) + .24 * Math.sin( Math.hypot( x + 1, z + 1 ) * 1.9 - t * 4.6 );
function updateCubes( t ) {
	cubes.visible = t >= sweeps[ 4 ][ 0 ]; if ( ! cubes.visible ) return;
	const f = front( 4, t ), spin = ( t - 4 ) * .75;
	for ( let i = 0; i < N; i ++ ) {
		const c = inst[ i ];
		const a = inOut( prog( t, 4.15 + c.r * .35, .85 ) ), b = inOut( prog( t, 5.55 + c.r * .35, .75 ) ), d = inOut( prog( t, 7.5 + c.r * .4, .8 ) );
		// knot
		pos.copy( c.knot ).applyEuler( hero.rotation ).add( hero.position );
		let pop = back( clamp( ( f - pos.dot( SW ) ) * 1.6, 0, 1 ) ), s = .095 * pop, sy = s;
		q.setFromAxisAngle( c.axis, ( 1 - a ) * .5 + c.r2 * 6 * a * ( 1 - a ) );
		// sphere with a ripple running pole to pole
		if ( a > 0 ) {
			const rip = Math.max( 0, Math.sin( c.ball.y * 9 - t * 9.4 ) ) ** 3;
			tmp.copy( c.ball ).applyAxisAngle( YUP, spin ).multiplyScalar( 1.95 + .2 * rip );
			q2.setFromUnitVectors( Z, _n.copy( tmp ).normalize() ); q.slerp( q2, a );
			pos.lerp( tmp, a ).addScaledVector( _n, Math.sin( a * Math.PI ) * ( .3 + c.r2 * 1.1 ) );
			s = sy = lerp( s, .066 + .035 * rip, a );
		}
		// landscape
		if ( b > 0 ) {
			tmp.set( c.field.x, FY + wave( c.field.x, c.field.z, t ) - .4, c.field.z );
			pos.lerp( tmp, b ); pos.y += Math.sin( b * Math.PI ) * c.r2 * .9; q.slerp( ID, b ); s = lerp( s, SP * .93, b ); sy = lerp( sy, .8, b );
		}
		// wordmark
		if ( d > 0 ) {
			tmp.set( c.word.x, c.word.y, c.word.z ); pos.lerp( tmp, d ); pos.y += Math.sin( d * Math.PI ) * ( .2 + c.r2 * 1.3 ); pos.z += Math.sin( d * Math.PI ) * c.r * 1.2;
			q.setFromAxisAngle( c.axis, Math.sin( d * Math.PI ) * 2.2 );
			const e = c.word.on ? c.size * .94 : 0; s = lerp( s, e, d ); sy = lerp( sy, e, Math.min( 1, d * 1.6 ) );
		}
		cubes.setMatrixAt( i, M.compose( pos, q, sc.set( s, sy, s ) ) );
		col.copy( CORAL ).lerp( BONE, b * ( 1 - d ) ); cubes.setColorAt( i, col );
	}
	cubes.instanceMatrix.needsUpdate = cubes.instanceColor.needsUpdate = true;
}

// ---------- camera: Hermite spline through keys, never stops dead
const K = [ // t, position, target
	[ 0, .8, 1.5, 10.2, - .3, - .15, 0 ], [ 2, - 1.9, 1.5, 10.4, - 1.15, - .1, 0 ], [ 4, 1.3, 1, 10.2, - 1.2, - .05, 0 ], [ 5.3, .2, 1.4, 11, - 1.6, - .1, 0 ],
	[ 6.4, 3, 1.5, 8.2, .2, - .95, 0 ], [ 7.6, - 2.6, 1.3, 8, - .1, - .7, 0 ], [ 8.7, - 1.5, .7, 12.2, 0, - .25, 0 ], [ 10, .5, .45, 11.8, 0, - .25, 0 ] ];
function cam( t ) {
	let i = 0; while ( i < K.length - 2 && t > K[ i + 1 ][ 0 ] ) i ++;
	const A = K[ i ], B = K[ i + 1 ], h = B[ 0 ] - A[ 0 ], x = ( t - A[ 0 ] ) / h, P = K[ i - 1 ], S = K[ i + 2 ];
	const v = [ 1, 2, 3, 4, 5, 6 ].map( n => {
		const ma = P ? ( B[ n ] - P[ n ] ) / ( B[ 0 ] - P[ 0 ] ) : ( B[ n ] - A[ n ] ) / h, mb = S ? ( S[ n ] - A[ n ] ) / ( S[ 0 ] - A[ 0 ] ) : ( B[ n ] - A[ n ] ) / h * .3;
		return ( 2 * x ** 3 - 3 * x * x + 1 ) * A[ n ] + ( x ** 3 - 2 * x * x + x ) * h * ma + ( - 2 * x ** 3 + 3 * x * x ) * B[ n ] + ( x ** 3 - x * x ) * h * mb;
	} );
	camera.position.set( v[ 0 ], v[ 1 ], v[ 2 ] ); camera.lookAt( v[ 3 ], v[ 4 ], v[ 5 ] );
}

// ---------- type
const caps = [ [ 'Geometry', .15, 1.75 ], [ 'Materials', 1.95, 3.8 ], [ '8,000 instances', 4.05, 5.4 ], [ 'Light', 6.3, 7.6 ] ].map( ( [ s, a, b ] ) => {
	const e = document.createElement( 'div' ); e.className = 'cap'; e.innerHTML = `<span>${ s }</span>`; stage.append( e ); return { e, s: e.firstChild, a, b };
} );
const tag = document.createElement( 'div' ); tag.id = 'tag'; tag.innerHTML = '<span>3D for the web</span>'; stage.append( tag );

function renderAt( t ) {
	const dark = smooth( prog( t, 5.5, .7 ) ) * ( 1 - smooth( prog( t, 7.6, .7 ) ) );
	scene.background.lerpColors( PALE, DARK, dark ); scene.environmentIntensity = lerp( .55, .03, dark );
	key.intensity = lerp( 1.75, 0, dark ); floor.material.opacity = .2 * ( 1 - smooth( prog( t, 5.4, .4 ) ) ) + .2 * smooth( prog( t, 8, .6 ) );
	spot.visible = dark > 0; floor.position.y = t < 7 ? - 2.35 : - 3.3; spot.intensity = 150 * dark; spot.position.set( - 5 + ( t - 6 ) * 3.5, 4.2, - 5.5 ); spot.target.position.set( - 1.5 + ( t - 6 ) * 2, - 1.4, 1 );
	warm.intensity = 34 * dark; warm.position.set( 3.4 * Math.cos( t * 2.2 ) - .5, .1, 1 + 2 * Math.sin( t * 2.2 ) );
	cool.intensity = 34 * dark; cool.position.set( - 4 * Math.cos( t * 1.8 ), .3, - 2 - 2 * Math.sin( t * 1.8 ) );
	const on = t < sweeps[ 4 ][ 0 ] + sweeps[ 4 ][ 1 ]; hero.visible = on;
	const k = smooth( prog( t, .6, 1.2 ) );
	hero.rotation.set( lerp( - .5, - .2, k ), lerp( - .35, .1, k ) + Math.max( 0, t - .6 ) * .55, lerp( .12, 0, k ) );
	hero.position.y = .12 * Math.sin( t * 1.6 );
	hero.updateMatrixWorld();
	if ( on ) {
		buildSurface( t );
		planes.forEach( ( [ a, b ], i ) => { a.constant = front( i, t ); b.constant = - front( i + 1, t ); layers[ i ].visible = front( i, t ) > - 50 && front( i + 1, t ) < 50; } );
		wire.visible = layers[ 0 ].visible;
	}
	updateCubes( t ); cam( t );
	for ( const c of caps ) {
		const y = t < c.a + .5 ? 105 * ( 1 - outQ( prog( t, c.a, .5 ) ) ) : - 105 * prog( t, c.b, .22 ) ** 3;
		c.s.style.transform = `translateY(${ y }%)`; c.e.style.visibility = t < c.a || t > c.b + .22 ? 'hidden' : 'visible';
		c.e.style.color = '#' + col.lerpColors( INK, PALE, smooth( prog( t, 5.7, .25 ) ) ).getHexString();
	}
	tag.firstChild.style.transform = `translateY(${ 105 * ( 1 - outQ( prog( t, 8.55, .6 ) ) ) }%)`;
	renderer.render( scene, camera );
}
window.renderAt = renderAt; window.ready = true;

if ( ! location.search.includes( 'render' ) ) {
	const fit = () => { stage.style.transform = `scale(${ Math.min( innerWidth / W, innerHeight / H ) })`; }; fit(); addEventListener( 'resize', fit );
	if ( matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) renderAt( 9.9 );
	else renderer.setAnimationLoop( ms => renderAt( ms / 1000 % DURATION ) );
}
