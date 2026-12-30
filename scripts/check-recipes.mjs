/**
 * Diagnostic: are the recipe collage images visible?
 * Reports computed opacity, bounding boxes, naturalWidth and loaded state.
 */
import { chromium } from "playwright-core";
import { CHROME, LAUNCH_ARGS } from "./_env.mjs";

const url = process.argv[2] ?? "http://localhost:3000/en/recipes";

const browser = await chromium.launch({ executablePath: CHROME, args: LAUNCH_ARGS });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);

// scroll through the page to trigger whileInView
await page.evaluate(async () => {
  const h = document.body.scrollHeight;
  for (let y = 0; y < h; y += 600) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 120));
  }
  window.scrollTo(0, 0);
});
await page.waitForTimeout(1200);

const data = await page.evaluate(() => {
  const out = [];
  document.querySelectorAll('a[href*="/shop/"] img').forEach((img) => {
    const r = img.getBoundingClientRect();
    const wrap = img.closest("a");
    const cs = getComputedStyle(img);
    const cw = getComputedStyle(wrap);
    const wrapRect = wrap.getBoundingClientRect();
    out.push({
      src: img.getAttribute("src")?.slice(-40),
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      rect: [Math.round(r.width), Math.round(r.height)],
      imgPosition: cs.position,
      imgWidth: cs.width,
      imgHeight: cs.height,
      imgInset: [cs.top, cs.right, cs.bottom, cs.left],
      imgBoxSizing: cs.boxSizing,
      imgPadding: cs.padding,
      wrapRect: [Math.round(wrapRect.width), Math.round(wrapRect.height)],
      wrapPosition: cw.position,
      wrapDisplay: cw.display,
      wrapAspect: cw.aspectRatio,
      parentClass: img.parentElement.className.slice(0, 80),
      parentRect: (() => {
        const pr = img.parentElement.getBoundingClientRect();
        return [Math.round(pr.width), Math.round(pr.height)];
      })(),
    });
  });
  return out;
});

console.log(JSON.stringify(data, null, 2));
console.log("console errors:", errors);
await browser.close();
