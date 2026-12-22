// node tools/stills.mjs [outDir] [F01A F02 ...]   renders styleframes as PNG
import {bundle} from '@remotion/bundler'; import {selectComposition, renderStill, openBrowser} from '@remotion/renderer'; import path from 'path'; import fs from 'fs';
const [out = 'out/stills', ...ids] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const all = [...fs.readFileSync('src/frames.tsx', 'utf8').matchAll(/^  (F\d\d[AB]?): \(\)/gm)].map((m) => m[1]);
const chromiumOptions = {gl: 'swangle', enableMultiProcessOnLinux: true}; const browserExecutable = process.env.CHROME || '/opt/pw-browsers/chromium';
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions, chromeMode: 'chrome-for-testing'});
const q = ids.length ? [...ids] : all; const work = async () => { const tries = {}; for (let id; (id = q.shift());) { const t = Date.now(); try { const composition = await selectComposition({serveUrl, id, puppeteerInstance}); await renderStill({serveUrl, composition, output: `${out}/${id}.png`, puppeteerInstance, timeoutInMilliseconds: 240000, onBrowserLog: (l) => l.type === 'error' && console.log(id, l.text)}); console.log(id, ((Date.now() - t) / 1000).toFixed(1) + 's'); } catch (e) { if (!tries[id]) { tries[id] = 1; q.unshift(id); continue; } console.log('FAIL', id, String(e).slice(0, 600)); } } };
const warm = await selectComposition({serveUrl, id: q[0], puppeteerInstance, timeoutInMilliseconds: 60000}); void warm;
await Promise.all([work(), work(), work()]); await puppeteerInstance.close({silent: true}); process.exit(0);
