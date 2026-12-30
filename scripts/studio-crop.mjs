/**
 * Prepares the product photography for IRZA.
 *
 *   - `{slug}-studio.jpg` — the pouch, matted off its studio backdrop and
 *     placed on a clean white 1:1 plate (1200×1200).
 *   - `{slug}-macro.jpg`  — a zoomed detail of the spice window on the same
 *     kind of plate (900×900).
 *
 * The source photos are studio shots: a white pouch on a light-grey sweep.
 * Because the pouch itself is white, naive thresholding is unreliable, so the
 * backdrop is removed with a robust background model + flood fill:
 *
 *   1. estimate the backdrop luminance per edge (median of the outer band)
 *      and fit a linear gradient `L = a + b·u + c·v` over the photo;
 *   2. flood-fill from the region border over unsaturated pixels that sit
 *      within a small tolerance of that model — the pouch print is coloured
 *      or dark, so it is never eaten;
 *   3. feather the resulting alpha and composite over pure white.
 *
 * Everything is normalised to a square plate so the square product cards and
 * the square PDP gallery frame every product identically.
 *
 * Usage: node scripts/studio-crop.mjs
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
page.on("console", (m) => console.error("  [page]", m.text()));

for (const [file, slug] of MAP) {
  const t0 = Date.now();
  const buf = readFileSync(path.join(SRC, file));
  const dataUrl = `data:image/${file.endsWith(".png") ? "png" : "jpeg"};base64,${buf.toString("base64")}`;

  const { studio, macro } = await page.evaluate(async (src) => {
    /* ------------------------------------------------------------------ */
    /* helpers                                                             */
    /* ------------------------------------------------------------------ */
    function median(values) {
      if (!values.length) return 0;
      const v = Array.from(values).sort((a, b) => a - b);
      const mid = v.length >> 1;
      return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
    }

    /**
     * Robust backdrop model for the whole photo: the median luminance of the
     * outer band on each side, assembled into a linear gradient.
     */
    function fitBackdrop(lum, sat, w, h) {
      const rows = Math.max(2, Math.round(h * 0.04));
      const cols = Math.max(2, Math.round(w * 0.04));
      const top = [];
      const bottom = [];
      const left = [];
      const right = [];
      for (let x = 0; x < w; x++) {
        for (let y = 0; y < rows; y++) {
          const p = y * w + x;
          if (sat[p] <= 24) top.push(lum[p]);
        }
        for (let y = h - rows; y < h; y++) {
          const p = y * w + x;
          if (sat[p] <= 24) bottom.push(lum[p]);
        }
      }
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < cols; x++) {
          const p = y * w + x;
          if (sat[p] <= 24) left.push(lum[p]);
        }
        for (let x = w - cols; x < w; x++) {
          const p = y * w + x;
          if (sat[p] <= 24) right.push(lum[p]);
        }
      }
      const tm = median(top);
      const bm = median(bottom);
      const lm = median(left);
      const rm = median(right);
      const a = (tm + bm + lm + rm) / 4;
      const b = (bm - tm) / 2; // per unit v
      const c = (rm - lm) / 2; // per unit u
      return {
        a,
        b,
        c,
        at: (x, y) => a + b * (y / (h - 1)) + c * (x / (w - 1)),
      };
    }

    /**
     * Removes the studio backdrop from a region of the source canvas and
     * composites the result over pure white.
     */
    function matte(srcCanvas, rx, ry, rw, rh, model, tolerance, protect) {
      const rctx = srcCanvas.getContext("2d");
      const rc = document.createElement("canvas");
      rc.width = rw;
      rc.height = rh;
      const ctx = rc.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(srcCanvas, rx, ry, rw, rh, 0, 0, rw, rh);

      const img = ctx.getImageData(0, 0, rw, rh);
      const d = img.data;
      const n = rw * rh;
      const lum = new Float32Array(n);
      const sat = new Uint8Array(n);
      for (let p = 0; p < n; p++) {
        const i = p << 2;
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        lum[p] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        sat[p] = Math.max(r, g, b) - Math.min(r, g, b);
      }

      // flood fill the backdrop, starting from the region border
      const T = tolerance;
      const isBg = new Uint8Array(n);
      const stack = [];
      const tryPush = (x, y) => {
        if (x < 0 || y < 0 || x >= rw || y >= rh) return;
        const p = y * rw + x;
        if (isBg[p]) return;
        if (sat[p] > 24) return;
        if (Math.abs(lum[p] - model.at(rx + x, ry + y)) > T) return;
        isBg[p] = 1;
        stack.push(p);
      };
      for (let x = 0; x < rw; x++) {
        tryPush(x, 0);
        tryPush(x, rh - 1);
      }
      for (let y = 0; y < rh; y++) {
        tryPush(0, y);
        tryPush(rw - 1, y);
      }
      while (stack.length) {
        const p = stack.pop();
        const x = p % rw;
        const y = (p / rw) | 0;
        tryPush(x + 1, y);
        tryPush(x - 1, y);
        tryPush(x, y + 1);
        tryPush(x, y - 1);
      }

      // The pouch body is white and can sit within the tolerance of the
      // backdrop, so the fill can nibble at it. Anything clearly brighter
      // than the backdrop inside the product zone is product, not backdrop.
      if (protect) {
        const gx0 = Math.max(0, protect.x - rx);
        const gy0 = Math.max(0, protect.y - ry);
        const gx1 = Math.min(rw, protect.x + protect.w - rx);
        const gy1 = Math.min(rh, protect.y + protect.h - ry);
        for (let y = gy0; y < gy1; y++) {
          for (let x = gx0; x < gx1; x++) {
            const p = y * rw + x;
            if (!isBg[p]) continue;
            if (sat[p] > 40) continue;
            if (lum[p] > model.at(rx + x, ry + y) + 6) isBg[p] = 0;
          }
        }
      }

      // feather the alpha (1 pass of a 3×3 box) and composite over white
      const alpha = new Uint8Array(n);
      for (let p = 0; p < n; p++) alpha[p] = isBg[p] ? 0 : 255;
      const soft = new Uint8Array(n);
      for (let y = 0; y < rh; y++) {
        for (let x = 0; x < rw; x++) {
          let sum = 0;
          let count = 0;
          for (let dy = -1; dy <= 1; dy++) {
            const ny = y + dy;
            if (ny < 0 || ny >= rh) continue;
            for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx;
              if (nx < 0 || nx >= rw) continue;
              sum += alpha[ny * rw + nx];
              count++;
            }
          }
          soft[y * rw + x] = Math.round(sum / count);
        }
      }
      for (let p = 0; p < n; p++) {
        const i = p << 2;
        const a = soft[p] / 255;
        d[i] = Math.round(d[i] * a + 255 * (1 - a));
        d[i + 1] = Math.round(d[i + 1] * a + 255 * (1 - a));
        d[i + 2] = Math.round(d[i + 2] * a + 255 * (1 - a));
        d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      void rctx;
      return rc;
    }

    function plate(region, size, fit) {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);
      const s = Math.min(
        (size * fit) / region.width,
        (size * fit) / region.height
      );
      const dw = region.width * s;
      const dh = region.height * s;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(region, (size - dw) / 2, (size - dh) / 2, dw, dh);
      return c;
    }

    /* ------------------------------------------------------------------ */
    /* load + downscale                                                    */
    /* ------------------------------------------------------------------ */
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
      const mn = Math.min(px[i], px[i + 1], px[i + 2]);
      const mx = Math.max(px[i], px[i + 1], px[i + 2]);
      minCh[p] = mn;
      satCh[p] = mx - mn;
    }

    /* ------------------------------------------------------------------ */
    /* product bounding box: printed artwork + the coloured spice band      */
    /* ------------------------------------------------------------------ */
    let px0 = w;
    let py0 = h;
    let px1 = 0;
    let py1 = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x;
        const printed = minCh[p] < 150;
        const coloured = satCh[p] > 60;
        if (printed || coloured) {
          if (x < px0) px0 = x;
          if (x > px1) px1 = x;
          if (y < py0) py0 = y;
          if (y > py1) py1 = y;
        }
      }
    }
    const padX = Math.round((px1 - px0) * 0.12);
    const padTop = Math.round((py1 - py0) * 0.18);
    const padBottom = Math.round((py1 - py0) * 0.05);
    const sx = Math.max(0, px0 - padX);
    const sy = Math.max(0, py0 - padTop);
    const sw = Math.min(w - sx, px1 - px0 + padX * 2);
    const sh = Math.min(h - sy, py1 - py0 + padTop + padBottom);

    const model = fitBackdrop(
      (() => {
        const lum = new Float32Array(w * h);
        for (let p = 0; p < w * h; p++) {
          const i = p << 2;
          lum[p] = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
        }
        return lum;
      })(),
      satCh,
      w,
      h
    );
    console.log(
      `model a=${model.a.toFixed(1)} b=${model.b.toFixed(1)} c=${model.c.toFixed(1)}`
    );

    const protectRect = {
      x: Math.max(0, px0 - padX),
      y: Math.max(0, py0 - padTop),
      w: Math.min(w, px1 - px0 + padX * 2),
      h: Math.min(h, py1 - py0 + padTop + padBottom),
    };
    const studioRegion = matte(
      canvas,
      sx,
      sy,
      sw,
      sh,
      model,
      12,
      protectRect
    );
    const studioPlate = plate(studioRegion, 1200, 0.94);

    /* ------------------------------------------------------------------ */
    /* macro: a zoomed slice of the spice window                            */
    /* ------------------------------------------------------------------ */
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
      const bandW = bx1 - bx0;
      const bandH = by1 - by0;
      const cx = (bx0 + bx1) / 2;
      const cy = (by0 + by1) / 2;
      let side = Math.max(bandH * 1.5, bandW * 0.25);
      side = Math.min(Math.round(side), Math.min(w, h));
      const mx = Math.max(0, Math.min(w - side, Math.round(cx - side / 2)));
      const my = Math.max(0, Math.min(h - side, Math.round(cy - side / 2)));
      const macroRegion = matte(canvas, mx, my, side, side, model, 12);
      const macroPlate = plate(macroRegion, 900, 1);
      macro = macroPlate.toDataURL("image/jpeg", 0.92);
    }

    return {
      studio: studioPlate.toDataURL("image/jpeg", 0.92),
      macro,
    };
  }, dataUrl);

  writeFileSync(
    path.join(OUT, `${slug}-studio.jpg`),
    Buffer.from(studio.split(",")[1], "base64")
  );
  if (macro) {
    writeFileSync(
      path.join(OUT, `${slug}-macro.jpg`),
      Buffer.from(macro.split(",")[1], "base64")
    );
  }
  console.error(
    `✓ ${slug}-studio.jpg${macro ? ` + ${slug}-macro.jpg` : ""} (${Date.now() - t0}ms)`
  );
}

await browser.close();
