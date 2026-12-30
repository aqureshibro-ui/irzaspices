/**
 * IRZA — screenshot capture for visual review.
 * Usage: node scripts/shots.mjs [baseUrl]
 * Output: .screenshots/*.png + .screenshots/index.json
 */
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { CHROME, LAUNCH_ARGS } from "./_env.mjs";

const BASE = process.argv[2] ?? "http://localhost:3000";
const OUT = ".screenshots";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  args: LAUNCH_ARGS,
});

const manifest = [];

async function capture({
  route,
  name,
  width = 1440,
  height = 900,
  scale = 0.5,
  dark = false,
  fullPage = false,
  scrollY = null,
  wait = 2200,
  mobile = false,
}) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: scale,
    colorScheme: dark ? "dark" : "light",
    isMobile: mobile,
    hasTouch: mobile,
    userAgent: mobile
      ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
      : undefined,
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 200));
  });

  await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 45000 });
  if (dark) {
    await page.evaluate(() => {
      localStorage.setItem("irza-theme", "dark");
      document.documentElement.classList.add("dark");
    });
  }
  await page.waitForTimeout(wait);

  if (scrollY !== null) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), scrollY);
    await page.waitForTimeout(1400);
  }

  const metrics = await page.evaluate(() => {
    const t = document.querySelector("[data-timeline-track]");
    const doc = document.documentElement;
    return {
      scrollY: Math.round(window.scrollY),
      docHeight: doc.scrollHeight,
      overflowX: doc.scrollWidth - doc.clientWidth,
      rtl: doc.dir || doc.getAttribute("dir"),
      lang: doc.lang,
      timelineTransform: t ? getComputedStyle(t).transform : null,
      visibleText: document.body.innerText.length,
    };
  });

  const file = `${OUT}/${name}.png`;
  await page.screenshot({ path: file, fullPage });
  manifest.push({ route, name, file, errors: [...new Set(errors)], metrics });
  console.log(
    `✓ ${name.padEnd(34)} ${route.padEnd(26)} doc=${metrics.docHeight} rtl=${metrics.rtl} tl=${metrics.timelineTransform?.slice(0, 34) ?? "-"} errs=${errors.length}`
  );
  await context.close();
}



// ---- Desktop, light -------------------------------------------------
await capture({ route: "/en", name: "01-home-desktop-full", fullPage: true });
await capture({ route: "/en", name: "02-home-hero", scrollY: 0 });
await capture({ route: "/en", name: "03-home-bestsellers", scrollY: 1500 });
await capture({ route: "/en", name: "04-home-whyirza", scrollY: 3100 });
await capture({ route: "/en", name: "05-home-timeline", scrollY: 4700 });
await capture({ route: "/en", name: "06-home-footer", scrollY: 12000 });
await capture({ route: "/en/shop", name: "07-shop-desktop", fullPage: true });
await capture({ route: "/en/shop/black-pepper", name: "08-pdp-desktop", fullPage: true });
await capture({ route: "/en/story", name: "09-story-desktop", fullPage: true });
await capture({ route: "/en/recipes", name: "10-recipes-desktop", fullPage: true });
await capture({ route: "/en/checkout", name: "11-checkout-desktop", fullPage: true });
await capture({ route: "/en/wholesale", name: "12-wholesale-desktop", fullPage: true });
await capture({ route: "/en/why", name: "13-why-desktop", fullPage: true });
await capture({ route: "/admin/login", name: "14-admin-login", fullPage: true });

// ---- Dark mode ------------------------------------------------------
await capture({ route: "/en", name: "20-home-dark-full", dark: true, fullPage: true });
await capture({ route: "/en/shop", name: "21-shop-dark", dark: true, fullPage: true });
await capture({ route: "/en/shop/black-pepper", name: "22-pdp-dark", dark: true, fullPage: true });

// ---- Urdu (RTL) -----------------------------------------------------
await capture({ route: "/ur", name: "30-urdu-home-full", fullPage: true });
await capture({ route: "/ur/shop", name: "31-urdu-shop", fullPage: true });

// ---- Mobile ---------------------------------------------------------
await capture({
  route: "/en",
  name: "40-mobile-home-full",
  width: 390,
  height: 844,
  scale: 1,
  mobile: true,
  fullPage: true,
});
await capture({
  route: "/en",
  name: "41-mobile-hero",
  width: 390,
  height: 844,
  scale: 1,
  mobile: true,
});
await capture({
  route: "/en/shop/black-pepper",
  name: "42-mobile-pdp",
  width: 390,
  height: 844,
  scale: 1,
  mobile: true,
  fullPage: true,
});
await capture({
  route: "/en/checkout",
  name: "43-mobile-checkout",
  width: 390,
  height: 844,
  scale: 1,
  mobile: true,
  fullPage: true,
});
await capture({
  route: "/ur",
  name: "44-mobile-urdu-home",
  width: 390,
  height: 844,
  scale: 1,
  mobile: true,
  fullPage: true,
});

await browser.close();
writeFileSync(`${OUT}/index.json`, JSON.stringify(manifest, null, 2));
console.log(`\n${manifest.length} screenshots → ${OUT}/`);
