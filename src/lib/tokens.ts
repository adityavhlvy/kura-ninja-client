// The palette, as data. src/data/tokens.json is generated from the design
// system's tokens.css by `bun run figcraft`, so this repo never holds a hex
// literal and the brand page still shows and copies a real value.
import tokens from "@/data/tokens.json";

export type Theme = "light" | "dark";

/** Resolves `--ink`, `ink`, or `color-ink` to its value in one theme. */
export function tokenValue(token: string, theme: Theme): string {
  const name = token.replace(/^--(?:color-)?/, "");
  const value = (tokens.colors[theme] as Record<string, string>)[name];
  if (!value) throw new Error(`no colour token named ${name}`);
  return value.toUpperCase();
}

export const paletteOf = (theme: Theme) => tokens.colors[theme] as Record<string, string>;
