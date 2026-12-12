// Writes figcraft.variables.json from the design system's tokens.json.
// Direction is one way: tokens.css -> tokens.json -> this file. Never edit a
// variable inside FigCraft and expect it to come back here.
//
//   bun run figcraft
//
// Then in FigCraft: file.open with `variables` pointing at the output, or pass
// it to figcraft-cli run as the `variables` argument.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import tokens from "@adityavhlvy/design-system/tokens.json";

/** #rrggbb to the 0..1 channel floats FigCraft stores. */
const hexToRgba = (hex: string): { r: number; g: number; b: number; a: number } => {
  const n = parseInt(hex.slice(1), 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255, a: 1 };
};

const OUT = join(import.meta.dir, "..", "figcraft.variables.json");
// The app reads the palette through this copy, so browser code never depends on
// a package export that a pinned tag may not carry yet.
const APP_OUT = join(import.meta.dir, "..", "src", "data", "tokens.json");
const COLLECTION = "VariableCollectionId:theme";
const MODE = { light: `${COLLECTION}/mode1`, dark: `${COLLECTION}/mode2` } as const;


/** One entry per name, both modes resolved from the same palette. */
const color = (name: string, id: number) => ({
  id: `VariableID:${id}`,
  name,
  collection: COLLECTION,
  resolvedType: "color",
  values: {
    [MODE.light]: { type: "color", value: hexToRgba(tokens.colors.light[name]) },
    [MODE.dark]: { type: "color", value: hexToRgba(tokens.colors.dark[name]) },
  },
  description: "",
});

// FigCraft reads a flat `light`/`dark` key as well as the mode ids. Writing all
// four keeps a file opened without mode data still showing the right palette.
const withPlainModes = (entry: ReturnType<typeof color>) => ({
  ...entry,
  values: {
    ...entry.values,
    light: entry.values[MODE.light],
    dark: entry.values[MODE.dark],
  },
});

// Scale, measured against the design. Values come from Tailwind's 4 px step and
// the control heights in controls.ts, so the canvas and the code agree.
const SCALE: Record<string, number> = {
  "space-4": 4,
  "space-8": 8,
  "space-12": 12,
  "space-16": 16,
  "space-24": 24,
  "space-32": 32,
  "space-48": 48,
  "space-64": 64,
  "space-96": 96,
  "control-sm": 44,
  "control-md": 44,
  radius: 0,
};

const number = (name: string, value: number, id: number) => ({
  id: `VariableID:${id}`,
  name,
  collection: COLLECTION,
  resolvedType: "number",
  values: { [MODE.light]: { type: "number", value }, [MODE.dark]: { type: "number", value } },
  description: "",
});

const text = (name: string, value: string, id: number) => ({
  id: `VariableID:${id}`,
  name,
  collection: COLLECTION,
  resolvedType: "string",
  values: { [MODE.light]: { type: "string", value }, [MODE.dark]: { type: "string", value } },
  description: "",
});

let next = 1;
const variables = [
  ...Object.keys(tokens.colors.light).map((name) => withPlainModes(color(name, next++))),
  ...Object.entries(SCALE).map(([name, value]) => number(name, value, next++)),
  ...Object.entries(tokens.fonts).map(([name, value]) => text(name, value, next++)),
];

const doc = {
  collections: [
    {
      id: COLLECTION,
      name: "Theme",
      modes: [
        { id: MODE.light, name: "light" },
        { id: MODE.dark, name: "dark" },
      ],
    },
  ],
  variables,
};

writeFileSync(OUT, `${JSON.stringify(doc, null, 2)}\n`);
writeFileSync(APP_OUT, `${JSON.stringify({ colors: tokens.colors, fonts: tokens.fonts, layers: tokens.layers }, null, 2)}\n`);
console.log(`wrote ${variables.length} variables to ${OUT} and the palette to ${APP_OUT}`);
