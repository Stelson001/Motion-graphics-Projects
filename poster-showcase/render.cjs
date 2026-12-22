// node render.cjs outdir            -> all 600 frames, 3 pages at once
// node render.cjs outdir 0.5 1 3.6  -> just those times
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), http = require("http");
(async () => {
  const [out, ...ts] = process.argv.slice(2), root = path.join(__dirname, ".."); fs.mkdirSync(out, { recursive: true });
  const srv = http.createServer((q, r) => { const f = path.join(root, path.normalize(q.url.split("?")[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { "content-type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".html") ? "text/html" : "font/woff2" }); r.end(d); }); }).listen(0, "127.0.0.1");
  await new Promise(r => srv.once("listening", r));
  const jobs = ts.length ? ts.map((t, i) => [i, +t]) : Array.from({ length: 600 }, (_, i) => [i, i / 60]), b = await chromium.launch(); let next = 0;
  await Promise.all(Array.from({ length: ts.length ? 1 : 3 }, async () => {
    const p = await b.newPage(); p.on("pageerror", e => { console.error(e); process.exit(1); }); await p.goto(`http://127.0.0.1:${srv.address().port}/${path.basename(__dirname)}/index.html`); await p.evaluate(() => ready);
    while (next < jobs.length) { const [i, t] = jobs[next++]; fs.writeFileSync(path.join(out, String(i).padStart(4, "0") + ".jpg"), Buffer.from(await p.evaluate(t => shot(t), t), "base64")); }
  })); await b.close(); srv.close();
})();
