import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored stageshow kit (third-party, copied as shipped): linted by its source, not here
    "src/components/stageshow/kit/**",
    // Local agent skills carry vendored example/kit code, not app code
    ".agents/**",
    // Vendored SEO tooling (third-party, not app code)
    "claude-seo/**",
  ]),
]);

export default eslintConfig;
