// "Out of frame": every frame is a pure function of t (seconds). 120 bpm, so a beat is 0.5 s.
const cv = document.getElementById("c"), W = 1920, H = 1080, DUR = 10;
const C = { wall: "#dcd8ea", paper: "#ffc52e", ink: "#16131f", red: "#ff4326", blue: "#2b50ff", green: "#0a8f5b", wood: "#fbf7ef" };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u, prog = (t, a, b) => clamp((t - a) / (b - a));
const outExpo = u => u >= 1 ? 1 : 1 - 2 ** (-10 * u), inOut = u => u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, inQ = u => u * u, outBack = u => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
const ring = (t, t0, f = 5, d = 7) => t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f * 2 * Math.PI);

const PW = 640, PH = 800, FT = 30;                 // poster and frame, world units, centred on 0,0
const Z1 = .36, FX = 1716, FY = 312;                // where the frame ends up on screen, and the final zoom
const toWorld = (x, y) => [(x - FX) / Z1, (y - FY) / Z1];
const HITS = [[1, -1], [1.5, 1], [2, -1], [2.5, 1], [3, -1]], BURST = 3.5;
let G = null;

function layout(c) {
  const m = (s, size) => { c.font = `800 ${size}px B`; const b = c.measureText(s); return { w: b.width, l: b.actualBoundingBoxLeft, r: b.actualBoundingBoxRight, cap: b.actualBoundingBoxAscent }; };
  const row = (word, x, base, size) => { let out = [], pen = x; for (const [i, ch] of [...word].entries()) { const b = m(ch, size); out.push({ ch, size, x: pen + (b.r - b.l) / 2, y: base - b.cap / 2, w: b.l + b.r, cap: b.cap }); c.font = `800 ${size}px B`; pen = x + c.measureText(word.slice(0, i + 1)).width; } return { out, w: pen - x }; };
  const fit = (word, width) => 100 * width / row(word, 0, 0, 100).w;
  const fs = fit("FRAME", 560), big = fit("FRAME", 1800), small = row("FRAME", -282, 318, fs).out, large = row("FRAME", 56, 966, big).out;
  const inn = row("IN", -284, -160, 270).out, cap1 = large[0].cap, s2 = fit("OUT OF", 1470), topBase = 966 - cap1 - 118, outRow = row("OUT", 56, topBase, s2).out;
  const wOut = row("OUT", 0, 0, s2).w; c.font = `800 ${s2}px B`; const of = row("OF", 56 + wOut + c.measureText(" ").width, topBase, s2).out;
  G = { small, large, inn, outRow, of, cap1, R: outRow[0].cap / 2 };
}
// ---- drawing helpers. z is height above the wall: it scales the piece up and slides its flat shadow away
function piece(c, x, y, rot, sc, z, sx, sy, draw) {
  for (const sh of [1, 0]) {
    if (sh && z <= .001) continue; c.save();
    if (sh) { c.translate(x + z * 150, y + z * 210); c.globalAlpha *= .2; } else c.translate(x, y - z * 60);
    c.rotate(rot); c.scale(sc * sx * (1 + z * .35), sc * sy * (1 + z * .35)); draw(c, sh ? C.ink : null); c.restore();
  }
}
const glyph = (g, col) => (c, sh) => { c.fillStyle = sh || col; c.font = `800 ${g.size}px B`; const b = c.measureText(g.ch); c.fillText(g.ch, -(b.actualBoundingBoxRight - b.actualBoundingBoxLeft) / 2, g.cap / 2); };
const donut = (r, hole, col) => (c, sh) => { c.fillStyle = sh || col; c.beginPath(); c.arc(0, 0, r, 0, 7); if (hole > 0) c.moveTo(r * .42 * hole, 0), c.ellipse(0, 0, r * .42 * hole, r * .56 * hole, 0, 0, 2 * Math.PI, true); c.fill(); };

// ---- the ball: contact points joined by arcs; squash at each contact, stretch along the path in between
function ballKeys() {
  const r0 = 92, L = -PW / 2 + r0, Rr = PW / 2 - r0, [ox, oy] = toWorld(G.outRow[0].x, G.outRow[0].y), RB = G.R / Z1, k = [];
  const add = (t, x, y, r, n, h) => k.push({ t, x, y, r, n, h }); // n: contact normal axis; h: arc height into this key
  add(.5, 40, 20, r0, 0, 0); add(1, L, 60, r0, "x", 60); add(1.5, Rr, 10, r0, "x", 70); add(2, L, 70, r0, "x", 80); add(2.5, Rr, 0, r0, "x", 90); add(3, L, 40, r0, "x", 100); add(3.36, L - 4, 40, r0, 0, 0);
  const s = (x, y) => toWorld(x, y); let p; const mid = 66 / Z1;
  add(BURST, PW / 2 + 40, 30, r0, 0, 0);
  p = s(1920 - 66, 700); add(4, p[0], p[1], mid, "x", 260);
  p = s(1010, 1080 - 66); add(4.5, p[0], p[1], mid, "y", 700);
  p = s(66, 560); add(5, p[0], p[1], mid, "x", 500);
  G.large.forEach((g, i) => { p = s(g.x, g.y - g.cap / 2 - 66); add(5.25 + i * .25, p[0], p[1], mid, "y", 330); });
  add(7, ox, oy, RB, "z", 1000); return k;
}
function ball(t) {
  const K = G.keys; if (t <= K[0].t) { const b = ring(t, .25, 6, 9) * 9; return { x: 40, y: 20 + b, r: 92, sx: 1, sy: 1, rot: 0, z: 0 }; }
  let i = K.findIndex(k => k.t > t); if (i < 0) i = K.length; const a = K[i - 1], b = K[i];
  let o; if (!b) o = { x: a.x, y: a.y, r: a.r }; else {
    let u = prog(t, a.t, b.t); const v = b.t === 3.36 ? outExpo(u) : a.t === 3.36 ? inQ(u) : a.t === .5 ? inQ(u) : u;
    o = { x: lerp(a.x, b.x, v), y: lerp(a.y, b.y, v) - b.h * 4 * u * (1 - u) * 1, r: lerp(a.r, b.r, inOut(u)) };
    if (b.t === 7) o.r *= 1 + .12 * Math.sin(Math.PI * u);
  }
  let sx = 1, sy = 1; // contact squash: a quick dip either side of the hit
  for (const k of K) { const d = t - k.t; if (!k.n || d < -.035 || d > .13) continue; const q = d < 0 ? 1 + d / .035 : 1 - d / .13, a2 = .34 * q * q; if (k.n === "x") { sx -= a2; sy += a2 * .7; o.x += Math.sign(k.x) * 0; } else if (k.n === "y") { sy -= a2; sx += a2 * .7; o.y += o.r * a2; } else { sx += a2 * .5; sy += a2 * .5; } }
  if (t > 3 && t < BURST) { const q = outExpo(prog(t, 3, 3.3)) * (1 - inQ(prog(t, 3.36, 3.44))); sx = lerp(1, .56, q); sy = lerp(1, 1.3, q); o.x -= o.r * (1 - sx); }
  if (t > 3.38 && t < 3.72) { const q = Math.sin(Math.PI * prog(t, 3.38, 3.72)); sx += .5 * q; sy -= .24 * q; }
  o.z = t < BURST ? 0 : t < 7 ? .55 * prog(t, BURST, 3.7) * (1 - prog(t, 6.75, 7)) : 0; return { ...o, sx, sy, rot: 0, hole: outBack(prog(t, 7, 7.3)) };
}
function camera(t) {
  const u = outExpo(prog(t, BURST, 5.1)), z = lerp(1.08 + .05 * inOut(prog(t, 0, 3.4)) + .05 * outExpo(prog(t, 3, 3.45)), Z1, u), sh = (t > BURST ? Math.exp(-(t - BURST) * 7) * 26 : 0);
  let x = lerp(W / 2, FX, u) + Math.sin(t * 91) * sh, y = lerp(H / 2, FY, u) + Math.cos(t * 77) * sh;
  for (const [h] of HITS) x += 0; for (const L of G.lands) y += ring(t, L, 4, 14) * 9; return { x, y, z };
}
function frameTilt(t) { let a = 0; HITS.forEach(([h, d], i) => a += d * ring(t, h, 2.6, 5) * .012 * (i + 1)); a += ring(t, BURST, 1.6, 2.6) * .13; a += t > 8 ? -.12 * (1 - Math.exp(-(t - 8) * 3.2) * Math.cos((t - 8) * 10)) : 0; return a; }

function draw(c, t) {
  const cam = camera(t), tilt = frameTilt(t), jx = HITS.reduce((s, [h, d], i) => s + d * ring(t, h, 7, 10) * (7 + 3 * i), 0), out = t >= BURST, inPoster = t < BURST;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = C.wall; c.fillRect(0, 0, W, H);
  c.translate(cam.x, cam.y); c.scale(cam.z, cam.z);
  // colour floods out of the breach and takes the wall
  if (out) { const r = outExpo(prog(t, BURST, 5)) * 9000; c.fillStyle = C.paper; c.beginPath(); for (let i = 0; i <= 140; i++) { const a = i / 140 * 2 * Math.PI, q = r * (1 + .1 * Math.sin(a * 5 + 1) + .06 * Math.sin(a * 9 + t * 6)); c.lineTo(PW / 2 + Math.cos(a) * q, 20 + Math.sin(a) * q); } c.fill(); }
  // ---- frame, hanging from a nail
  const nail = -PH / 2 - 90; c.save(); c.translate(jx, nail); c.rotate(tilt); c.translate(0, -nail);
  c.save(); c.globalAlpha = .16; c.fillStyle = C.ink; c.fillRect(-PW / 2 - FT + 22, -PH / 2 - FT + 30, PW + 2 * FT - (out ? FT : 0), PH + 2 * FT); c.restore();
  c.strokeStyle = C.ink; c.lineWidth = 4; c.beginPath(); c.moveTo(-190, -PH / 2 - FT); c.lineTo(0, nail); c.lineTo(190, -PH / 2 - FT); c.stroke();
  c.fillStyle = C.wall; c.fillRect(-PW / 2, -PH / 2, PW, PH);
  c.save(); c.beginPath(); c.rect(-PW / 2, -PH / 2, PW, PH); c.clip();
  const dr = inOut(prog(t, BURST, 4.15)) * (PW + 160); c.fillStyle = C.paper; c.beginPath(); c.moveTo(PW / 2, -PH / 2); for (let i = 0; i <= 20; i++) { const y = -PH / 2 + PH * i / 20; c.lineTo(-PW / 2 + dr - (dr ? 80 * Math.sin(i / 20 * Math.PI) : 0), y); } c.lineTo(PW / 2, PH / 2); c.fill();
  // stripes: a flat graphic at rest, speed lines when the frame goes
  if (t < 4.2) for (let i = 0; i < 5; i++) { const u = prog(t, BURST + i * .03, 3.95 + i * .03), k = HITS.reduce((s, [h]) => s + ring(t, h, 5, 8) * (i % 2 ? 26 : -26), 0); c.fillStyle = C.green; c.fillRect(-282 + inQ(u) * 900 + k, -96 + i * 46, 564, 20); }
  if (t < 4.2) { c.globalAlpha = 1 - prog(t, 3.5, 3.6); c.fillStyle = C.ink; c.font = "600 19px B"; c.fillText("Please keep all shapes", -282, 362); c.textAlign = "right"; c.fillText("inside the border", 282, 362); c.textAlign = "left"; c.globalAlpha = 1; }
  c.restore();
  // items still living in the poster
  const jig = (i, s) => HITS.reduce((v, [h, d]) => v + d * ring(t, h + .01 * i, 6, 8) * s, 0);
  const items = [];
  G.inn.forEach((g, i) => { if (inPoster) items.push(() => piece(c, g.x + jig(i, 9), g.y, jig(i, .06), 1, 0, 1, 1, glyph(g, C.ink))); });
  G.small.forEach((g, i) => { if (t < G.go[i]) { const a = prog(t, G.go[i] - .16, G.go[i]); items.push(() => piece(c, g.x + jig(i, 8), g.y + g.cap * .5 * .3 * a, jig(i + 2, .05), 1, 0, 1 + .16 * a, 1 - .3 * a, glyph(g, C.ink))); } });
  const rg = { x: 188, y: -258, r: 92 }; if (t < 7.2) { const a = prog(t, 7.02, 7.2), look = out ? Math.sin(prog(t, 5, 5.5) * Math.PI) * 24 : 0; items.push(() => piece(c, rg.x + jig(3, 8) - look, rg.y + (out ? outBack(prog(t, 4.2, 4.7)) * 0 : 0) + 24 * a, 0, 1, 0, 1 + .15 * a, 1 - .26 * a, donut(rg.r, 1, C.blue))); }
  items.forEach(f => f());
  if (inPoster) { c.save(); c.beginPath(); c.rect(-PW / 2, -PH / 2, PW, PH); c.clip(); const b = ball(t); piece(c, b.x, b.y, b.rot, 1, 0, b.sx, b.sy, donut(b.r, 0, C.red)); c.restore(); }
  // frame bars; the right one works loose, then goes
  c.fillStyle = C.wood; c.strokeStyle = C.ink; c.lineWidth = 5; const bar = (x, y, w, h) => { c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); };
  if (inPoster) { let l = 0, a = 0; HITS.forEach(([h, d], i) => { if (d > 0 && t > h) { a += (i === 1 ? .012 : .03) * outBack(prog(t, h, h + .2)); l += ring(t, h, 7, 9) * 16; } }); c.save(); c.translate(PW / 2 + l, PH / 2 + FT); c.rotate(a); bar(0, -PH - 2 * FT, FT, PH + 2 * FT); c.restore(); }
  bar(-PW / 2 - FT, -PH / 2 - FT, FT, PH + 2 * FT); bar(-PW / 2 - FT, -PH / 2 - FT, PW + 2 * FT - 3, FT); bar(-PW / 2 - FT, PH / 2, PW + 2 * FT - 3, FT);
  c.restore(); c.fillStyle = C.ink; c.beginPath(); c.arc(jx * 0, nail, 11, 0, 7); c.fill();

  // ---- everything that got out
  if (out) {
    const d = t - BURST;
    if (d < 1.6) { piece(c, PW / 2 + 2700 * d, -60 - 1500 * d + 2600 * d * d, d * 9, 1, Math.min(1, d * 4), 1, 1, (q, sh) => { q.fillStyle = sh || C.wood; q.fillRect(-FT / 2, -PH / 2 - FT, FT, PH + 2 * FT); if (!sh) { q.strokeStyle = C.ink; q.lineWidth = 5; q.strokeRect(-FT / 2, -PH / 2 - FT, FT, PH + 2 * FT); } });
      for (let i = 0; i < 14; i++) { const a = -1.3 + i / 13 * 2.6, v = 1500 + (i * 577 % 900), s = 14 + i * 37 % 26; piece(c, PW / 2 + Math.cos(a) * v * d, 20 + Math.sin(a) * v * d + 1500 * d * d, i + d * 14, Math.max(0, 1 - d / 1.3), .3, 1, 1, (q, sh) => { q.fillStyle = sh || (i % 3 ? C.wood : C.ink); q.beginPath(); q.moveTo(-s, s * .5); q.lineTo(s * 1.4, 0); q.lineTo(-s * .6, -s * .6); q.fill(); }); }
      G.inn.forEach((g, i) => piece(c, g.x - (i ? 250 : 900) * d, g.y - (1500 + i * 500) * d + 3600 * d * d, (i ? 5 : -6) * d, 1 + d * 1.2, Math.min(.8, d * 4), 1, 1, glyph(g, C.ink))); }
    // FRAME leaps out and lands wall-size, one letter a half-beat
    G.large.forEach((g, i) => { const t0 = G.go[i], t1 = 5 + i * .25; if (t < t0) return; const s = G.small[i], u = prog(t, t0, t1), [x, y] = toWorld(g.x, g.y), e = inOut(u) * .35 + u * .65, land = t > t1 ? prog(t, t1, t1 + .05) * Math.exp(-(t - t1) * 11) * Math.cos((t - t1) * 26) : 0, hit = (t > 5.25 + i * .25 ? ring(t, 5.25 + i * .25, 4, 11) : 0);
      const k = 1 / Z1, sc = lerp(s.size / g.size / k, 1, inQ(e)) * k, sq = .22 * land + .07 * hit; piece(c, lerp(s.x, x, e), lerp(s.y, y, e) - Math.sin(Math.PI * u) * 500 + g.cap / 2 * k * sq, (1 - e) * u * (i % 2 ? 1.1 : -1.1) * 2, sc, Math.sin(Math.PI * u) * 1.1, 1 + sq * .5, 1 - sq, glyph(g, C.ink)); });
    // OUT OF: ball is the first O, the ring from the poster is the second, the rest are stamped on
    const stamp = (g, t1) => { if (t < t1 - .28) return; const u = prog(t, t1 - .28, t1), [x, y] = toWorld(g.x, g.y), sq = t > t1 ? prog(t, t1, t1 + .05) * Math.exp(-(t - t1) * 11) * Math.cos((t - t1) * 26) * .16 : 0; piece(c, x, y - (1 - inQ(u)) * 1900, (1 - u) * .3, 1 / Z1, (1 - inQ(u)) * 1.6, 1 + sq * .5, 1 - sq, glyph(g, C.ink)); };
    stamp(G.outRow[1], 7.25); stamp(G.outRow[2], 7.5);
    if (t >= 7.2) { const g = G.of[0], u = prog(t, 7.2, 7.75), [x, y] = toWorld(g.x, g.y), e = inOut(u), sq = t > 7.75 ? prog(t, 7.75, 7.75 + .05) * Math.exp(-(t - 7.75) * 11) * Math.cos((t - 7.75) * 26) * .16 : 0; piece(c, lerp(rg.x, x, e), lerp(rg.y, y, e) - Math.sin(Math.PI * u) * 330, 0, lerp(1, G.R / Z1 / rg.r, e), Math.sin(Math.PI * u) * .9, (1 + sq * .5), 1 - sq, donut(rg.r, 1, C.blue)); }
    stamp(G.of[1], 8);
    const b = ball(t); piece(c, b.x, b.y, b.rot, 1, b.z, b.sx, b.sy, donut(b.r, b.hole || 0, C.red));
  }
}
// ---- shutter: average a few moments inside each frame for motion blur
const a = document.createElement("canvas"); a.width = W; a.height = H; const ac = a.getContext("2d"), vc = cv.getContext("2d");
function renderAt(t, n = 1, fps = 60) { for (let i = 0; i < n; i++) { ac.globalAlpha = 1; draw(ac, clamp(t + i / n * .5 / fps, 0, DUR - 1e-4)); vc.globalAlpha = 1 / (i + 1); vc.drawImage(a, 0, 0); } }
window.ready = document.fonts.load("800 100px B").then(() => document.fonts.load("600 20px B")).then(() => { layout(ac); G.go = [0, 1, 2, 3, 4].map(i => 4.3 + i * .25); G.lands = [5, 5.25, 5.5, 5.75, 6, 7, 7.25, 7.5, 7.75, 8]; G.keys = ballKeys(); });
window.shot = async (t, n = t > 3.35 && t < 4.6 ? 12 : 6) => { renderAt(t, n); return cv.toDataURL("image/jpeg", .97).slice(23); };
if (!navigator.webdriver) ready.then(() => { const t0 = performance.now(); (function f() { renderAt((performance.now() - t0) / 1000 % DUR); requestAnimationFrame(f); })(); });
