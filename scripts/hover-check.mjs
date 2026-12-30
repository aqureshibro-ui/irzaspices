import { chromium } from "playwright-core";
import { CHROME, LAUNCH_ARGS } from "./_env.mjs";
const BASE = process.argv[2] ?? "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: CHROME,
  args: LAUNCH_ARGS,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(BASE + "/en/shop", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);

const card = page.locator("article").first();
await card.scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
await card.hover();
await page.waitForTimeout(1200);

const state = await page.evaluate(() => {
  const art = document.querySelector("article");
  const imgs = [...(art?.querySelectorAll("img") ?? [])].map((i) => ({
    src: (i.currentSrc || i.src).split("/").pop(),
    opacity: getComputedStyle(i).opacity,
  }));
  return { imgs };
});
console.log(JSON.stringify(state, null, 2));
await page.screenshot({ path: ".screenshots/61-card-hover-viewport.png" });
await browser.close();
