# Local Checks

Run these before pushing. Each one must exit 0.

```bash
bun install --frozen-lockfile
bun run check       # typecheck, lint, layers, knip
bun audit           # known vulnerabilities in the lockfile
bun run build       # rsbuild, web and ssr
bun run design      # regenerate the canvas from tokens, then read it
```

`bun run check` is what CI should run. It is the four gates in the order that
fails fastest: types, then style, then the layer rule, then dead code.

`bun run layers` fails on a raw colour, a control re-declared in a page, or a
theme write outside the design system. See the ownership table in DESIGN.md.

`bun run lint` is a real gate: the config in `eslint.config.mjs` registers
`@eslint/js`, `typescript-eslint`, and `eslint-plugin-react-hooks`. A probe
file with `any` and a stray `console.log` fails it.

Formatting is not enforced by a tool. Keep the existing style: no semicolon
churn, two spaces, lines near 120 columns.

The design system is a separate repo with its own gate:

```bash
cd ../design-system && bun run check
```

`check` runs the typecheck, the token and geometry and contrast tests, the
build, and fails if the committed `dist/` or `tokens.json` differs. Run it
before tagging a version.

`tokens.json` is generated from `tokens.css` by `bun run tokens`. The client
reads it through `src/data/tokens.json`, which `bun run figcraft` writes, so no
hex literal lives in the app and the brand page still shows a real value.
