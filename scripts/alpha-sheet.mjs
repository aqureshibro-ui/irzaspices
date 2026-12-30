/**
 * Renders the transparent product shots over a coloured panel so alpha
 * problems (holes in the pouch, leftover backdrops) are obvious at a glance.
 *
 * Usage: node scripts/alpha-sheet.mjs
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

const cells = slugs
  .map((slug) => {
    const img = readFileSync(path.resolve("public/products", `${slug}-studio.png`)).toString("base64");
    return `<figure><img src="data:image/png;base64,${img}" /><figcaption>${slug}</figcaption></figure>`;
  })
  .join("");

const html = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;background:#1E4D3B;font:12px/1.4 system-ui;color:#F3E9D2}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:12px}
  figure{margin:0;background:linear-gradient(135deg,#2f6b52,#14362a);border:1px solid #D99A1E44;border-radius:8px;padding:6px;text-align:center}
  img{width:100%;height:210px;object-fit:contain;display:block}
  figcaption{margin-top:4px;letter-spacing:.04em}
</style><div class="grid">${cells}</div>`;

const browser = await chromium.launch({ executablePath: CHROME, args: LAUNCH_ARGS });
const page = await browser.newPage({ viewport: { width: 1400, height: 700 } });
await page.setContent(html, { waitUntil: "load" });
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(OUT, "60-alpha-sheet.png"), fullPage: true });
await browser.close();
console.log("✓ .screenshots/60-alpha-sheet.png");
