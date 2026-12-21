// pixelfx showcase. Renders 10 s at 1920x1080, 60 fps: a 320x180 pixel stage scaled 6x, then a wall of all 244 effects.
//   node show.mjs out.mp4 [from] [to]     video (silent; build.sh renders both halves at once and adds the sound)
//   node show.mjs --stills dir 0.5,2,6    PNG stills
import { Worker, isMainThread, workerData, parentPort } from "node:worker_threads";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url)), SRC = join(HERE, "../.claude/skills/pixelfx/src");
const C = await import(join(SRC, "core/index.js"));
const { createFrame, clearFrame, createFx, createAct, composite, painterFor, hex, mix, PAL, rand, actBounds } = C;
const { rasterText } = await import(join(SRC, "core/font.js"));
const fx = (id) => import(join(SRC, "fx", id + ".js"));
const FPS = 60, END = 10, W = 320, H = 180, GROUND = 146, SW = 1920, SH = 1080;

// ---------- the wall: 22 x 12 cells, the middle 10 x 2 left open for the title = 244
const COLS = 22, ROWS = 12, CW = 58, CH = 60, WALL_T = 7.2, WALL_FPS = 30, WALL_N = Math.ceil((END - WALL_T) * WALL_FPS) + 1, CELL = CW * CH * 4;
const allIds = () => readdirSync(join(SRC, "fx"), { withFileTypes: true }).filter((d) => d.isDirectory())
  .flatMap((d) => readdirSync(join(SRC, "fx", d.name)).filter((f) => f.endsWith(".js") && f[0] !== "_").map((f) => `${d.name}/${f.slice(0, -3)}`));

const WARM = ["#2a1220", "#4a1c26"], COLD = ["#101c38", "#1a3357"], VIOLET = ["#1e1340", "#34205e"], GREEN = ["#0e2428", "#183d38"], GOLD = ["#2b1c1e", "#4a3324"];
const TINT = { moves: VIOLET, fire: WARM, explosions: WARM, water: COLD, ice: COLD, lightning: COLD, scifi: GREEN, melee: VIOLET, impacts: WARM, projectiles: VIOLET, spawn: GREEN,
  arcane: VIOLET, holy: GOLD, shadow: ["#241036", "#401a4c"], status: GREEN, nature: GREEN, weather: COLD, ui: GOLD, pickups: GOLD, critters: GREEN };
async function wallCell(id, i, out) {
  const m = await fx(id), wipe = id.startsWith("transitions/"), acted = !!m.act;
  let [w, h] = m.meta.size, [ox, oy] = m.meta.origin;
  if (acted) { const b = actBounds(m); w = Math.ceil(b.x1 - b.x0); h = Math.ceil(b.y1 - b.y0); ox = -Math.floor(b.x0); oy = -Math.floor(b.y0); }
  const k = Math.max(1, Math.ceil(Math.max(w / CW, h / CH) / 1.6)), f = createFrame(w, h), rgba = new Uint8ClampedArray(w * h * 4);
  const top = hex(wipe ? "#5b3f8c" : TINT[id.split("/")[0]][0]), low = hex(wipe ? "#b0567a" : TINT[id.split("/")[0]][1]), fl = mix(low, hex("#8f86b8"), 0.22), bg = new Uint32Array(w * h);
  for (let y = 0; y < h; y++) bg.fill(m.meta.bg === "ground" && y >= oy ? fl : mix(top, low, Math.floor(y / h * 6) / 6), y * w, y * w + w);
  const D = m.meta.duration, make = () => (acted ? createAct : createFx)(m, { x: wipe ? 0 : ox, y: wipe ? 0 : oy });
  let e = make(), age = 0; const life = m.meta.loop ? 1e9 : Math.min(D * 0.55, 2.2);
  const step = (dt) => { e.update(dt); age += dt; if (age > life) { e = make(); age = 0; } };
  for (let n = Math.round(rand(i, 3, 9) * Math.min(life, D) * 0.9 * WALL_FPS); n > 0; n--) step(1 / WALL_FPS);
  const x0 = Math.floor((w - CW * k) / 2), y0 = Math.floor((h - CH * k) / 2);
  for (let n = 0; n < WALL_N; n++) {
    clearFrame(f); e.draw(f); composite(f, rgba, bg); step(1 / WALL_FPS);
    let o = (n * 244 + i) * CELL;
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++, o += 4) {
      let r = 0, g = 0, b = 0, pr = 0, pg = 0, pb = 0, pl = -1;
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const sx = Math.min(w - 1, Math.max(0, x0 + x * k + u)), sy = Math.min(h - 1, Math.max(0, y0 + y * k + v)), q = (sy * w + sx) * 4, R = rgba[q], G = rgba[q + 1], B = rgba[q + 2];
        r += R; g += G; b += B; if (R + G + B > pl) { pl = R + G + B; pr = R; pg = G; pb = B; }
      }
      const kk = k * k, a = k > 1 ? 0.6 : 1; // keep a little of the brightest pixel so sparks survive shrinking
      out[o] = r / kk * a + pr * (1 - a); out[o + 1] = g / kk * a + pg * (1 - a); out[o + 2] = b / kk * a + pb * (1 - a);
    }
  }
}

if (!isMainThread) {
  const out = new Uint8ClampedArray(workerData.buf);
  for (const [id, i] of workerData.jobs) await wallCell(id, i, out);
  parentPort.postMessage("done");
} else await main();

async function main() {
  const stills = process.argv[2] === "--stills" ? process.argv[4].split(",").map(Number) : null;
  const ids = allIds(); if (ids.length !== 244) throw new Error(`expected 244 effects, found ${ids.length}`);
  // spread categories over the wall, deterministically
  const order = ids.map((id, i) => [id, rand(i, 11, 5)]).sort((a, b) => a[1] - b[1]).map((a) => a[0]);
  const slots = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!(r >= 5 && r < 7 && c >= 6 && c < 16)) slots.push([c, r]);
  // hand-picked small, readable effects where the zoom starts
  const stars = ["arcane/portal", "critters/slime", "pickups/gem-spin", "scifi/hologram", "critters/ghost", "lightning/plasma-ball", "pickups/heart-pickup", "critters/jellyfish", "fire/campfire", "pickups/potion", "shadow/necro-skulls", "critters/frog", "pickups/power-star", "water/water-orb", "critters/bat", "pickups/coin-spin", "ice/ice-crystal", "critters/eyeball"];
  const Z0 = [6, 2.5], near = slots.map((s, i) => [i, Math.hypot(s[0] + 0.5 - Z0[0], (s[1] + 0.5 - Z0[1]) * 1.6)]).sort((a, b) => a[1] - b[1]);
  stars.forEach((id, n) => { const a = near[n][0], b = order.indexOf(id); [order[a], order[b]] = [order[b], order[a]]; });

  const wallNeeded = stills ? stills.some((t) => t >= WALL_T) : +(process.argv[4] ?? END) > 7.3;
  const buf = new SharedArrayBuffer(wallNeeded ? 244 * CELL * WALL_N : 8), cells = new Uint8ClampedArray(buf);
  const wallReady = !wallNeeded ? null : Promise.all([0, 1, 2].map((w) => new Promise((ok, bad) => {
    const k = new Worker(new URL(import.meta.url), { workerData: { buf, jobs: order.map((id, i) => [id, i]).filter((j) => j[1] % 3 === w) } });
    k.on("message", ok); k.on("error", bad);
  })));

  // ---------- scenery: dithered sky, stars, moon, ridges, pines, stone floor
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function scenery({ top, low, ridge, ridge2, pine, floor, moon, seed }) {
    const o = new Uint32Array(W * H), c = (s) => hex(s), T = c(top), L = c(low);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const s = Math.floor((y / GROUND) * 7 + BAYER[((y & 3) << 2) | (x & 3)] / 16);
      let v = mix(T, L, Math.min(1, s / 7)); const r = rand(x, y, 77 + seed);
      if (r > 0.9965 && y < 95) v = mix(v, c("#ffffff"), 0.3 + (r - 0.9965) * 180);
      if (moon) { const d = Math.hypot(x - moon[0], y - moon[1]); if (d < 15) v = Math.hypot(x - moon[0] - 5, y - moon[1] + 3) < 13 ? c(moon[2]) : mix(c(moon[2]), c("#ffffff"), 0.45); else if (d < 21) v = mix(v, c(moon[2]), 0.16); }
      o[y * W + x] = v;
    }
    const noise = (x, s) => Math.sin(x * 0.021 + s) * 13 + Math.sin(x * 0.057 + s * 2.3) * 7 + Math.sin(x * 0.13 + s * 5) * 2.5;
    for (let x = 0; x < W; x++) {
      const a = Math.round(98 - noise(x, seed + 1)), b = Math.round(121 - noise(x, seed + 4) * 0.6);
      for (let y = a; y < GROUND; y++) o[y * W + x] = c(ridge); for (let y = b; y < GROUND; y++) o[y * W + x] = c(ridge2);
    }
    for (let i = 0; i < 34; i++) { // pines
      const x = Math.floor(rand(i, 1, seed) * W), h = 16 + Math.floor(rand(i, 2, seed) * 24);
      for (let y = 0; y < h; y++) { const w = Math.floor(((y % 7) + 2) * 0.55 + y * 0.14); for (let d = -w; d <= w; d++) if (x + d >= 0 && x + d < W) o[(GROUND - h + y) * W + x + d] = c(pine); }
    }
    for (let y = GROUND; y < H; y++) for (let x = 0; x < W; x++) {
      const g = y - GROUND, off = Math.floor((g - 1) / 6) % 2 ? 8 : 0, m = (g - 1) % 6 === 5 || (x + off) % 16 === 0;
      o[y * W + x] = c(floor[g === 0 ? 0 : m ? 3 : rand(Math.floor((x + off) / 16), Math.floor(g / 6), seed) > 0.6 ? 1 : 2]);
    }
    return o;
  }

  // ---------- the show: things on stage, each with a start time and a playback speed
  const cues = [], stage = createFrame(W, H), over = createFrame(W, H), wipeF = createFrame(W, H);
  const pic = new Uint8ClampedArray(W * H * 4), pic32 = new Uint32Array(pic.buffer), shaken = new Uint32Array(W * H), out = new Uint8ClampedArray(W * H * 4), out32 = new Uint32Array(out.buffer);
  const th = async (at, id, o = {}, kind = "fx", speed = 1) => ({ at, mod: await fx(id), o, kind, speed, id });
  const DUSK = scenery({ top: "#1a1440", low: "#c2557a", ridge: "#5a2f66", ridge2: "#3a2152", pine: "#1d1435", floor: ["#8a6a92", "#4a3a62", "#41335a", "#2c2243"], moon: [286, 62, "#ffd9a8"], seed: 3 });
  const NIGHT = scenery({ top: "#070914", low: "#1b2a4a", ridge: "#141d38", ridge2: "#0f162b", pine: "#090d1c", floor: ["#46527a", "#242c48", "#1e2540", "#141930"], seed: 8 });
  const EMBER = scenery({ top: "#12061a", low: "#7d1f2a", ridge: "#3d1226", ridge2: "#290d1e", pine: "#140711", floor: ["#8a4a4a", "#43222c", "#3a1c27", "#26111b"], seed: 14 });
  const CX = 96, scenes = [
    { from: 0, to: 2.95, bg: DUSK, cap: ["READY-MADE MOVES", 0.1], things: [
      await th(-3, "fire/campfire", { x: 34, y: GROUND + 1 }), await th(-4, "weather/cherry-blossoms", { x: 160, y: 170 }),
      await th(0.1 - 0.35, "moves/sword-combo", { x: CX, y: GROUND + 6 }, "act") ] },
    { from: 2.95, to: 5.05, bg: NIGHT, cap: ["ANY PALETTE", 3.2], things: await Promise.all(
      [null, PAL.ice, PAL.poison, PAL.arcane, PAL.candy].map((p, i) => th(2.55 + i * 0.22, "fire/flame-pillar", { x: 32 + i * 64, y: GROUND + 4, seed: i + 1, ...(p ? { palette: p } : {}) }))) },
    { from: 5.05, to: 7.3, bg: EMBER, cap: ["BIG FINISHES", 5.45], things: [
      await th(3.85, "moves/meteor-call", { x: 62, y: GROUND + 6 }, "act") ] },
  ];
  // stand the straw man where the blade lands
  { const q = scenes[0].things[2]; q.mod = { ...q.mod, act: { ...q.mod.act, target: { x: 90 } } }; }
  const wipes = [await th(2.6, "transitions/slash-wipe", {}, "wipe", 1.5), await th(4.72, "transitions/diamond-wipe", {}, "wipe", 2.4), await th(6.95, "transitions/pixel-dissolve", {}, "wipe", 2.6)];
  wipes.forEach((w) => cues.push({ t: w.at, k: "wipe" }));
  scenes[1].things.forEach((q, i) => cues.push({ t: q.at, k: "pillar", n: i }));
  const live = new Map(), popups = [], white = hex("#ffffff"), ink = hex("#120c1e");
  const damage = await fx("ui/damage-number"), crit = await fx("ui/crit-number");
  let shake = [0, 0];
  // wipes hurry through the stretch where they cover everything, so the cut never sits on black
  const COVERED = { "transitions/slash-wipe": [0.43, 1.05], "transitions/diamond-wipe": [0.7, 1.22], "transitions/pixel-dissolve": [0.83, 1.15] };
  const rate = (q, e) => { const c = COVERED[q.id]; return q.speed * (c && e.t >= c[0] && e.t < c[1] ? 3 : 1); };

  function advance(q, t, dt) { // to time t, creating (and pre-rolling) on demand
    let e = live.get(q);
    if (!e) {
      if (t < q.at) return null;
      e = (q.kind === "act" ? createAct : createFx)(q.mod, q.o); live.set(q, e);
      if (q.kind === "act") { let n = 0; e.onHit = (h) => { if (h.target === false || !h.stop) return; n++; const at = e.now; cues.push({ t: at, k: "hit", id: q.id, stop: h.stop });
        const tx = q.o.x + (q.mod.act.target?.x ?? 100), big = h.stop >= 0.2;
        popups.push({ at, e: createFx(big ? crit : damage, { x: tx + (big ? 6 : [-24, -10, 20][n % 3]), y: GROUND - (big ? (q.id.includes("meteor") ? 84 : 74) : n === 3 ? 60 : 46), text: big ? (q.id.includes("meteor") ? "9999" : "480") : String(60 + n * 37), seed: n }) }); }; }
      const pre = Math.round((t - q.at) * FPS); for (let i = 0; i < pre; i++) { e.now = q.at + i / FPS; e.update((1 / FPS) * rate(q, e)); }
      return e;
    }
    e.now = t; e.update(dt * rate(q, e)); return e;
  }

  const sharp = (v, z) => { const i = Math.floor(v - 0.5), f = v - 0.5 - i; return [i, Math.min(1, Math.max(0, (f - 0.5) * z + 0.5))]; };
  const slotAt = new Int16Array(COLS * ROWS).fill(-1); slots.forEach(([c, r], i) => { slotAt[r * COLS + c] = i; });
  const WW = COLS * CW, WH = ROWS * CH, gap = [13, 10, 22], wall = new Uint8ClampedArray(WW * WH * 3);
  function drawWall(t, scr) {
    const n = Math.min(WALL_N - 1, Math.floor((t - WALL_T) * WALL_FPS + 1e-6));
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const s = slotAt[r * COLS + c]; let q = s < 0 ? 0 : (n * 244 + s) * CELL;
      for (let y = 0; y < CH; y++) { let o = ((r * CH + y) * WW + c * CW) * 3;
        for (let x = 0; x < CW; x++, o += 3, q += 4) { const edge = s < 0 || x === 0 || y === 0 || x === CW - 1 || y === CH - 1; wall[o] = edge ? gap[0] : cells[q]; wall[o + 1] = edge ? gap[1] : cells[q + 1]; wall[o + 2] = edge ? gap[2] : cells[q + 2]; } }
    }
    const u = Math.min(1, Math.max(0, (t - 7.45) / 1.25)), e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
    const z = 6 * (1.5 / 6) ** e, m = (1 / z - 1 / 6) / (1 / 1.5 - 1 / 6);
    const cx = Z0[0] * CW * (1 - m) + (WW / 2) * m + (t - WALL_T) * 6 * (1 - m), cy = Z0[1] * CH * (1 - m) + (WH / 2) * m;
    const X = Array.from({ length: SW }, (_, x) => sharp(cx + (x + 0.5 - SW / 2) / z, z)), px = (x, y, k) => (x < 0 || y < 0 || x >= WW || y >= WH ? gap[k] : wall[(y * WW + x) * 3 + k]);
    for (let y = 0, o = 0; y < SH; y++) { const [j, g] = sharp(cy + (y + 0.5 - SH / 2) / z, z);
      for (let x = 0; x < SW; x++, o += 4) { const [i, f] = X[x];
        for (let k = 0; k < 3; k++) scr[o + k] = (px(i, j, k) * (1 - f) + px(i + 1, j, k) * f) * (1 - g) + (px(i, j + 1, k) * (1 - f) + px(i + 1, j + 1, k) * f) * g;
        scr[o + 3] = 255; } }
  }
  function screenText(scr, str, cx, y, s, t, at, colors, per) { // letters drop in one by one, on screen pixels
    const w = C.textWidth(str, "big") * s; let x = cx - Math.round(w / 2);
    [...str].forEach((ch, i) => {
      const a = Math.min(1, Math.max(0, (t - at - i * per) / 0.22)), wch = C.textWidth(ch, "big");
      if (a > 0) { const dy = -Math.round((1 - a) ** 2 * 5) * s, hot = t - at - i * per < 0.12;
        for (const pass of [0, 1]) rasterText(ch, "big", (gx, gy) => {
          const col = pass ? (hot ? [255, 255, 255] : colors[Math.min(colors.length - 1, Math.floor((gy / 7) * colors.length))]) : colors.shadow, d = pass ? 0 : Math.max(2, Math.round(s / 3));
          for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) { const X = x + gx * s + u + d, Y = y + gy * s + v + dy + d; if (X >= 0 && Y >= 0 && X < SW && Y < SH) { const q = (Y * SW + X) * 4; scr[q] = col[0]; scr[q + 1] = col[1]; scr[q + 2] = col[2]; } }
        }); }
      x += (wch + 1) * s;
    });
  }
  const rgb = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const FIRE = ["#fff3b0", "#ffd75e", "#ffb13b", "#ff8432", "#f4553a", "#d8374f"].map(rgb); FIRE.shadow = rgb("#4a1536");
  const PALE = ["#ffffff"].map(rgb); PALE.shadow = rgb("#3a2f5c");

  const scr = new Uint8ClampedArray(SW * SH * 4), scr32 = new Uint32Array(scr.buffer);
  function frame(n) {
    const t = n / FPS, dt = 1 / FPS, onWall = t >= 7.3;
    if (!onWall) {
      const s = scenes.find((q) => t >= q.from && t < q.to); clearFrame(stage); shake = [0, 0];
      for (const q of s.things) { const e = advance(q, t, dt); if (!e) continue; if (q.kind === "act") { e.draw(stage); shake = e.shake; } else if (q.mod.meta.loop || !e.done()) e.draw(stage); }
      composite(stage, pic, s.bg);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) shaken[y * W + x] = pic32[Math.min(H - 1, Math.max(0, y - shake[1])) * W + Math.min(W - 1, Math.max(0, x - shake[0]))];
      clearFrame(over);
      for (const p of popups) if (p.at >= s.from) { p.e.update(dt); if (!p.e.done()) p.e.draw(over); }
      const [str, at] = s.cap, shown = str.slice(0, Math.max(0, Math.floor((t - at) / 0.03)));
      if (shown) painterFor(over).text(shown, Math.round(160 - C.textWidth(str, "big")), 16, white, { font: "big", scale: 2, outline: ink });
      composite(over, out, shaken);
    }
    // wipes run over whatever is showing; over the wall they stay at stage resolution
    let wiped = false; clearFrame(wipeF);
    for (const w of wipes) if (t >= w.at) { const e = advance(w, t, dt); if (e && !e.done()) { e.draw(wipeF); wiped = true; } }
    if (!onWall) {
      if (wiped) { shaken.set(out32); composite(wipeF, out, shaken); }
      for (let y = 0; y < H; y++) { const o = y * 6 * SW; for (let x = 0; x < W; x++) scr32.fill(out32[y * W + x], o + x * 6, o + x * 6 + 6); for (let k = 1; k < 6; k++) scr32.copyWithin(o + k * SW, o, o + SW); }
    } else {
      drawWall(t, scr);
      screenText(scr, "PIXELFX", SW / 2, 458, 15, t, 8.5, FIRE, 0.05);
      screenText(scr, "244 EFFECTS. ALL CODE.", SW / 2, 589, 5, t, 8.95, PALE, 0.018);
      if (wiped) for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
        const i = ((y / 6) | 0) * W + ((x / 6) | 0), c = wipeF.color[i], l = wipeF.light[i], a = (c >>> 24) / 255, q = (y * SW + x) * 4;
        if (c || l) for (let k = 0; k < 3; k++) scr[q + k] = scr[q + k] * (1 - a) + ((c >>> (8 * k)) & 255) * a + ((l >>> (8 * k)) & 255);
      }
    }
  }

  const raw = ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${SW}x${SH}`, "-r", String(FPS), "-i", "-"];
  if (stills) {
    mkdirSync(process.argv[3], { recursive: true }); await wallReady; let n = 0;
    for (const [i, t] of stills.entries()) { for (; n <= Math.round(t * FPS); n++) if (n / FPS < 7.3 || n === Math.round(t * FPS) || n / FPS < 8) frame(n);
      spawnSync("ffmpeg", [...raw, "-frames:v", "1", join(process.argv[3], `s${String(i).padStart(2, "0")}.png`)], { input: scr }); }
  } else {
    const enc = spawn("ffmpeg", [...raw, "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-crf", "15", "-preset", "medium", process.argv[2]], { stdio: ["pipe", "inherit", "inherit"] });
    const A = +(process.argv[3] ?? 0), B = +(process.argv[4] ?? END); // starts at 0 or 7.3
    for (let n = Math.round(A * FPS); n < Math.round(B * FPS); n++) { if (n / FPS >= 7.3) await wallReady; frame(n); if (!enc.stdin.write(Buffer.from(scr))) await once(enc.stdin, "drain"); }
    enc.stdin.end(); await once(enc, "close");
  }
  if (!stills && +(process.argv[3] ?? 0) === 0) writeFileSync(join(HERE, "cues.json"), JSON.stringify(cues.sort((a, b) => a.t - b.t).map((c) => ({ ...c, t: +c.t.toFixed(3) })), null, 1));
}
