/**
 * IRZA — contact sheet of the current public/products/*-studio.jpg + *-macro.jpg
 * rendered on a white plate so background inconsistencies are obvious.
 * Usage: node scripts/studio-sheet.mjs
 */
import { chromium } from "playwright-core";
import { readdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { CHROME, LAUNCH_ARGS } from "./_env.mjs";

const dir = path.resolve("public/products");

const files = readdirSync(dir);
const imageFiles = files.filter(f => f.endsWith("-studio.jpg") || f.endsWith("-macro.jpg"));

const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>IRZA Product Studio Sheet</title>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; background: #fff; color: #1e1712; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; padding: 20px; }
    .card { border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; }
    .card img { width: 100%; height: 200px; object-fit: cover; display: block; }
    .meta { padding: 8px 10px; font-size: 12px; color: #666; text-align: center; }
  </style>
</head>
<body>
  <h1 style="text-align: center; padding: 20px;">IRZA Product Studio Images</h1>
  <div class="grid">
`;

for (const f of imageFiles) {
  const url = `/products/${f}?w=3840&q=75`;
  html += `  <div class="card"><img src="${url}" alt="${f}"></div>\n`;
}

html += `  </div></body></html>`;

const sheet = path.join(dir, "_studio_sheet.html");
writeFileSync(sheet, html);

const browser = await chromium.launch({
  executablePath: CHROME,
  args: LAUNCH_ARGS,
});
