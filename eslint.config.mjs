import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default defineConfig([
  globalIgnores(["dist/**", "dist-ssr/**", "node_modules/**"]),
  js.configs.recommended,
  ...tseslint.configs.recommended,
  // The plugin ships an eslintrc-shaped preset; flat config needs the shape
  // spelled out, with the plugin registered as an object.
  {
    plugins: { "react-hooks": reactHooks },
    rules: reactHooks.configs["recommended-latest"].rules,
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      // Unused args are only noise when a library passes them through.
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      // Prefer `import type` so the bundler never keeps a type-only import.
      "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports" }],
    },
  },
  {
    // Build-time scripts and the self-check read Node APIs directly.
    files: ["scripts/**/*.ts", "src/**/*.check.ts", "rsbuild.config.ts"],
    languageOptions: { globals: globals.node },
  },
]);
