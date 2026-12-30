/**
 * IRZA — full-site audit: console errors, failed requests, broken images,
 * horizontal overflow, heading structure, and internal link health.
 *
 * Usage: node scripts/audit.mjs [baseUrl]
 */
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { CHROME, LAUNCH_ARGS } from "./_env.mjs";

const BASE = process.argv[2] ?? "http://localhost:3000";

const ROUTES = [
  "/en",
  "/ur",
  "/en/shop",
  "/ur/shop",
  "/en/shop/black-pepper",
  "/en/shop/turmeric-powder",
  "/en/checkout",
  "/en/story",
  "/en/why",
  "/en/recipes",
  "/en/wholesale",
  "/en/contact",
  "/en/shipping",
  "/en/returns",
  "/en/privacy",
  "/en/terms",
  "/admin/login",
];

const browser = await chromium.launch({
  executablePath: CHROME,
  args: LAUNCH_ARGS,
});

const results = [];
const allLinks = new Set();

for (const route of ROUTES) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const badResponses = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text().slice(0, 300));
    if (msg.type() === "warning" && /hydrat|Warning:/i.test(msg.text()))
      consoleErrors.push("[warn] " + msg.text().slice(0, 300));
  });
  page.on("pageerror", (err) => pageErrors.push(String(err).slice(0, 300)));
  page.on("requestfailed", (req) =>
    failedRequests.push(`${req.method()} ${req.url()} :: ${req.failure()?.errorText}`)
  );
  page.on("response", (res) => {
    if (res.status() >= 400)
      badResponses.push(`${res.status()} ${res.url()}`.slice(0, 300));
  });

  let status = 0;
  try {
    const res = await page.goto(BASE + route, {
      waitUntil: "networkidle",
      timeout: 45000,
    });
    status = res?.status() ?? 0;
  } catch (e) {
    pageErrors.push("NAVIGATION: " + String(e).slice(0, 200));
  }

  // Scroll through the page to trigger lazy content / animations, then back.
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let y = 0;
      const step = () => {
        y += window.innerHeight * 0.8;
        window.scrollTo(0, y);
        if (y < document.body.scrollHeight) setTimeout(step, 60);
        else resolve();
      };
      step();
    });
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(900);

  const dom = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll("img")];
    const broken = imgs
      .filter((i) => !i.complete || i.naturalWidth === 0)
      .map((i) => i.currentSrc || i.src || "(no src)");
    const overflow =
      document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const wide = [];
    if (overflow > 1) {
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        if (r.right > document.documentElement.clientWidth + 2 && r.width > 0) {
          wide.push(
            `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} right=${Math.round(r.right)}`
          );
        }
        if (wide.length > 6) break;
      }
    }
    const h1 = document.querySelectorAll("h1").length;
    const h2 = document.querySelectorAll("h2").length;
    const noAlt = [...document.querySelectorAll("img")]
      .filter((i) => !i.hasAttribute("alt"))
      .map((i) => i.currentSrc || i.src)
      .slice(0, 5);
    const links = [...document.querySelectorAll("a[href]")]
      .map((a) => a.getAttribute("href"))
      .filter((h) => h && h.startsWith("/") && !h.startsWith("//"));
    return {
      title: document.title,
      imgs: imgs.length,
      broken,
      overflow,
      wide,
      h1,
      h2,
      noAlt,
      links: [...new Set(links)],
      bodyText: document.body.innerText.length,
    };
  });

  dom.links.forEach((l) => allLinks.add(l));

  results.push({
    route,
    status,
    ...dom,
    consoleErrors: [...new Set(consoleErrors)],
    pageErrors: [...new Set(pageErrors)],
    failedRequests: [...new Set(failedRequests)],
    badResponses: [...new Set(badResponses)],
  });

  await context.close();
}

// Link health check
const linkStatus = [];
for (const link of [...allLinks].sort()) {
  try {
    const res = await fetch(BASE + link, { redirect: "manual" });
    linkStatus.push({ link, status: res.status });
  } catch (e) {
    linkStatus.push({ link, status: "ERR " + String(e).slice(0, 80) });
  }
}

await browser.close();

const out = { base: BASE, results, linkStatus };
mkdirSync("./.audit", { recursive: true });
writeFileSync("./.audit/audit.json", JSON.stringify(out, null, 2));

let bad = 0;
for (const r of results) {
  const issues = [];
  if (r.status !== 200) issues.push(`status=${r.status}`);
  if (r.consoleErrors.length) issues.push(`console(${r.consoleErrors.length})`);
  if (r.pageErrors.length) issues.push(`pageerror(${r.pageErrors.length})`);
  if (r.failedRequests.length) issues.push(`reqfail(${r.failedRequests.length})`);
  if (r.badResponses.length) issues.push(`http4xx5xx(${r.badResponses.length})`);
  if (r.broken.length) issues.push(`brokenImg(${r.broken.length})`);
  if (r.overflow > 1) issues.push(`overflowX=${r.overflow}`);
  if (r.noAlt.length) issues.push(`noAlt(${r.noAlt.length})`);
  if (issues.length) bad++;
  console.log(
    `${issues.length ? "✗" : "✓"} ${r.route.padEnd(28)} imgs=${String(r.imgs).padStart(3)} h1=${r.h1} h2=${String(r.h2).padStart(2)} text=${r.bodyText} ${issues.join(" ")}`
  );
  for (const e of r.consoleErrors.slice(0, 4)) console.log(`    console: ${e}`);
  for (const e of r.pageErrors.slice(0, 4)) console.log(`    pageerr: ${e}`);
  for (const e of r.failedRequests.slice(0, 4)) console.log(`    reqfail: ${e}`);
  for (const e of r.badResponses.slice(0, 4)) console.log(`    http:    ${e}`);
  for (const e of r.broken.slice(0, 4)) console.log(`    img:     ${e}`);
  for (const e of r.wide.slice(0, 4)) console.log(`    wide:    ${e}`);
}
console.log("\n--- link health ---");
for (const l of linkStatus)
  console.log(`${l.status !== 200 ? "✗" : "✓"} ${String(l.status).padStart(4)} ${l.link}`);
const brokenLinks = linkStatus.filter((l) => l.status !== 200);
console.log(
  `\n${results.length} routes audited · ${bad} with issues · ${linkStatus.length} links · ${brokenLinks.length} broken links`
);
