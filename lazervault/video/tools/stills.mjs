import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import path from "path";
const [,, outDir, scale, ...times] = process.argv;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const puppeteerInstance = await openBrowser("chrome", { browserExecutable, chromiumOptions: { gl: "swangle" } });
const composition = await selectComposition({ serveUrl, id: "Lazervault", puppeteerInstance });
for (const t of times) {
  const frame = Math.round(parseFloat(t) * 30);
  await renderStill({ composition, serveUrl, frame, output: `${outDir}/f_${String(t).padStart(5, "0")}.jpg`, scale: parseFloat(scale), imageFormat: "jpeg", jpegQuality: 85, puppeteerInstance });
  process.stdout.write(t + " ");
}
await puppeteerInstance.close({ silent: true });
