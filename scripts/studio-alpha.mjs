/**
 * Turns the studio product shots into transparent PNGs and derives a macro
 * crop of the spice window for the hover / gallery swap.
 *
 * The studio backdrop is a very light grey-white gradient (min channel
 * >= 250) while the pouch edge is always darker, so a flood fill from the
 * frame border removes the backdrop cleanly. A per-column silhouette estimate
 * (from the printed content) protects the pouch interior from leaks.
 *
 * Usage: node scripts/studio-alpha.mjs
 */
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { CHROME, LAUNCH_ARGS } from "./_env.mjs";

const SRC = path.resolve("assets/product-images");
const OUT = path.resolve("public/products");
mkdirSync(OUT, { recursive: true });

const MAP = [
  ["1.jpg", "turmeric-powder"],
  ["2.jpg", "chilli-flakes"],
  ["3.jpg", "cumin-powder"],
  ["Gemini_Generated_Image_4k0j8u4k0j8u4k0j.jpg", "red-chilli-powder"],
  ["Gemini_Generated_Image_5jpwna5jpwna5jpw.jpg", "fennel-seeds"],
  ["Gemini_Generated_Image_7sa5xv7sa5xv7sa5.jpg", "coriander-powder"],
  ["IRZA Black Pepper Spice Pouch.png", "black-pepper"],
  ["IRZA Garam Masala Spice Pouch.png", "garam-masala"],
];

const browser = await chromium.launch({
  executablePath: CHROME,
  args: LAUNCH_ARGS,
});
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });

for (const [file, slug] of MAP) {
  const buf = readFileSync(path.join(SRC, file));
  const dataUrl = `data:image/${file.endsWith(".png") ? "png" : "jpeg"};base64,${buf.toString("base64")}`;

  const { studio, macro } = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();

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
    const px = data.data;

    const minCh = new Uint8Array(w * h);
    const satCh = new Uint8Array(w * h);
    for (let p = 0; p < w * h; p++) {
      const i = p << 2;
      const r = px[i];
      const g = px[i + 1];
      const b = px[i + 2];
      const mn = Math.min(r, g, b);
      const mx = Math.max(r, g, b);
      minCh[p] = mn;
      satCh[p] = mx - mn;
    }

    // --- 1. Pouch silhouette -------------------------------------------------
    // Per column, the pouch runs from a little above the first printed pixel
    // down to a little below the last one. Everything outside that column
    // profile is backdrop and gets knocked out.
    const CONTENT = 232;
    const STRONG = 205;
    const topMargin = Math.round(h * 0.18);
    const bottomMargin = Math.round(h * 0.04);
    let cx0 = w;
    let cx1 = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (minCh[y * w + x] < CONTENT) {
          if (x < cx0) cx0 = x;
          if (x > cx1) cx1 = x;
        }
      }
    }
    const padX = Math.round((cx1 - cx0) * 0.05);
    const inside = new Uint8Array(w * h);
    for (let x = Math.max(0, cx0 - padX); x <= Math.min(w - 1, cx1 + padX); x++) {
      let ymin = -1; // first soft (white pouch) pixel — top of the seal
      let ymax = -1; // last strong (printed) pixel — bottom of the pouch
      for (let y = 0; y < h; y++) {
        const v = minCh[y * w + x];
        if (v < CONTENT && ymin < 0) ymin = y;
        if (v < STRONG) ymax = y;
      }
      if (ymin < 0) continue;
      const strongBottom = ymax >= 0 ? ymax : ymin;
      const top = Math.max(0, ymin - topMargin);
      const bottom = Math.min(h - 1, strongBottom + bottomMargin);
      for (let y = top; y <= bottom; y++) inside[y * w + x] = 1;
    }

    // --- 2. Knock out the backdrop outside the silhouette --------------------
    const BACKDROP = 150;
    const removed = new Uint8Array(w * h);
    for (let p = 0; p < w * h; p++) {
      if (!inside[p] && minCh[p] >= BACKDROP) removed[p] = 1;
    }
    for (let p = 0; p < w * h; p++) {
      if (removed[p]) px[(p << 2) + 3] = 0;
      else if (inside[p]) px[(p << 2) + 3] = 255;
    }
    ctx.putImageData(data, 0, 0);

    // --- 4. Macro crop: the coloured spice window --------------------------
    // Only the lower half counts, so the green logo / label are ignored.
    let bx0 = w;
    let by0 = h;
    let bx1 = 0;
    let by1 = 0;
    for (let y = Math.round(h * 0.45); y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x;
        if (satCh[p] > 55 && minCh[p] < 215) {
          if (x < bx0) bx0 = x;
          if (x > bx1) bx1 = x;
          if (y < by0) by0 = y;
          if (y > by1) by1 = y;
        }
      }
    }
    let macro = null;
    if (bx1 > bx0 && by1 > by0) {
      const padX = Math.round((bx1 - bx0) * 0.12);
      const padY = Math.round((by1 - by0) * 0.3);
      const mx = Math.max(0, bx0 - padX);
      const my = Math.max(0, by0 - padY);
      const mw = Math.min(w - mx, bx1 - bx0 + padX * 2);
      const mh = Math.min(h - my, by1 - by0 + padY * 2);
      const macroCanvas = document.createElement("canvas");
      macroCanvas.width = mw;
      macroCanvas.height = mh;
      const mctx = macroCanvas.getContext("2d");
      mctx.drawImage(canvas, mx, my, mw, mh, 0, 0, mw, mh);
      macro = macroCanvas.toDataURL("image/png");
    }

    return { studio: canvas.toDataURL("image/png"), macro };
  }, dataUrl);

  writeFileSync(path.join(OUT, `${slug}-studio.png`), Buffer.from(studio.split(",")[1], "base64"));
  if (macro) {
    writeFileSync(path.join(OUT, `${slug}-macro.png`), Buffer.from(macro.split(",")[1], "base64"));
  }
  console.log(`✓ ${slug}-studio.png${macro ? ` + ${slug}-macro.png` : ""}`);
}

await browser.close();
