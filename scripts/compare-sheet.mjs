/**
 * Comparison sheet of the product image candidates on the IRZA cream plate.
 *
 * Usage: node scripts/compare-sheet.mjs
 */
import { chromium } from "playwright-core";
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { CHROME, LAUNCH_ARGS } from "./_env.mjs";

const OUT = path.resolve(".screenshots");
mkdirSync(OUT, { recursive: true });

const slugs = [
  "black-pepper",
  "garam-masala",
  "turmeric-powder",
  "red-chilli-powder",
  "coriander-powder",
  "cumin-powder",
  "chilli-flakes",
  "fennel-seeds",
];

const b64 = (file) => {
  try {
    return readFileSync(path.resolve("public/products", file)).toString("base64");
  } catch {
    return null;
  }
};

const row = (label, files) => {
  const cells = slugs
    .map((slug, i) => {
      const img = b64(files[i]);
      if (!img) return `<figure class="missing">${slug}</figure>`;
      const mime = files[i].endsWith(".jpg") ? "jpeg" : "png";
      return `<figure><img src="data:image/${mime};base64,${img}" /><figcaption>${slug}</figcaption></figure>`;
    })
    .join("");
  return `<h3>${label}</h3><div class="grid">${cells}</div>`;
};

const html = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;background:#fbf6ea;font:12px/1.4 system-ui;color:#1e1712}
  h3{margin:14px 12px 4px;font:600 13px/1 system-ui;letter-spacing:.06em;text-transform:uppercase;color:#1E4D3B}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:0 12px 12px}
  figure{margin:0;background:#fff;border:1px solid #e2d3b8;border-radius:14px;padding:6px;text-align:center}
  img{width:100%;height:200px;object-fit:contain;display:block}
  figcaption{margin-top:4px;color:#6b5a45}
  .missing{display:flex;align-items:center;justify-content:center;height:210px;color:#a33}
</style>
${row("studio crop (jpg, white plate)", slugs.map((s) => `${s}-studio.jpg`))}
${row("macro crop (jpg, white plate)", slugs.map((s) => `${s}-macro.jpg`))}
`;

const browser = await chromium.launch({ executablePath: CHROME, args: LAUNCH_ARGS });
const page = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
await page.setContent(html, { waitUntil: "load" });
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(OUT, "61-compare-sheet.png"), fullPage: true });
await browser.close();
console.log("✓ .screenshots/61-compare-sheet.png");
