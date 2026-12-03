# Local Checks

Run these before pushing. Each one must exit 0.

```bash
bun install --frozen-lockfile
bun run lint        # eslint, with react-hooks and typescript-eslint
bun run typecheck   # tsc --noEmit
bun run knip        # unused files, exports, and dependencies
bun audit           # known vulnerabilities in the lockfile
bun run build       # rsbuild, web and ssr
```

`bun run lint` is a real gate: the config in `eslint.config.mjs` registers
`@eslint/js`, `typescript-eslint`, and `eslint-plugin-react-hooks`. A probe
file with `any` and a stray `console.log` fails it.

Formatting is not enforced by a tool. Keep the existing style: no semicolon
churn, two spaces, lines near 120 columns.

The design system is a separate repo with its own gate:

```bash
cd ../design-system && bun run check
```

`check` runs the typecheck, the geometry and contrast tests, the build, and
fails if the committed `dist/` differs. Run it before tagging a version.
