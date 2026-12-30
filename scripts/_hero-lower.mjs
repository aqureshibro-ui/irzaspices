import { chromium } from "playwright-core";
const b = await chromium.launch({ channel: "chrome" });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await ctx.addInitScript(() => { try { sessionStorage.setItem("irza-welcome-shown-at", String(Date.now())); } catch {} });
const p = await ctx.newPage();
for (const lang of ["en", "ur"]) {
  await p.goto(`http://localhost:3100/${lang}`, { waitUntil: "networkidle" });
  await p.waitForTimeout(700);
  const top = await p.evaluate(() => document.querySelector("section")?.offsetTop ?? 0);
  await p.evaluate((y) => window.scrollTo(0, y), top + 700);
  await p.waitForTimeout(600);
  await p.screenshot({ path: `.audit/shots/mob-${lang}-lower.png` });
  const info = await p.evaluate(() => {
    const sec = document.querySelector("section");
    const s = sec.getBoundingClientRect();
    const links = [ ...sec.querySelectorAll("a") ].map((a) => { const r = a.getBoundingClientRect(); return [ a.textContent.trim().slice(0, 16), Math.round(r.top - s.top), Math.round(r.height) ]; });
    return { heroH: Math.round(s.height), links };
  });
  console.log(lang, JSON.stringify(info));
}
await b.close();
