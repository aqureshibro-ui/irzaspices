/**
 * One-off asset prep: crop the eight IRZA pouches out of the collection
 * hero shot so every catalog product has its own image.
 * Coordinates measured against the 1536x1024 source (grid overlay pass).
 *
 * Run: node scripts/crop-pouches.mjs
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { PNG } = require("pngjs");

const SRC = "IRZA Premium Spice Collection.png";
const OUT = "public/products";

/** [name, x, y, width, height] */
const CROPS = [
  ["black-pepper", 190, 20, 272, 445],
  ["garam-masala", 522, 20, 274, 445],
  ["turmeric-powder", 852, 20, 274, 445],
  ["red-chilli-powder", 1192, 20, 274, 445],
  ["coriander-powder", 180, 512, 278, 458],
  ["cumin-powder", 520, 512, 276, 458],
  ["chilli-flakes", 852, 512, 274, 458],
  ["fennel-seeds", 1188, 512, 274, 458],
];

const src = PNG.sync.read(fs.readFileSync(SRC));
console.log(`source: ${src.width}x${src.height}`);
fs.mkdirSync(OUT, { recursive: true });

for (const [name, x, y, w, h] of CROPS) {
  const out = new PNG({ width: w, height: h });
  PNG.bitblt(src, out, x, y, w, h, 0, 0);
  const file = path.join(OUT, `${name}.png`);
  fs.writeFileSync(file, PNG.sync.write(out));
  console.log("wrote", file);
}
