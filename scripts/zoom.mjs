/**
 * Element zoom: screenshot a single selector at high DPI.
 * Usage: node scripts/zoom.mjs <url> <selector> <outName> [dark]
 */
import { chromium } from "playwright-core";
import path from "node:path";
import { mkdirSync } from "node:fs";
import { CHROME, LAUNCH_ARGS } from "./_env.mjs";

const [url, selector, out, dark] = process.argv.slice(2);
const OUT = path.resolve(".screenshots");
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, args: LAUNCH_ARGS });
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 2,
  colorScheme: dark ? "dark" : "light",
});
const page = await ctx.newPage();
await page.addInitScript((theme) => {
  try {
    localStorage.setItem("irza-theme", theme);
  } catch {}
}, dark ? "dark" : "light");
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
const el = await page.$(selector);
if (!el) {
  console.log("selector not found:", selector);
} else {
  await el.screenshot({ path: path.join(OUT, `${out}.png`) });
  console.log(`✓ .screenshots/${out}.png`);
}
await browser.close();
