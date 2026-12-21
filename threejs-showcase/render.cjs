// node render.cjs <outDir> [fps=60] [workers=4]      full frame sequence
// node render.cjs <outDir> at 0.5,2,3.3              stills at given times
const http = require( 'http' ), fs = require( 'fs' ), path = require( 'path' ), { chromium } = require( 'playwright' );
const root = path.resolve( __dirname, '..' ), out = process.argv[ 2 ]; fs.mkdirSync( out, { recursive: true } );
const stills = process.argv[ 3 ] === 'at', fps = stills ? 0 : + ( process.argv[ 3 ] || 60 ), workers = stills ? 3 : + ( process.argv[ 4 ] || 4 );
const jobs = stills ? process.argv[ 4 ].split( ',' ).map( ( t, i ) => [ + t, `s${ String( i ).padStart( 2, 0 ) }.jpg` ] ) : Array.from( { length: 10 * fps }, ( _, i ) => [ i / fps, `f${ String( i ).padStart( 4, 0 ) }.jpg` ] );
const type = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer( ( q, a ) => {
	const f = path.join( root, decodeURIComponent( q.url.split( '?' )[ 0 ] ) );
	if ( ! f.startsWith( root + path.sep ) || ! fs.existsSync( f ) || fs.statSync( f ).isDirectory() ) { a.statusCode = 404; return a.end(); }
	a.setHeader( 'content-type', type[ path.extname( f ) ] || 'application/octet-stream' ); fs.createReadStream( f ).pipe( a );
} ).listen( 0, '127.0.0.1', async () => {
	let n = 0; const total = jobs.length, start = Date.now();
	await Promise.all( Array.from( { length: workers }, async () => {
		const b = await chromium.launch( { args: [ '--use-angle=swiftshader', '--enable-unsafe-swiftshader' ] } ), p = await b.newPage( { viewport: { width: 1920, height: 1080 } } );
		p.on( 'pageerror', e => { console.error( 'PAGE', e.message ); process.exit( 1 ); } ); p.on( 'console', m => { if ( m.type() === 'error' || m.text().includes( 'THREE' ) ) console.log( m.text() ); } );
		p.setDefaultTimeout( 180000 );
		await p.goto( `http://127.0.0.1:${ srv.address().port }/threejs-showcase/index.html?render` ); await p.waitForFunction( 'window.ready' );
		for ( let j; ( j = jobs.shift() ); ) { await p.evaluate( t => renderAt( t ), j[ 0 ] ); await p.screenshot( { path: path.join( out, j[ 1 ] ), type: 'jpeg', quality: 96 } ); if ( ++ n % 50 === 0 ) console.log( n, '/', total, ( ( Date.now() - start ) / n | 0 ) + 'ms/frame' ); }
		await b.close();
	} ) );
	console.log( 'done', n, ( Date.now() - start ) / 1000 + 's' ); srv.close();
} );
