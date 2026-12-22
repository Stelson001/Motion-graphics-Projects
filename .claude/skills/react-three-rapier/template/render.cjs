// node render.cjs outdir            every frame, 60 fps
// node render.cjs outdir 0.5 1 3    just those times
// Bundles first. Physics runs in order, so this uses one page: more pages would each replay from the start.
const { chromium } = require("playwright"), esbuild = require("esbuild"), fs = require("fs"), path = require("path"), http = require("http"), FPS = 60;
(async () => {
  const [out, ...ts] = process.argv.slice(2); if (!out) throw new Error("usage: render.cjs outdir [times]"); fs.mkdirSync(out, { recursive: true });
  await esbuild.build({ entryPoints: [path.join(__dirname, "film.jsx")], outfile: path.join(__dirname, "dist/film.js"), bundle: true, format: "esm", minify: true, define: { "process.env.NODE_ENV": '"production"' }, logLevel: "error" });
  const srv = http.createServer((q, r) => fs.readFile(path.join(__dirname, path.normalize(q.url === "/" ? "/index.html" : q.url)), (e, d) => { r.writeHead(e ? 404 : 200, { "content-type": q.url.endsWith(".js") ? "text/javascript" : q.url === "/" ? "text/html" : "application/octet-stream" }); r.end(d); })).listen(0, "127.0.0.1");
  await new Promise(r => srv.once("listening", r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on("pageerror", e => { console.error(e); process.exit(1); }); p.on("console", m => { if (m.type() === "error") console.error(m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.evaluate(() => ready);
  const times = ts.length ? ts.map(Number) : Array.from({ length: Math.round(await p.evaluate(() => DURATION) * FPS) }, (_, i) => i / FPS), t0 = Date.now();
  for (const [i, t] of times.entries()) fs.writeFileSync(path.join(out, String(i).padStart(4, "0") + ".jpg"), Buffer.from(await p.evaluate(t => shot(t), t), "base64"));
  console.log(`${times.length} frames, ${Math.round((Date.now() - t0) / times.length)} ms each`); await b.close(); srv.close();
})();
