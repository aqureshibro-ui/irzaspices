/**
 * One-off patch: normalise the QA scripts to use the shared `_env.mjs`
 * (temp profile on D: because C: is full) and drop the duplicated CHROME
 * constant left behind by an earlier bulk edit.
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";

const dir = path.resolve("scripts");

for (const file of readdirSync(dir)) {
  if (!file.endsWith(".mjs")) continue;
  const p = path.join(dir, file);
  let s = readFileSync(p, "utf8");
  if (!s.includes("chromium.launch")) continue;
  const before = s;

  // 1. remove the inline CHROME constant (now imported from _env.mjs)
  s = s.replace(/^const CHROME = "C:\\\\Program Files\\\\Google\\\\Chrome\\\\Application\\\\chrome\.exe";\r?\n/m, "");

  // 2. point every launch at the imported constants
  s = s.replace(
    /executablePath: "C:\\\\Program Files\\\\Google\\\\Chrome\\\\Application\\\\chrome\.exe",/g,
    "executablePath: CHROME,"
  );
  s = s.replace(/args: \["--no-sandbox"\],/g, "args: LAUNCH_ARGS,");
  s = s.replace(/args: \["--no-sandbox", "--disable-dev-shm-usage"\],/g, "args: LAUNCH_ARGS,");

  // 3. make sure the shared env module is imported exactly once, before use
  if (!s.includes('from "./_env.mjs"')) {
    const lines = s.split("\n");
    let last = 0;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].startsWith("import ")) last = i;
    }
    lines.splice(last + 1, 0, 'import { CHROME, LAUNCH_ARGS } from "./_env.mjs";');
    s = lines.join("\n");
  } else {
    s = s.replace(/import \{ CHROME, LAUNCH_ARGS \} from "\.\/_env\.mjs";\r?\n(\s*const CHROME =[^\n]*\n)/g, 'import { CHROME, LAUNCH_ARGS } from "./_env.mjs";\n');
  }

  if (s !== before) {
    writeFileSync(p, s);
    console.log("patched", file);
  }
}
