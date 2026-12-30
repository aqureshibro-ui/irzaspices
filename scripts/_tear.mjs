import { chromium } from "playwright-core";
const b = await chromium.launch({ channel: "chrome" });
for (const [w, tag] of [[1440, "desk"], [390, "mob"]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 950 }, deviceScaleFactor: 1, isMobile: w < 500 });
  await ctx.addInitScript(() => { try { sessionStorage.setItem("irza-welcome-shown-at", String(Date.now())); } catch {} });
  const p = await ctx.newPage();
  await p.goto("http://localhost:3100/en", { waitUntil: "networkidle" });
  await p.waitForTimeout(700);
  const shot = `.audit/shots/tear-${tag}.png`;
  const box = await p.evaluate(() => { const s = document.querySelector("section").getBoundingClientRect(); return { x: 0, y: Math.round(s.bottom - 24), width: Math.round(s.width), height: 24 }; });
  await p.screenshot({ path: shot, clip: box, fullPage: true });
  console.log(tag, JSON.stringify(box));
  await ctx.close();
}
await b.close();
