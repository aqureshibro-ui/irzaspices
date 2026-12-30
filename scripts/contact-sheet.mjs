import { chromium } from "playwright-core";
import { readdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { CHROME, LAUNCH_ARGS } from "./_env.mjs";

const dir = path.resolve("assets/product-images");
const files = readdirSync(dir).filter((f) => !f.endsWith(".html"));
const html = `<!doctype html><html><body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;font:13px sans-serif;color:#fff">
${files
  .map(
    (f) =>
      `<div style="position:relative"><img src="${encodeURIComponent(f)}" style="width:100%;display:block"><span style="position:absolute;bottom:2px;left:2px;background:#000c;padding:2px 4px">${f}</span></div>`
  )
  .join("")}
</body></html>`;

const sheet = path.join(dir, "_sheet.html");
writeFileSync(sheet, html);

const browser = await chromium.launch({
  executablePath: CHROME,
  args: LAUNCH_ARGS,
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(pathToFileURL(sheet).href);
await page.waitForTimeout(2000);
await page.screenshot({ path: ".screenshots/60-contact-sheet.jpg", fullPage: true, type: "jpeg", quality: 82 });
await browser.close();
console.log("ok");
