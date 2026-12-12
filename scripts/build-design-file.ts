// Builds the design file end to end:
//   1. compose the document from real content and real screenshots
//   2. refine text heights with FigCraft, so every line box is the real one
//
//   bun run design
//
// Step 2 exists because FigCraft only lays out text when a document is opened.
// The composed heights are estimates; one `run` pass with textAutoResize:height
// replaces them with the measured ones. Frames keep their fixed sizes, so the
// composition written in build-design.ts is preserved exactly.
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const REPO = join(ROOT, "..");
const ARTIFACTS = join(REPO, "artifacts");
const FIG = join(ARTIFACTS, "kura-ninja-client.generated.figcraft");
const CLI = "/usr/bin/figcraft-cli";

const sh = (args: string[]) =>
  execFileSync(CLI, args, { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", maxBuffer: 64 << 20 });

const roots = ["--automation-read-root", REPO, "--automation-write-root", REPO];

/* 1. compose */
execFileSync("bun", ["run", join(import.meta.dir, "build-design.ts")], { cwd: ROOT, stdio: "inherit" });

/* 2. measure text */
const doc = JSON.parse(
  execFileSync("unzip", ["-p", FIG, "document.json"], { encoding: "utf8", maxBuffer: 64 << 20 }),
) as { nodes: Record<string, { id: number; type: string }> };

const textIds = Object.values(doc.nodes)
  .filter((n) => n.type === "text")
  .map((n) => n.id);

const script = join(ARTIFACTS, "kura-ninja-client.repair.json");
writeFileSync(script, JSON.stringify([{ command: "node.set", params: { ids: textIds, textAutoResize: "height" } }]));
try {
  sh(["run", script, "--in", FIG, "--out", FIG, "--in-place", ...roots]);
  console.log(`measured ${textIds.length} text layers`);
} finally {
  rmSync(script, { force: true });
}

// `run --in-place` re-saves the file and carries forward whatever thumbnail was
// already inside. A thumbnail rendered from an older drawing is worse than none,
// so it is stripped: Finder then shows a neutral file icon.
execFileSync("zip", ["-q", "-d", FIG, "thumbnail.png"], { stdio: "ignore" });


console.log(`wrote ${FIG}`);
