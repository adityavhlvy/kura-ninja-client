# Kura Ninja Client

Personal portfolio of Aditya Vahlevy Nugraha, Software Engineer working
across geospatial analytics, AI agent orchestration, and full-stack engineering.

A prerendered React app styled as a Renaissance folio typeset by a terminal:
an ASCII aurora behind glass terminal windows. The design system is in
[`../DESIGN.md`](../DESIGN.md) and the content model in
[`../PRODUCT.md`](../PRODUCT.md).

## Data

Content is never hardcoded in the UI. `scripts/sync-data.ts` runs before every
`dev` and `build`:

```
../portfolio-data/{projects,journey,certifications,profile}.yml  ->  src/data/*.json
../portfolio-data/assets/**                                      ->  public/assets/**
```

Edit the YAML, not the generated JSON. `src/data/portfolio.ts` is the typed
accessor layer and the only module views import data from. The
`profile-photos/casual-photo-multi-direction` folder is excluded on purpose.

The journey map comes from the province boundaries in `data/geospatial-data/`
(gitignored, large). Regenerate it with `bun run map` after changing the grid
size. The small output, `src/data/archipelago.json`, is committed.

## Getting started

```bash
bun install
bun run dev      # http://localhost:3000
```

## Scripts

| Command | Purpose |
| --- | --- |
| `bun run dev` | Sync data, then start the Rsbuild dev server |
| `bun run build` | Sync data, then production build to `dist/` |
| `bun run preview` | Serve the production build |
| `bun run map` | Rebuild the hex map from the province CSV |
| `bun run brand` | Rebuild the logo kit in `public/` |
| `bun run check` | Typecheck, lint, layer check, and knip |
| `bun run og` | Rebuild the social card `public/assets/og.jpg` |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run knip` | Report unused files, deps, and exports |

## Stack

React 19, React Router 7, Rsbuild, Tailwind CSS 4, Framer Motion, `cmdk`, and
Phosphor icons via `react-icons/pi`.

## Layout

```
src/
  styles.css      tokens and base styles
  App.tsx         routes, page transitions, command menu
  layout/         Header, Footer
  components/     AsciiBackdrop, AsciiPlate, PageIntro, ArchipelagoMap, ...
  pages/          one file per route, home/ holds the home sections
  data/           generated JSON + portfolio.ts accessors
  lib/            theme, clipboard, media query, title hooks
scripts/          sync-data.ts, build-archipelago.ts
```

## Conventions

- Content sits on `.leaf` windows and controls on `.glass`, both from the design system.
- Paintings in `public/art/` are public domain (Wikimedia Commons).
- Colour comes from tokens (`bg-paper`, `text-mute`, `border-line`, `text-sea`).
- No em-dash in any visible string.
