// FigCraft plumbing: document, nodes, images, and the writer that produces a
// real .figcraft zip (document.json + images/).
//
// No thumbnail: a stale one from an earlier build would show the old drawing in
// Finder, which is worse than no thumbnail at all.
//
// Design rule for this file: auto layout is a *choice*, not a default. A page
// composition uses absolute coordinates, because that is how a designed page is
// laid out. Auto layout is used only where a list genuinely repeats.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

export const COLLECTION = "VariableCollectionId:theme";
export const MODES = { light: `${COLLECTION}/mode1`, dark: `${COLLECTION}/mode2` } as const;
export const ROOT = join(import.meta.dir, "..", "..");

export type Paint = Record<string, unknown>;

const hexToRgba = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255, a: 1 };
};

export const solid = (hex: string): Paint => ({
  type: "solid",
  color: hexToRgba(hex),
  opacity: 1,
  visible: true,
  blend: "normal",
});

const FILTERS = { exposure: 0, contrast: 0, saturation: 0, temperature: 0, tint: 0, highlights: 0, shadows: 0 };

export type Spec = Record<string, unknown> & { name: string; type: string };

export interface PlacedImage {
  hash: string;
  width: number;
  height: number;
  source: string;
}

const dims = (path: string): [number, number] => {
  const out = execFileSync("identify", ["-format", "%w %h", `${path}[0]`], { encoding: "utf8" }).trim();
  const [w, h] = out.split(" ").map(Number);
  if (!w || !h) throw new Error(`cannot read size of ${path}`);
  return [w, h];
};

export function makeDoc() {
  const nodes: Record<string, Spec & { id: number; parent?: number; children?: number[] }> = {};
  const images: Record<string, PlacedImage> = {};
  let next = 1;

  const add = (spec: Spec, parent: number): number => {
    const id = next++;
    // Only a container carries `children`. A leaf with an empty array imports
    // fine and then cannot be addressed: node.set fails with "no such node".
    const container = spec.type === "frame" || spec.type === "component" || spec.type === "section";
    nodes[id] = { ...spec, id, parent, ...(container ? { children: [] as number[] } : {}) };
    const p = nodes[parent];
    if (!p) throw new Error(`no parent ${parent} for ${spec.name}`);
    p.children = [...(p.children ?? []), id];
    return id;
  };

  /**
   * A FigCraft document has exactly one `page` node; top-level frames hang off
   * it. Without that node the frames import but are unreachable, and every
   * node.set fails with "no such node".
   */
  const pageNodeId = next++;
  nodes[pageNodeId] = {
    id: pageNodeId,
    name: "Design",
    type: "page",
    background: { r: 1, g: 1, b: 1, a: 1 },
    flows: [],
    prototype: { device: "None", background: { r: 0, g: 0, b: 0, a: 1 }, rotation: "portrait" },
    children: [],
    width: 0,
    height: 0,
  };

  /** A screen: a top-level frame on the page. */
  const pageIds: number[] = [];
  const page = (spec: Spec, w: number, h: number) => {
    const id = next++;
    nodes[id] = { ...spec, id, parent: pageNodeId, width: w, height: h, children: [] as number[] };
    nodes[pageNodeId].children = [...(nodes[pageNodeId].children ?? []), id];
    pageIds.push(id);
    return id;
  };

  /** Copies an image in and returns its paint. Deduplicated by content hash. */
  const image = (path: string, mode: "fill" | "fit" | "crop" | "tile" = "fill"): Paint => {
    const abs = path.startsWith("/") ? path : join(ROOT, path);
    const hash = createHash("sha256").update(readFileSync(abs)).digest("hex");
    if (!images[hash]) {
      const [width, height] = dims(abs);
      images[hash] = { hash, width, height, source: abs };
    }
    return {
      type: "image",
      image: hash,
      scale_mode: mode,
      scale: 1,
      rotation: 0,
      crop: null,
      filters: FILTERS,
      opacity: 1,
      visible: true,
      blend: "normal",
    };
  };

  return { nodes, images, add, page, pageIds, pageNodeId, image, nextId: () => next };
}

export type Doc = ReturnType<typeof makeDoc>;

/* ------------------------------------------------------------------ */
/* Nodes                                                              */
/* ------------------------------------------------------------------ */

export const frame = (
  name: string,
  opts: {
    x?: number;
    y?: number;
    w: number;
    h: number;
    fill?: string;
    stroke?: string;
    sides?: [number, number, number, number];
    radius?: number;
    clip?: boolean;
    type?: "frame" | "component" | "section";
    desc?: string;
    layout?: "horizontal" | "vertical";
    gap?: number;
    pad?: [number, number, number, number];
    main?: "min" | "center" | "max" | "spaceBetween";
    cross?: "min" | "center" | "max";
  },
): Spec => {
  const {
    x = 0, y = 0, w, h, fill, stroke, sides, radius = 0, clip = true,
    type = "frame", desc, layout, gap = 0, pad = [0, 0, 0, 0], main = "min", cross = "min",
  } = opts;
  const spec: Spec = {
    name, type, blend: "normal",
    transform: [1, 0, 0, 1, x, y],
    width: w, height: h,
    fills: fill ? [solid(fill)] : [],
    layout: layout
      ? { mode: layout, wrap: false, gap, cross_gap: 0, padding: pad, main_align: main, cross_align: cross,
          content_align: "auto", grid_columns: 2, grid_rows: 2, column_tracks: [], row_tracks: [],
          strokes_included: true, reverse_z: false }
      : null,
    clip,
  };
  if (radius) spec.corner_radius = radius;
  if (stroke) {
    spec.strokes = [solid(stroke)];
    spec.stroke = { weight: 1, align: "inside", sides: sides ?? [1, 1, 1, 1],
      cap_start: "none", cap_end: "none", join: "miter", miter_limit: 4, dashes: [] };
  }
  if (type === "component") { spec.description = desc ?? ""; spec.props = {}; }
  return spec;
};

/** An image plate: a frame whose fill is the photo itself. */
export const plate = (
  name: string,
  doc: Doc,
  opts: { x?: number; y?: number; w: number; h: number; src: string; mode?: "fill" | "fit" | "crop" },
): Spec => {
  const { x = 0, y = 0, w, h, src, mode = "fill" } = opts;
  return {
    name, type: "frame", blend: "normal", transform: [1, 0, 0, 1, x, y],
    width: w, height: h, fills: [doc.image(src, mode)], layout: null, clip: true,
  };
};

/**
 * Text at an absolute position. Height is a placeholder: the repair pass sets
 * textAutoResize to height so the real line box wins after the font is applied.
 */
export const text = (
  name: string,
  characters: string,
  opts: {
    x?: number; y?: number; w: number; size: number;
    weight?: string; family?: string; tracking?: number; lineHeight?: number;
    fill?: string; align?: "left" | "center" | "right";
  },
): Spec => {
  const {
    x = 0, y = 0, w, size, weight = "Regular", family = "Archivo",
    tracking = 0, lineHeight, fill = "#121518", align = "left",
  } = opts;
  const lh = lineHeight ?? Math.round(size * 1.25);
  const perLine = Math.max(8, Math.floor(w / (size * 0.52)));
  const lines = Math.max(1, Math.ceil(characters.length / perLine));
  return {
    name, type: "text", characters,
    // transform is required: without it FigCraft imports the layer but cannot
    // address it, and every node.set on it fails with "no such node".
    transform: [1, 0, 0, 1, x, y],
    style: { font_family: family, font_style: weight, font_size: size,
      line_height: { unit: "pixels", value: lh },
      letter_spacing: { unit: "pixels", value: tracking },
      decoration: "none", case: "original", fills: null, link: null },
    blend: "normal", width: w, height: Math.round(lines * lh),
    fills: [solid(fill)],
    child_layout: { sizing_h: "fixed", sizing_v: "hug", absolute: false, text_auto_resize: "height" },
    text_align: align,
  };
};

/** A hairline, as a 1 px frame so it survives every export path. */
export const rule = (name: string, opts: { x: number; y: number; w: number; color: string }) =>
  frame(name, { x: opts.x, y: opts.y, w: opts.w, h: 1, fill: opts.color, clip: false });

/* ------------------------------------------------------------------ */
/* Writer                                                             */
/* ------------------------------------------------------------------ */

export function writeDoc(
  doc: Doc,
  opts: { name: string; path: string; pages: number[]; variables: unknown },
) {
  const dir = mkdtempSync(join(tmpdir(), "figcraft-"));
  try {
    writeFileSync(
      join(dir, "document.json"),
      JSON.stringify({
        format: "figcraft",
        version: 1,
        name: opts.name,
        imageIndex: Object.values(doc.images).map(({ hash, width, height }) => ({ hash, width, height })),
        pages: opts.pages,
        nodes: doc.nodes,
        next_id: doc.nextId(),
        styles: [],
        variables: opts.variables,
        current_page: opts.pages[0],
        document_colors: [],
        comments: [],
      }, null, 1),
    );
    if (Object.keys(doc.images).length) {
      mkdirSync(join(dir, "images"), { recursive: true });
      for (const img of Object.values(doc.images)) copyFileSync(img.source, join(dir, "images", img.hash));
    }
    mkdirSync(dirname(opts.path), { recursive: true });
    rmSync(opts.path, { force: true });
    const entries = ["document.json"];
    if (Object.keys(doc.images).length) entries.push("images");
    execFileSync("zip", ["-q", "-r", opts.path, ...entries], { cwd: dir });
    return opts.path;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
