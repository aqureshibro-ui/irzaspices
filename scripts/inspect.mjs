/**
 * IRZA — interactive/element inspection shots (hover, drawer, menu, states).
 * Usage: node scripts/inspect.mjs [baseUrl]
 */
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { CHROME, LAUNCH_ARGS } from "./_env.mjs";

const BASE = process.argv[2] ?? "http://localhost:3000";
const OUT = ".screenshots";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  args: LAUNCH_ARGS,
});

// ------------------------------------------------- 1. product card detail
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await ctx.newPage();
  await page.goto(BASE + "/en/shop", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const card = page.locator("a[href*='/shop/']").first();
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await card.screenshot({ path: `${OUT}/50-product-card.png` });
  console.log("✓ 50-product-card");

  // hover state
  await card.hover();
  await page.waitForTimeout(800);
  await card.screenshot({ path: `${OUT}/51-product-card-hover.png` });
  console.log("✓ 51-product-card-hover");
  await ctx.close();
}

// ------------------------------------------------- 2. timeline (post-fix)
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  await page.goto(BASE + "/en", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  const section = page.locator("section", { hasText: "Four steps from farm to table." }).first();
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/52-timeline-start.png` });
  await page.evaluate(() => window.scrollBy(0, 500));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/53-timeline-scrub.png` });
  console.log("✓ 52/53 timeline");
  await ctx.close();
}

// ------------------------------------------------- 3. cart drawer + PDP
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  await page.goto(BASE + "/en/shop/black-pepper", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);

  // select a different variant (image switching)
  const variantButtons = page.locator("button").filter({ hasText: /\d+\s?g/i });
  const count = await variantButtons.count();
  console.log("variant buttons:", count);
  if (count > 1) {
    await variantButtons.nth(1).click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${OUT}/54-pdp-variant.png` });
    console.log("✓ 54-pdp-variant");
  }

  // add to cart
  const addBtn = page.getByRole("button", { name: /add to cart|add to bag/i }).first();
  if (await addBtn.count()) {
    await addBtn.click();
    await page.waitForTimeout(900);
  }
  console.log("✓ 55 after add-to-cart");

  // open cart drawer

  await page.evaluate(() => {
    const btns = [...document.querySelectorAll("header button")];
    const b = btns.find((x) => /cart/i.test(x.getAttribute("aria-label") || ""));
    (b || btns[btns.length - 1])?.click();
  });
  await page.waitForTimeout(1100);
  await page.screenshot({ path: `${OUT}/55-cart-drawer.png` });
  console.log("✓ 55-cart-drawer");
  await ctx.close();
}

// ------------------------------------------------- 4. mobile menu
{
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const page = await ctx.newPage();
  await page.goto(BASE + "/en", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    const btns = [...document.querySelectorAll("header button")];
    btns.find((b) => /menu|navigation/i.test(b.getAttribute("aria-label") || ""))?.click();
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/56-mobile-menu.png` });
  console.log("✓ 56-mobile-menu");
  await ctx.close();
}

// ------------------------------------------------- 5. checkout filled
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  await page.goto(BASE + "/en/shop/turmeric-powder", { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  await page.getByRole("button", { name: /add to cart/i }).first().click();
  await page.waitForTimeout(700);
  await page.goto(BASE + "/en/checkout", { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  const inputs = page.locator("input:not([type=hidden])");
  const n = await inputs.count();
  console.log("checkout inputs:", n);
  const values = [
    "Ayesha Khan",
    "03001234567",
    "ayesha@example.com",
    "House 12, Street 4, Block B",
    "1000",
  ];
  for (let i = 0; i < Math.min(n, values.length); i++) {
    await inputs.nth(i).fill(values[i]);
  }
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/57-checkout-filled.png`, fullPage: true });
  console.log("✓ 57-checkout-filled");
  await ctx.close();
}

await browser.close();
console.log("done");
