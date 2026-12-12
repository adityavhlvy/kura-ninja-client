// Builds the design file from the real content and the real screenshots.
//
//   bun run design
//
// This is a layout engine, not a template dump. Text is measured before it is
// placed: every string is rendered once to find its true line count, then the
// page is composed from those measurements. Without that step a 100 px claim
// overlaps the paragraph under it, which is exactly what a guessed height does.
//
// Flow inside a page is a cursor, not magic numbers:
//
//   const c = flow(id, 168);
//   c.block("kicker", ...);   // advances by the measured height + gap
//
// Auto layout stays off. A designed page is positioned; auto layout is for
// lists that genuinely repeat, and there is one of those per page at most.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { frame, makeDoc, plate, rule, text, writeDoc } from "./lib/figcraft";

const ROOT = join(import.meta.dir, "..");
const REPO = join(ROOT, "..");
const OUT = join(REPO, "artifacts", "kura-ninja-client.generated.figcraft");
const CLI = "/usr/bin/figcraft-cli";

/* ------------------------------------------------------------------ */
/* Content                                                            */
/* ------------------------------------------------------------------ */

interface Tokens {
  colors: { light: Record<string, string>; dark: Record<string, string> };
  fonts: Record<string, string>;
}
interface Project {
  slug: string;
  title: string;
  image: string;
  images?: string[];
  description: string;
  techStack: string[];
  date: string;
  status: string;
  problemChangeResult?: { problem: string; change: string; result: string }[];
  beforeAfter?: { measure: string; before: string; after: string }[];
}
interface Post {
  slug: string;
  title: string;
  summary: string;
  date: string;
  minutes: number;
  cover?: string;
}

const tokens = JSON.parse(readFileSync(join(REPO, "design-system", "tokens.json"), "utf8")) as Tokens;
const L = tokens.colors.light;

const profile = JSON.parse(readFileSync(join(ROOT, "src", "data", "profile.json"), "utf8")) as {
  bio: { name: string; alias: string };
  contact: { socials?: { name: string }[] };
  tagline: string;
  tagline_suffix: string;
};
const projects = (JSON.parse(readFileSync(join(ROOT, "src", "data", "projects.json"), "utf8")) as { projects: Project[] })
  .projects;
const posts = (JSON.parse(readFileSync(join(ROOT, "src", "data", "posts.json"), "utf8")) as { posts: Post[] }).posts;
const toolsSrc = readFileSync(join(ROOT, "src", "data", "tools.ts"), "utf8");
const TOOLS = [...toolsSrc.matchAll(/name: "([^"]+)",\s*summary:\s*"([^"]+)"/g)].map((m) => ({
  name: m[1],
  summary: m[2],
}));

/* ------------------------------------------------------------------ */
/* Measurement                                                        */
/* ------------------------------------------------------------------ */

/**
 * One probe document holds every string at its real size and width. FigCraft
 * reports the wrapped height, which is the only way to know where the next
 * block starts without reimplementing its line breaker.
 */
interface Probe {
  id: number;
  chars: string;
  width: number;
  size: number;
  weight: string;
  family: string;
  leading: number;
  tracking: number;
}

const probes: Probe[] = [];
const measured = new Map<string, number>();
const keyOf = (p: Probe) =>
  `${p.family}|${p.weight}|${p.size}|${p.width}|${p.leading}|${p.tracking}|${p.chars}`;

function measureAll() {
  const dir = mkdtempSync(join(tmpdir(), "figcraft-measure-"));
  try {
    const nodes: Record<string, unknown> = {
      "1": {
        id: 1, name: "M", type: "page", background: { r: 1, g: 1, b: 1, a: 1 }, flows: [],
        prototype: { device: "None", background: { r: 0, g: 0, b: 0, a: 1 }, rotation: "portrait" },
        children: [2], width: 0, height: 0,
      },
      "2": {
        id: 2, name: "Probes", type: "frame", parent: 1, children: [] as number[], blend: "normal",
        transform: [1, 0, 0, 1, 0, 0], width: 2000, height: 100, fills: [], layout: null, clip: true,
      },
    };
    probes.forEach((p, i) => {
      const id = i + 3;
      (nodes["2"] as { children: number[] }).children.push(id);
      nodes[String(id)] = {
        id, name: keyOf(p), type: "text", parent: 2, characters: p.chars,
        transform: [1, 0, 0, 1, 0, i * 200],
        style: {
          font_family: p.family, font_style: p.weight, font_size: p.size,
          line_height: { unit: "pixels", value: p.leading },
          letter_spacing: { unit: "pixels", value: p.tracking },
          decoration: "none", case: "original", fills: null, link: null,
        },
        blend: "normal", width: p.width, height: p.leading,
        fills: [{ type: "solid", color: { r: 0, g: 0, b: 0, a: 1 }, opacity: 1, visible: true, blend: "normal" }],
        child_layout: { sizing_h: "fixed", sizing_v: "hug", absolute: false, text_auto_resize: "height" },
        text_align: "left",
      };
    });

    writeFileSync(
      join(dir, "document.json"),
      JSON.stringify({
        format: "figcraft", version: 1, name: "measure", imageIndex: [], pages: [1], nodes,
        next_id: probes.length + 3, styles: [], variables: { collections: [], variables: [] },
        current_page: 1, document_colors: [], comments: [],
      }),
    );
    execFileSync("zip", ["-q", "-r", "m.figcraft", "document.json"], { cwd: dir });

    // One node.set pass forces FigCraft to lay the text out; then read the file.
    const script = join(dir, "s.json");
    writeFileSync(script, JSON.stringify([{ command: "node.set", params: { ids: probes.map((_, i) => i + 3), textAutoResize: "height" } }]));
    execFileSync(CLI, ["run", script, "--in", join(dir, "m.figcraft"), "--out", join(dir, "o.figcraft"),
      "--automation-read-root", dir, "--automation-write-root", dir], { stdio: "ignore" });

    const out = JSON.parse(
      execFileSync("unzip", ["-p", join(dir, "o.figcraft"), "document.json"], { encoding: "utf8", maxBuffer: 64 << 20 }),
    ) as { nodes: Record<string, { name: string; height: number }> };
    for (const node of Object.values(out.nodes)) {
      if (node.name.includes("|")) measured.set(node.name, node.height);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Height of a string at a width, in px. Registers a probe on first use. */
function h(chars: string, width: number, size: number, leading: number, weight = "Regular", family = "Archivo", tracking = 0) {
  const p: Probe = { id: probes.length + 3, chars, width, size, weight, family, leading, tracking };
  const k = keyOf(p);
  if (!probes.some((x) => keyOf(x) === k)) probes.push(p);
  return measured.get(k) ?? Math.round(leading * Math.ceil(chars.length / (width / (size * 0.52))));
}

/* ------------------------------------------------------------------ */
/* Geometry                                                           */
/* ------------------------------------------------------------------ */

const W = 1440;
const G = 80;
const COL = W - G * 2;
const HALF = (COL - 40) / 2;
const asset = (p: string) => join(ROOT, "public", p.replace(/^\//, ""));

let doc = makeDoc();
let screens: number[] = [];

/**
 * A screen: fixed width, height decided after composition.
 *
 * Screens are laid out in a row on the canvas, 160 px apart. FigCraft positions
 * top-level frames by their transform, so leaving them all at 0,0 stacks every
 * page on top of the first one and the file reads as a single bad page.
 */
let screenX = 0;
const SCREEN_GAP = 160;
function screen(name: string, ground: string) {
  const spec = frame(name, { x: screenX, y: 0, w: W, h: 100, fill: ground });
  screenX += W + SCREEN_GAP;
  const id = doc.page(spec, W, 100);
  screens.push(id);
  return id;
}

/**
 * A vertical cursor. Every block returns the y it occupied and advances the
 * cursor, so a page never contains a hand-computed offset.
 */
function flow(parent: number, startY: number) {
  let y = startY;
  return {
    get y() {
      return y;
    },
    gap(n: number) {
      y += n;
    },
    set(n: number) {
      y = n;
    },
    /** Text block; returns the id so callers can anchor further layers to it. */
    text(
      name: string,
      chars: string,
      opts: { w?: number; size: number; leading?: number; weight?: string; family?: string; fill?: string; tracking?: number; align?: "left" | "center" | "right"; x?: number },
    ) {
      const leading = opts.leading ?? Math.round(opts.size * 1.25);
      const w = opts.w ?? COL;
      const height = h(chars, w, opts.size, leading, opts.weight, opts.family, opts.tracking);
      const id = doc.add(
        text(name, chars, {
          x: opts.x ?? G, y, w, size: opts.size, weight: opts.weight, family: opts.family,
          tracking: opts.tracking, lineHeight: leading, fill: opts.fill ?? L.ink, align: opts.align,
        }),
        parent,
      );
      y += height;
      return id;
    },
    rule(name: string, color: string, width = COL, x = 0) {
      doc.add(rule(name, { x, y, w: width, color }), parent);
      y += 1;
    },
    plate(name: string, src: string, w: number, ph: number, x = 0) {
      const id = doc.add(plate(name, doc, { x, y, w, h: ph, src }), parent);
      y += ph;
      return id;
    },
  };
}

/** Header and footer are the same on every screen. */
function chrome(parent: number, opts: { total: number; active?: string }) {
  const header = doc.add(
    frame("Header", { x: 0, y: 0, w: W, h: 64, fill: L.paper, stroke: L.line, sides: [0, 0, 1, 0] }),
    parent,
  );
  doc.add(text("Wordmark", profile.bio.alias, {
    x: G, y: 22, w: 200, size: 15, weight: "SemiBold", tracking: -0.4, fill: L.ink,
  }), header);

  let x = 620;
  for (const item of ["Work", "Blog", "About", "Credentials", "Contact", "Tools"]) {
    const w = 16 + item.length * 8;
    doc.add(text(item, item, { x, y: 24, w, size: 14, fill: item === opts.active ? L.ink : L.mute }), header);
    x += w + 24;
  }

  const cta = doc.add(
    frame("CTA", { x: W - G - 112, y: 10, w: 112, h: 44, fill: L.sea, layout: "horizontal", main: "center", cross: "center" }),
    header,
  );
  doc.add(text("CTA label", "Hire me", { x: 0, y: 13, w: 112, size: 14, weight: "SemiBold", fill: L.onSea, align: "center" }), cta);

  const footY = opts.total - 360;
  // Children of a frame are positioned inside it, so every y here is relative.
  const foot = doc.add(frame("Footer", { x: 0, y: footY, w: W, h: 360, fill: L.sunk }), parent);
  doc.add(rule("Footer rule", { x: G, y: 56, w: COL, color: L.line }), foot);

  const channels = profile.contact.socials?.map((c) => c.name).join("   ") ?? "email   linkedin   github   gitlab";
  doc.add(text("Channels", channels, { x: G, y: 88, w: COL, size: 16, fill: L.mute }), foot);
  doc.add(text("Legal", `© 2026 ${profile.bio.name}. Map cells binned from Indonesian province boundaries.`, {
    x: G, y: 128, w: COL, size: 13, family: "IBM Plex Mono", fill: L.mute,
  }), foot);
  doc.add(text("Name", profile.bio.name, {
    x: G, y: 176, w: COL, size: 96, weight: "Bold", tracking: -3.4, fill: L.ink,
  }), foot);
}

/* ------------------------------------------------------------------ */
/* Pages                                                              */
/* ------------------------------------------------------------------ */

/** Renders one page, then grows its frame to the composed height. */
function build(builder: (id: number, c: ReturnType<typeof flow>) => void, name: string, ground = L.paper, active?: string) {
  const id = screen(name, ground);
  const c = flow(id, 64);
  builder(id, c);
  const total = Math.ceil(c.y + 96 + 360);
  (doc.nodes[id] as { height: number }).height = total;
  chrome(id, { total, active });
  return total;
}

/**
 * Composition is pure: it only reads `measured` and writes into `doc`. Running
 * it twice is the whole design: pass one registers every string it needs, the
 * measurement pass fills the map, pass two draws with real heights.
 */
function compose() {
  screenX = 0;
  /* 00 Cover */
  build((id, c) => {
    c.set(160);
    c.text("Kicker", "DESIGN SYSTEM / adityavhlvy", { w: 700, size: 11, family: "IBM Plex Mono", tracking: 1.6, fill: L.mute });
    c.gap(16);
    c.text("Claim", "I read the process, then write the system.", {
      w: 900, size: 96, leading: 98, weight: "Bold", tracking: -3.2,
    });
    c.gap(32);
    c.text("Lede", `${profile.tagline} ${profile.tagline_suffix}`, { w: 540, size: 19, leading: 30, fill: L.mute });
    c.gap(56);
    c.rule("Rule", L.line);
    c.gap(24);

    const facts: [string, string][] = [
      ["Tokens", `${Object.keys(L).length} colours, 2 modes`],
      ["Type", "Archivo + IBM Plex Mono"],
      ["Screens", "7"],
      ["Source", "tokens.css"],
    ];
    const y = c.y;
    facts.forEach(([k, v], i) => {
      doc.add(text(`Fact ${k}`, k.toUpperCase(), {
        x: G + i * (COL / 4), y, w: COL / 4 - 24, size: 10, family: "IBM Plex Mono", tracking: 1.2, fill: L.mute,
      }), id);
      doc.add(text(`Fact ${k} value`, v, { x: G + i * (COL / 4), y: y + 20, w: COL / 4 - 24, size: 15, fill: L.ink }), id);
    });
    c.gap(56);

    doc.add(plate("Mark", doc, {
      x: W - G - 360, y: 160, w: 360, h: 220, src: join(REPO, "artifacts", "brand-mark.png"), mode: "fit",
    }), id);
  }, "00 Cover");

  /* 01 Home */
  build((id, c) => {
    const flagship = projects[0];
    c.set(144);
    c.text("Kicker", `${profile.bio.name} / Software Engineer, Pupuk Indonesia`, {
      w: COL, size: 13, family: "IBM Plex Mono", fill: L.mute,
    });
    c.gap(20);
    c.text("Claim", "I read the process, then write the system.", {
      w: 980, size: 92, leading: 96, weight: "Bold", tracking: -3.2,
    });
    c.gap(24);
    c.text("Lede", "I sit with the people doing the work, learn how it really runs, then build the software for it.", {
      w: 560, size: 19, leading: 30, fill: L.mute,
    });
    c.gap(32);
    const primary = doc.add(
      frame("See the work", { x: G, y: c.y, w: 176, h: 48, fill: L.sea, layout: "horizontal", main: "center", cross: "center" }),
      id,
    );
    doc.add(text("See the work label", "See the work", { x: 0, y: 15, w: 176, size: 14, weight: "SemiBold", fill: L.onSea, align: "center" }), primary);
    doc.add(text("Email me", "Email me", { x: G + 200, y: c.y + 15, w: 160, size: 15, weight: "SemiBold", fill: L.sea }), id);
    c.gap(48);

    // The product screen runs the full column under the CTAs. Beside the claim
    // it either overlapped the type or shrank the screenshot to a thumbnail.
    const shotH = Math.round((COL * 905) / 1891);
    c.gap(56);
    c.plate("Pinter screen", asset(flagship.image), COL, shotH);
    c.gap(64);
    c.rule("Rule", L.line);
    c.gap(40);
    c.text("Flagship kicker", "FLAGSHIP / PINTER AI AGENT PLATFORM", {
      w: 700, size: 11, family: "IBM Plex Mono", tracking: 1.4, fill: L.mute,
    });
    c.gap(16);
    c.text("Flagship title", flagship.title, { w: 800, size: 52, leading: 58, weight: "Bold", tracking: -1.8 });
    c.gap(24);

    const storyY = c.y;
    c.text("Flagship body", flagship.description, { w: 520, size: 17, leading: 28, fill: L.mute });

    const beats = flagship.problemChangeResult?.[0];
    if (beats) {
      const rows: [string, string][] = [
        ["The problem", beats.problem],
        ["What changed", beats.change],
        ["What it did", beats.result],
      ];
      let by = storyY;
      const bx = W - G - HALF;
      for (const [label, body] of rows) {
        doc.add(text(label, label.toUpperCase(), {
          x: bx, y: by, w: HALF, size: 10, family: "IBM Plex Mono", tracking: 1.2, fill: L.mute,
        }), id);
        doc.add(text(`${label} body`, body, { x: bx, y: by + 18, w: HALF, size: 15, lineHeight: 24, fill: L.ink }), id);
        by += 18 + h(body, HALF, 15, 24) + 28;
      }
      // Both columns run side by side, so the cursor takes the taller one.
      c.set(Math.max(c.y, by));
    }
    c.gap(72);
    c.rule("Rule 2", L.line);
    c.gap(32);
    c.text("List kicker", "THE REST OF THE WORK", {
      w: 400, size: 11, family: "IBM Plex Mono", tracking: 1.4, fill: L.mute,
    });
    c.gap(12);
    c.text("List title", "Shipped, in development, and the side quests.", {
      w: 820, size: 40, leading: 48, weight: "Bold", tracking: -1.4,
    });
    c.gap(24);

    for (const [i, p] of projects.slice(1, 6).entries()) {
      c.rule(`Row ${i}`, L.line);
      const rowY = c.y + 20;
      doc.add(text(`Row ${i} title`, p.title, { x: G, y: rowY, w: 440, size: 20, weight: "SemiBold", fill: L.ink }), id);
      doc.add(text(`Row ${i} stack`, p.techStack[0], { x: G + 480, y: rowY + 3, w: 220, size: 17, fill: L.mute }), id);
      doc.add(text(`Row ${i} date`, p.date, {
        x: W - G - 80, y: rowY + 4, w: 80, size: 15, family: "IBM Plex Mono", fill: L.mute, align: "right",
      }), id);
      c.gap(28 + Math.max(20, h(p.title, 440, 20, 25)) + 20);
    }
  }, "01 Home");

  /* 02 Work */
  build((id, c) => {
    c.set(144);
    c.text("Kicker", "WORK", { w: 400, size: 11, family: "IBM Plex Mono", tracking: 1.4, fill: L.mute });
    c.gap(12);
    c.text("Title", "Work", { w: 600, size: 112, leading: 116, weight: "Bold", tracking: -4 });
    c.gap(24);
    c.text("Lede", `${projects.length} projects, from enterprise platforms at Pupuk Indonesia to research on satellite imagery and small things built for fun.`, {
      w: 600, size: 19, leading: 30, fill: L.mute,
    });
    c.gap(48);
    c.rule("Filter rule", L.line);
    c.gap(16);

    const filterY = c.y;
    doc.add(frame("Search field", { x: G, y: filterY, w: 240, h: 44, fill: L.paper, stroke: L.mute }), id);
    doc.add(text("Search placeholder", "Title, tool, or topic", { x: G + 14, y: filterY + 13, w: 212, size: 14, fill: L.mute }), id);

    const chip = (label: string, x: number, active: boolean) => {
      const w = 28 + label.length * 8;
      const box = doc.add(frame(`Chip ${label}`, {
        x, y: filterY, w, h: 44, fill: active ? L.ink : L.paper, stroke: active ? L.ink : L.mute,
        layout: "horizontal", main: "center", cross: "center",
      }), id);
      doc.add(text(`Chip ${label} label`, label, {
        x: 0, y: 13, w, size: 14, fill: active ? L.paper : L.ink, align: "center",
      }), box);
      return w;
    };

    let x = G + 264;
    x += chip("Everything", x, true) + 12;
    const frequent = Object.entries(
      projects.flatMap((p) => p.techStack).reduce<Record<string, number>>((acc, t) => {
        acc[t] = (acc[t] ?? 0) + 1;
        return acc;
      }, {}),
    )
      .filter(([, n]) => n > 1)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([t]) => t);
    for (const tool of frequent.slice(0, 5)) x += chip(tool, x, false) + 12;

    c.gap(60);
    c.rule("Filter rule 2", L.line);
    c.gap(32);

    const gridTop = c.y;
    let leftY = gridTop;
    let rightY = gridTop;
    const plateH = Math.round(HALF * 0.55);

    for (const [i, p] of projects.entries()) {
      const right = i % 2 === 1;
      const px = G + (right ? HALF + 40 : 0);
      const py = right ? rightY : leftY;

      doc.add(plate(`${p.title} shot`, doc, { x: px, y: py, w: HALF, h: plateH, src: asset(p.image) }), id);
      doc.add(text(`${p.title} title`, p.title, { x: px, y: py + plateH + 20, w: HALF, size: 22, weight: "SemiBold", fill: L.ink }), id);
      const descH = h(p.description, HALF, 15, 24);
      doc.add(text(`${p.title} desc`, p.description, {
        x: px, y: py + plateH + 20 + h(p.title, HALF, 22, 28) + 8, w: HALF, size: 15, lineHeight: 24, fill: L.mute,
      }), id);
      doc.add(text(`${p.title} meta`, `${p.date}   ${p.techStack.slice(0, 2).join(", ")}`, {
        x: px, y: py + plateH + 36 + h(p.title, HALF, 22, 28) + 8 + descH + 8,
        w: HALF, size: 12, family: "IBM Plex Mono", fill: L.mute,
      }), id);

      const used = plateH + 36 + h(p.title, HALF, 22, 28) + 8 + descH + 8 + 20 + 56;
      if (right) rightY += used;
      else leftY += used;
    }
    c.set(Math.max(leftY, rightY));
  }, "02 Work", L.paper, "Work");

  /* 03 Case study */
  build((id, c) => {
    const p = projects.find((x) => x.slug === "aegis-atlas") ?? projects[1];
    c.set(120);
    c.text("Back", "Back to work", { w: 300, size: 14, fill: L.mute });
    c.gap(20);
    c.text("Kicker", `CASE STUDY / ${p.title}`, { w: 700, size: 11, family: "IBM Plex Mono", tracking: 1.4, fill: L.mute });
    c.gap(12);
    c.text("Title", p.title, { w: 860, size: 76, leading: 82, weight: "Bold", tracking: -2.6 });
    c.gap(20);
    c.text("Lede", p.description, { w: 600, size: 19, leading: 30, fill: L.mute });
    c.gap(40);
    c.plate("Hero shot", asset(p.image), COL, Math.round(COL * 0.5));
    c.gap(64);

    const bodyTop = c.y;
    let railY = bodyTop;
    for (const [i, label] of ["The story", "Scope", "What changed", "Evidence", "Stack"].entries()) {
      doc.add(text(`Rail ${label}`, label, { x: G, y: railY, w: 200, size: 14, fill: i === 0 ? L.ink : L.mute }), id);
      railY += 32;
    }

    const proseX = G + 280;
    const proseW = COL - 280;
    c.set(bodyTop);
    c.gap(0);
    doc.add(text("H2", "The story", { x: proseX, y: bodyTop, w: proseW, size: 34, weight: "Bold", tracking: -1.1, fill: L.ink }), id);
    c.set(bodyTop + 52);

    const beats = p.problemChangeResult?.[0];
    for (const [i, para] of [beats?.problem, beats?.change, beats?.result].filter((x): x is string => Boolean(x)).entries()) {
      doc.add(text(`Para ${i}`, para, { x: proseX, y: c.y, w: 660, size: 17, lineHeight: 29, fill: L.mute }), id);
      c.gap(h(para, 660, 17, 29) + 24);
    }

    c.gap(40);
    doc.add(text("H2 table", "Measured before and after", {
      x: proseX, y: c.y, w: proseW, size: 28, weight: "Bold", tracking: -1, fill: L.ink,
    }), id);
    c.gap(52);

    const rows = (p.beforeAfter ?? []).slice(0, 4);
    doc.add(rule("Table head", { x: proseX, y: c.y, w: proseW, color: L.line }), id);
    c.gap(16);
    ["Measure", "Before", "After"].forEach((label, i) => {
      doc.add(text(`Th ${label}`, label.toUpperCase(), {
        x: proseX + i * (proseW / 3), y: c.y, w: proseW / 3 - 16, size: 10, family: "IBM Plex Mono", tracking: 1.2, fill: L.mute,
      }), id);
    });
    c.gap(28);

    for (const [i, row] of rows.entries()) {
      doc.add(rule(`Tr ${i}`, { x: proseX, y: c.y, w: proseW, color: L.line }), id);
      c.gap(20);
      const cells: [string, string, string][] = [["Measure", row.measure, L.ink], ["Before", row.before, L.mute], ["After", row.after, L.ink]];
      let maxH = 0;
      cells.forEach(([label, value, color], j) => {
        doc.add(text(`${label} ${i}`, value, {
          x: proseX + j * (proseW / 3), y: c.y, w: proseW / 3 - 16, size: 15,
          lineHeight: 22, weight: label === "After" ? "SemiBold" : "Regular", fill: color,
        }), id);
        maxH = Math.max(maxH, h(value, proseW / 3 - 16, 15, 22));
      });
      c.gap(maxH + 20);
    }

    c.gap(64);
    c.rule("Gallery rule", L.line);
    c.gap(24);
    c.text("Gallery title", "Screens", { w: 400, size: 28, leading: 34, weight: "Bold", tracking: -1 });
    c.gap(24);

    const shots = (p.images ?? []).slice(0, 4);
    for (let i = 0; i < shots.length; i += 2) {
      const rowY = c.y;
      const hh = Math.round(HALF * 0.62);
      for (let j = 0; j < 2 && i + j < shots.length; j++) {
        doc.add(plate(`Shot ${i + j}`, doc, { x: G + j * (HALF + 40), y: rowY, w: HALF, h: hh, src: asset(shots[i + j]) }), id);
      }
      c.set(rowY + hh + 24);
    }
  }, "03 Case study", L.paper, "Work");

  /* 04 Blog post */
  build((id, c) => {
    const post = posts[0];
    c.set(120);
    c.text("Back", "All posts", { w: 300, size: 14, fill: L.mute });
    c.gap(20);
    c.text("Meta", `${post.date}   ${post.minutes} min read`, { w: 500, size: 12, family: "IBM Plex Mono", fill: L.mute });
    c.gap(16);
    c.text("Title", post.title, { w: 860, size: 68, leading: 74, weight: "Bold", tracking: -2.4 });
    c.gap(24);
    c.text("Summary", post.summary, { w: 600, size: 19, leading: 30, fill: L.mute });
    c.gap(40);
    if (post.cover) c.plate("Cover", asset(post.cover), COL, Math.round(COL * 0.42));
    c.gap(64);

    const bodyTop = c.y;
    let tocY = bodyTop;
    doc.add(text("TOC heading", "ON THIS PAGE", { x: G, y: tocY, w: 200, size: 10, family: "IBM Plex Mono", tracking: 1.2, fill: L.mute }), id);
    tocY += 28;
    doc.add(rule("TOC mark", { x: G - 16, y: tocY, w: 2, color: L.sea }), id);
    for (const [i, label] of ["The constraint", "Three attempts", "The table", "What it cost"].entries()) {
      doc.add(text(`TOC ${label}`, label, { x: G, y: tocY, w: 200, size: 14, fill: i === 0 ? L.ink : L.mute }), id);
      tocY += 32;
    }

    const proseX = G + 280;
    c.set(bodyTop);
    doc.add(text("H2", "The constraint", { x: proseX, y: bodyTop, w: 660, size: 34, weight: "Bold", tracking: -1.1, fill: L.ink }), id);
    c.set(bodyTop + 52);

    const p1 = "Body copy is 17 px with 1.7 line height, measured at 68 characters. Long form is the one place the site allows a 17 px body.";
    doc.add(text("P1", p1, { x: proseX, y: c.y, w: 660, size: 17, lineHeight: 29, fill: L.mute }), id);
    c.gap(h(p1, 660, 17, 29) + 28);

    const codeY = c.y;
    const code = "SELECT route, p95_ms\nFROM agent_routes\nWHERE model = 'smart'\nORDER BY p95_ms DESC;";
    const box = doc.add(frame("Code block", { x: proseX, y: codeY, w: 660, h: 148, fill: L.sunk, stroke: L.line }), id);
    doc.add(text("Code", code, { x: 24, y: 24, w: 612, size: 13, family: "IBM Plex Mono", lineHeight: 24, fill: L.ink }), box);
    c.gap(148 + 28);

    const p2 = "A routing table is a promise about latency. The first version promised 400 ms and delivered 2.1 s under load, because the fallback path re-ran the whole graph.";
    doc.add(text("P2", p2, { x: proseX, y: c.y, w: 660, size: 17, lineHeight: 29, fill: L.mute }), id);
    c.gap(h(p2, 660, 17, 29) + 28);
  }, "04 Blog post", L.paper, "Blog");

  /* 05 Tools */
  build((id, c) => {
    c.set(144);
    c.text("Kicker", "TOOLS", { w: 400, size: 11, family: "IBM Plex Mono", tracking: 1.4, fill: L.mute });
    c.gap(12);
    c.text("Title", "Tools", { w: 600, size: 112, leading: 116, weight: "Bold", tracking: -4 });
    c.gap(24);
    c.text("Lede", "Small things I build for myself, then leave open for anyone.", { w: 600, size: 19, leading: 30, fill: L.mute });
    c.gap(48);

    const card = (tool: { name: string; summary: string }, x: number, y: number, i: number) => {
      const bodyH = h(tool.summary, HALF - 64, 15, 24);
      const boxH = 32 + 32 + 12 + bodyH + 32 + 24;
      const box = doc.add(frame(`Card ${i}`, { x, y, w: HALF, h: boxH, fill: L.paper, stroke: L.line }), id);
      // Card-local coordinates, as with every other child frame.
      doc.add(text(`Card ${i} title`, tool.name, { x: 32, y: 32, w: HALF - 140, size: 24, weight: "SemiBold", fill: L.ink }), box);
      doc.add(text(`Card ${i} status`, "Live", {
        x: HALF - 96, y: 36, w: 64, size: 12, family: "IBM Plex Mono", fill: L.mute, align: "right",
      }), box);
      doc.add(text(`Card ${i} body`, tool.summary, { x: 32, y: 76, w: HALF - 64, size: 15, lineHeight: 24, fill: L.mute }), box);
      doc.add(text(`Card ${i} open`, "Open", { x: 32, y: boxH - 48, w: 120, size: 12, family: "IBM Plex Mono", fill: L.ink }), box);
      return boxH;
    };

    let rowY = c.y;
    const h0 = card(TOOLS[0], G, rowY, 0);
    const h1 = TOOLS[1] ? card(TOOLS[1], G + HALF + 40, rowY, 1) : 0;
    c.set(rowY + Math.max(h0, h1) + 40);
    if (TOOLS[2]) {
      rowY = c.y;
      c.set(rowY + card(TOOLS[2], G, rowY, 2) + 40);
    }
  }, "05 Tools", L.paper, "Tools");

  /* 06 Hire */
  build((id, c) => {
    c.set(144);
    c.text("Kicker", "HIRE", { w: 400, size: 11, family: "IBM Plex Mono", tracking: 1.4, fill: L.mute });
    c.gap(12);
    c.text("Title", "Work with me", { w: 900, size: 104, leading: 108, weight: "Bold", tracking: -3.6 });
    c.gap(24);
    c.text("Lede", "I take on freelance work alongside my role at Pupuk Indonesia: AI agents, maps, and full-stack apps.", {
      w: 600, size: 19, leading: 30, fill: L.mute,
    });
    c.gap(32);

    const badge = doc.add(frame("Availability", { x: G, y: c.y, w: 336, h: 40, fill: L.paper, stroke: L.line }), id);
    doc.add(text("Availability label", "OPEN FOR A FEW SIDE PROJECTS", {
      x: 16, y: 13, w: 304, size: 11, family: "IBM Plex Mono", tracking: 0.8, fill: L.ink,
    }), badge);
    c.gap(64);

    const cardW = (COL - 80) / 3;
    const services = ["AI Integration & Automation", "Maps & Geospatial Apps", "Software Development"];
    let height = 0;
    services.forEach((name, i) => {
      const x = G + i * (cardW + 40);
      const pitch = "Discovery, build, and handover, priced by scope.";
      const bh = 32 + h(name, cardW - 64, 22, 28) + 24 + 1 + 24 + h(pitch, cardW - 64, 15, 24) + 32;
      height = Math.max(height, bh);
      const box = doc.add(frame(`Service ${i}`, { x, y: c.y, w: cardW, h: bh, fill: L.paper, stroke: L.line }), id);
      // Children of a frame are positioned inside it: x/y are card-local.
      const ruleY = 32 + h(name, cardW - 64, 22, 28) + 24;
      doc.add(text(`Service ${i} title`, name, { x: 32, y: 32, w: cardW - 64, size: 22, weight: "SemiBold", fill: L.ink }), box);
      doc.add(rule(`Service ${i} rule`, { x: 32, y: ruleY, w: cardW - 64, color: L.line }), box);
      doc.add(text(`Service ${i} body`, pitch, { x: 32, y: ruleY + 24, w: cardW - 64, size: 15, lineHeight: 24, fill: L.mute }), box);
    });
    c.gap(height + 64);

    const panelY = c.y;
    const fields = ["What do you need?", "Your name", "Budget", "The project"];
    const panel = doc.add(frame("Brief panel", { x: 0, y: panelY, w: W, h: 100, fill: L.sunk }), id);
    doc.add(text("Brief title", "Send a brief", { x: G, y: 64, w: 400, size: 34, weight: "Bold", tracking: -1.2, fill: L.ink }), panel);
    doc.add(text("Brief body", "A few quick picks and one paragraph. Nothing is stored here; the brief goes from your own mail app.", {
      x: G, y: 116, w: 340, size: 15, lineHeight: 24, fill: L.mute,
    }), panel);

    let localY = 64;
    fields.forEach((label, i) => {
      doc.add(text(`Field ${i} label`, label, { x: G + 480, y: localY, w: 440, size: 11, family: "IBM Plex Mono", fill: L.mute }), panel);
      doc.add(frame(`Field ${i} input`, {
        x: G + 480, y: localY + 20, w: 520, h: i === 3 ? 96 : 44, fill: L.paper, stroke: L.mute,
      }), panel);
      localY += 20 + (i === 3 ? 96 : 44) + 32;
    });

    const panelH = localY + 32;
    (doc.nodes[panel] as { height: number }).height = panelH;
    c.set(panelY + panelH);
  }, "06 Hire", L.paper, "Contact");


}

compose();
measureAll();
doc = makeDoc();
screens = [];
compose();

writeDoc(doc, {
  name: "kura-ninja-client",
  path: OUT,
  pages: doc.pageIds,
  variables: JSON.parse(readFileSync(join(ROOT, "figcraft.variables.json"), "utf8")),
});

console.log(`measured ${measured.size} strings`);
console.log(`composed ${Object.keys(doc.nodes).length} nodes, ${Object.keys(doc.images).length} images`);
console.log(`wrote ${OUT}`);
