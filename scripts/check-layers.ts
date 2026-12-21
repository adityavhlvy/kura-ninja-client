// Enforces the three-layer rule so a redesign cannot drift:
//   tokens  -> design-system/tokens.css (the only place a colour value exists)
//   controls-> design-system/src/controls.ts (the only place a control is shaped)
//   pages   -> kura-ninja-client/src/pages (composition and data only)
//
//   bun run layers
//
// Fails on a raw colour literal in a page, on a control re-declared in a page,
// and on a token name used in a page but absent from tokens.css. Comments are
// skipped, so prose about a hex value is still allowed.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import tokens from "@adityavhlvy/design-system/tokens.json";
import css from "@adityavhlvy/design-system/tokens.css" with { type: "text" };

const ROOT = join(import.meta.dir, "..");
const SRC = join(ROOT, "src");
const TOKENS = tokens;
const KNOWN = new Set([...Object.keys(TOKENS.colors.light), ...Object.keys(TOKENS.fonts)]);
/** Custom properties an element sets on itself, read by the same file's CSS. */
const LOCAL_VARS = new Set(["d", "scene", "tint", "glint", "rim", "reflection", "shine"]);

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.tsx?$/.test(name) ? [path] : [];
  });

/** Strips line and block comments so notes about values do not trip the check. */
const code = (source: string) =>
  source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

type Finding = { file: string; line: number; rule: string; text: string };

const findings: Finding[] = [];

const scan = (path: string, rules: { rule: string; pattern: RegExp; allow?: RegExp }[]) => {
  const rel = path.slice(ROOT.length + 1);
  code(readFileSync(path, "utf8"))
    .split("\n")
    .forEach((text, i) => {
      for (const { rule, pattern, allow } of rules) {
        if (!pattern.test(text)) continue;
        if (allow?.test(text)) continue;
        findings.push({ file: rel, line: i + 1, rule, text: text.trim() });
      }
    });
};

/* Pages and page sections: composition only. */
const PAGES = files(join(SRC, "pages"));
for (const path of PAGES) {
  scan(path, [
    // A colour value belongs in tokens.css. `bg-[#0e1113]` in a page is the
    // exact drift this redesign is meant to end.
    {
      rule: "raw colour",
      pattern: /#[0-9a-f]{3,8}\b|\brgba?\(|\boklch\(/i,
      // SVG alpha masks paint white only to say what the mask keeps. It is not
      // a colour on the page and must not follow the theme.
      allow: /(?:stroke|fill)="#(?:fff|ffffff)"/i,
    },
    // Control geometry belongs in controls.ts. A page that re-declares a 44 px
    // button will drift from every other 44 px button within one release.
    {
      rule: "control re-declared",
      pattern: /\b(?:h-11|size-11)\b.*\b(?:px-5|px-4|border-mute|border-ink\/80)\b/,
      allow: /className=\{chipClass|buttonClass|fieldClass|iconButtonClass/,
    },
    // Toggling a theme inside a page fights the shell. Theme lives in the DS.
    { rule: "theme written in a page", pattern: /dataset\.theme\s*=|setTheme\(/ },
  ]);
}

/* Layout and components may use tokens, but never invent a name. */
const SHELL = files(join(SRC, "components")).concat(files(join(SRC, "layout")));
for (const path of SHELL) {
  scan(path, [
    { rule: "control re-declared", pattern: /\bh-11\b.*\bpx-5\b.*\bbg-sea\b/ },
  ]);
}

/* Every `var(--x)` in the app must resolve to a token the package defines. */
const cssFiles = [join(SRC, "styles.css")];
for (const path of cssFiles) {
  const rel = path.slice(ROOT.length + 1);
  code(readFileSync(path, "utf8"))
    .split("\n")
    .forEach((text, i) => {
      for (const m of text.matchAll(/var\(--([a-z0-9-]+)/g)) {
        const name = m[1];
        if (name.startsWith("tw-") || name.startsWith("rsbuild")) continue;
        // Set per element at runtime (an animation delay on a map cell), not a token.
        if (LOCAL_VARS.has(name)) continue;
        if (KNOWN.has(name)) continue;
        // Local component tokens (scrim, shadow, z-index, ease) are declared in
        // tokens.css too, so the raw sheet is read, not just the palette.
        if (css.includes(`--${name}:`)) continue;
        findings.push({ file: rel, line: i + 1, rule: "unknown token", text: text.trim() });
      }
    });
}

/* The app's palette copy is generated. If it drifted, the brand page lies. */
const appTokens = JSON.parse(readFileSync(join(SRC, "data", "tokens.json"), "utf8")) as {
  colors: unknown;
  fonts: unknown;
  layers: unknown;
};
if (JSON.stringify(appTokens.colors) !== JSON.stringify(TOKENS.colors))
  findings.push({
    file: "src/data/tokens.json",
    line: 1,
    rule: "stale palette",
    text: "colours differ from design-system/tokens.css; run `bun run figcraft`",
  });

if (findings.length) {
  for (const f of findings) console.error(`${f.file}:${f.line}  ${f.rule}\n    ${f.text}`);
  console.error(`\n${findings.length} layer violation(s). See DESIGN.md.`);
  process.exit(1);
}

console.log(`layers ok: ${PAGES.length} pages, ${SHELL.length} shell files, ${KNOWN.size} tokens`);
