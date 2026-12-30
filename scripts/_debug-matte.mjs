/**
 * Debug harness — runs the matting pipeline for ONE product with granular
 * timings forwarded from the browser console.
 * Usage: node scripts/_debug-matte.mjs 1.jpg
 */
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import path from "node:path";
import { CHROME, LAUNCH_ARGS } from "./_env.mjs";

const SRC = path.resolve("assets/product-images");
const file = process.argv[2] ?? "1.jpg";

const browser = await chromium.launch({
  executablePath: CHROME,
  args: LAUNCH_ARGS,
});
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
page.on("console", (m) => console.log("  [page]", m.text()));
page.on("pageerror", (e) => console.log("  [error]", String(e).slice(0, 300)));

const buf = readFileSync(path.join(SRC, file));
const dataUrl = `data:image/${file.endsWith(".png") ? "png" : "jpeg"};base64,${buf.toString("base64")}`;

const t0 = Date.now();
const out = await page.evaluate(async (src) => {
  const T0 = performance.now();
  const log = (m) => console.log(m);

  const img = new Image();
  img.src = src;
  await img.decode();
  log(`decode ${(performance.now() - T0).toFixed(0)}ms ${img.naturalWidth}x${img.naturalHeight}`);

  const maxW = 1100;
  const scale = Math.min(1, maxW / img.naturalWidth);
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  log(`read ${(performance.now() - T0).toFixed(0)}ms`);

  const px = data.data;
  const minCh = new Uint8Array(w * h);
  const satCh = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) {
    const i = p << 2;
    minCh[p] = Math.min(px[i], px[i + 1], px[i + 2]);
    satCh[p] = Math.max(px[i], px[i + 1], px[i + 2]) - minCh[p];
  }
  let px0 = w;
  let py0 = h;
  let px1 = 0;
  let py1 = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (minCh[p] < 150 || satCh[p] > 60) {
        if (x < px0) px0 = x;
        if (x > px1) px1 = x;
        if (y < py0) py0 = y;
        if (y > py1) py1 = y;
      }
    }
  }
  log(`bbox ${px0},${py0} ${px1},${py1} (${(performance.now() - T0).toFixed(0)}ms)`);

  // --- flood fill timing on the full frame ---
  const n = w * h;
  const lum = new Float32Array(n);
  for (let p = 0; p < n; p++) {
    const i = p << 2;
    lum[p] = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
  }
  const isBg = new Uint8Array(n);
  const stack = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const p = y * w + x;
    if (isBg[p]) return;
    if (satCh[p] > 24) return;
    if (lum[p] < 200) return;
    isBg[p] = 1;
    stack.push(p);
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  let guard = 0;
  while (stack.length && guard < 5_000_000) {
    guard++;
    const p = stack.pop();
    const x = p % w;
    const y = (p / w) | 0;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  log(`flood ${(performance.now() - T0).toFixed(0)}ms visited=${guard} bg=${isBg.reduce((a, b) => a + b, 0)}`);

  return { w, h };
}, dataUrl);

console.log("done in", Date.now() - t0, "ms", out);
await browser.close();
