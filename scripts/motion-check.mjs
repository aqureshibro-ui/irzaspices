/**
 * IRZA — motion verification: checks that scroll-driven animations actually run
 * (GSAP horizontal timeline pin, framer-motion reveals, marquee, header state).
 *
 * Usage: node scripts/motion-check.mjs [baseUrl]
 */
import { chromium } from "playwright-core";
import { CHROME, LAUNCH_ARGS } from "./_env.mjs";

const BASE = process.argv[2] ?? "http://localhost:3000";

const browser = await chromium.launch({
  executablePath: CHROME,
  args: LAUNCH_ARGS,
});

// ---------------------------------------------------------------- desktop
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "no-preference",
});
const page = await ctx.newPage();
await page.goto(BASE + "/en", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);

const probe = async (label) => {
  const data = await page.evaluate(() => {
    const track = document.querySelector("ol[data-track]") || document.querySelector(".timeline-track");
    const list = [...document.querySelectorAll("ol")].find((o) =>
      /Select|Sun Dry|Mix|Blend|Ground|Pack/i.test(o.innerText)
    );
    const el = track || list;
    const pinSpacer = el?.closest(".pin-spacer");
    const spacer = pinSpacer?.parentElement;
    const reveals = [...document.querySelectorAll('[style*="opacity"]')].filter(
      (n) => {
        const o = parseFloat(getComputedStyle(n).opacity);
        return o > 0.05 && o < 0.999;
      }
    ).length;
    const marquee = document.querySelector(".animate-marquee");
    const marqueeTransform = marquee
      ? getComputedStyle(marquee).transform
      : null;
    const header = document.querySelector("header");
    return {
      y: Math.round(window.scrollY),
      trackTransform: el ? getComputedStyle(el).transform : null,
      pinSpacer: pinSpacer ? pinSpacer.className : null,
      spacerHeight: spacer ? Math.round(spacer.getBoundingClientRect().height) : null,
      trackWidth: el ? Math.round(el.getBoundingClientRect().width) : null,
      trackRight: el ? Math.round(el.getBoundingClientRect().right) : null,
      partiallyFaded: reveals,
      marqueeTransform,
      headerSticky: header ? getComputedStyle(header).position : null,
      headerBg: header ? getComputedStyle(header).backgroundColor : null,
    };
  });
  console.log(
    `${label.padEnd(22)} y=${String(data.y).padStart(5)} trackX=${(data.trackTransform ?? "").slice(0, 40).padEnd(40)} w=${data.trackWidth} right=${data.trackRight} pin=${data.pinSpacer ? "yes" : "no"} spacer=${data.spacerHeight} faded=${data.partiallyFaded} hdr=${data.headerSticky}`
  );
  return data;
};

console.log("--- desktop scroll-through (/en) ---");
await probe("top");
for (const y of [800, 1600, 2400, 3200, 4000, 4600, 5000, 5400, 5800, 6200]) {
  await page.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
  await page.waitForTimeout(700);
  await probe(`scroll ${y}`);
}

// reveal check: elements hidden above viewport should be transparent
const revealCheck = await page.evaluate(() => {
  const nodes = [...document.querySelectorAll("section")].map((s) => ({
    id: s.className.slice(0, 28),
    opacity: getComputedStyle(s).opacity,
    y: Math.round(s.getBoundingClientRect().top),
  }));
  return nodes;
});
console.log("\nsection opacity:", JSON.stringify(revealCheck));

// marquee animation
const marqueeMoving = await page.evaluate(async () => {
  const m = document.querySelector(".animate-marquee");
  if (!m) return "no marquee element";
  const a = getComputedStyle(m).transform;
  await new Promise((r) => setTimeout(r, 600));
  const b = getComputedStyle(m).transform;
  return a !== b ? `moving (${a} → ${b})` : `static (${a})`;
});
console.log("marquee:", marqueeMoving);

await page.screenshot({ path: ".screenshots/motion-desktop.png" });
await ctx.close();

// ---------------------------------------------------------------- mobile
const mctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: "no-preference",
});
const mpage = await mctx.newPage();
await mpage.goto(BASE + "/en", { waitUntil: "networkidle" });
await mpage.waitForTimeout(1200);
const mobileTimeline = await mpage.evaluate(() => {
  const list = [...document.querySelectorAll("ol")].find((o) =>
    /Select|Sun Dry|Mix|Blend|Ground|Pack/i.test(o.innerText)
  );
  if (!list) return "none";
  const cs = getComputedStyle(list);
  return {
    display: cs.display,
    transform: cs.transform,
    width: Math.round(list.getBoundingClientRect().width),
    viewport: window.innerWidth,
    overflowsX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
});
console.log("\nmobile timeline:", JSON.stringify(mobileTimeline));

// horizontal-scroll marquee/ticker overflow check
const mobileOverflow = await mpage.evaluate(() => {
  const bad = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > window.innerWidth + 2) {
      const style = getComputedStyle(el);
      const parent = el.parentElement;
      const parentScrolls =
        parent &&
        (getComputedStyle(parent).overflowX === "auto" ||
          getComputedStyle(parent).overflowX === "hidden" ||
          getComputedStyle(parent).overflowX === "scroll");
      if (!parentScrolls && style.position !== "fixed") {
        bad.push(`${el.tagName}.${String(el.className).slice(0, 50)} right=${Math.round(r.right)}`);
      }
    }
    if (bad.length > 5) break;
  }
  return { docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, bad };
});
console.log("mobile overflow:", JSON.stringify(mobileOverflow));
await mpage.screenshot({ path: ".screenshots/motion-mobile.png" });
await mctx.close();

// -------------------------------------------------------- reduced motion
const rctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
});
const rpage = await rctx.newPage();
await rpage.goto(BASE + "/en", { waitUntil: "networkidle" });
await rpage.waitForTimeout(1200);
await rpage.evaluate(() => window.scrollTo(0, 5200));
await rpage.waitForTimeout(900);
const reduced = await rpage.evaluate(() => {
  const list = [...document.querySelectorAll("ol")].find((o) =>
    /Select|Sun Dry|Mix|Blend|Ground|Pack/i.test(o.innerText)
  );
  const section = document.querySelector("section");
  return {
    timelineTransform: list ? getComputedStyle(list).transform : null,
    timelineDisplay: list ? getComputedStyle(list).display : null,
    sectionOpacity: section ? getComputedStyle(section).opacity : null,
  };
});
console.log("reduced-motion:", JSON.stringify(reduced));
await rpage.screenshot({ path: ".screenshots/motion-reduced.png" });
await rctx.close();

await browser.close();
