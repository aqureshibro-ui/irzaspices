/**
 * One-off patch: drop the leftover inline `const CHROME = ...` declarations
 * (the path now comes from `scripts/_env.mjs`).
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";

const dir = path.resolve("scripts");
const marker = 'import { CHROME, LAUNCH_ARGS } from "./_env.mjs";';

for (const file of readdirSync(dir)) {
  if (!file.endsWith(".mjs")) continue;
  const p = path.join(dir, file);
  const lines = readFileSync(p, "utf8").split("\n");
  if (!lines.some((l) => l.includes(marker))) continue;

  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^const CHROME\s*=/.test(line)) {
      // consume the whole declaration (may span two lines)
      let j = i;
      while (j < lines.length && !/;\s*$/.test(lines[j]) && j - i < 3) j++;
      i = j + 1;
      continue;
    }
    out.push(line);
    i++;
  }
  writeFileSync(p, out.join("\n"));
  console.log("fixed", file);
}
