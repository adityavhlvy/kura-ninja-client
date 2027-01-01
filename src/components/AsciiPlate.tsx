import { useEffect, useRef } from "react";
import clsx from "clsx";

// Public domain paintings (Wikimedia Commons), stored small and grayscale, then
// typeset into characters in the browser.
export type PlateName = "venus" | "babel" | "erasmus" | "mona" | "athens" | "jerome" | "adam" | "melencolia" | "vitruvian";

const RAMP = " .·:-=+*#%@";
const CW = 6;
const CH = 9;
/** Line work on paper: the ink is the dark part, so tones are flipped. */
const LINE_WORK = new Set<PlateName>(["vitruvian"]);
const DECODE_MS = 1600;

type Cell = { x: number; y: number; ch: string; color: string };

export function AsciiPlate({ name, className, focus = 0.5 }: { name: PlateName; className?: string; focus?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const img = new Image();
    img.src = `/art/${name}.webp`;
    const layer = document.createElement("canvas");
    const t = layer.getContext("2d")!;
    let cells: Cell[] = [];
    let cover = { x: 0, y: 0, w: 0, h: 0 };
    let drawn = 0;
    let born = 0;
    let last = 0;
    let raf = 0;
    let d = 1;
    let visible = true;
    let ready = false;
    let disposed = false;

    const stamp = (target: CanvasRenderingContext2D, cell: Cell, ch = cell.ch) => {
      target.fillStyle = cell.color;
      target.fillText(ch, cell.x, cell.y);
    };

    const printUpTo = (count: number) => {
      for (; drawn < count; drawn++) stamp(t, cells[drawn]);
    };

    const typeset = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!ready || !w || !h) return;
      d = Math.min(devicePixelRatio, 2);
      canvas.width = layer.width = w * d;
      canvas.height = layer.height = h * d;
      const cols = Math.ceil(w / CW);
      const rows = Math.ceil(h / CH);
      const probe = document.createElement("canvas");
      probe.width = cols;
      probe.height = rows;
      const p = probe.getContext("2d", { willReadFrequently: true })!;
      const scale = Math.max(w / img.width, h / img.height);
      cover = { x: (w - img.width * scale) / 2, y: (h - img.height * scale) * focus, w: img.width * scale, h: img.height * scale };
      p.drawImage(img, cover.x / CW, cover.y / CH, cover.w / CW, cover.h / CH);
      const data = p.getImageData(0, 0, cols, rows).data;
      const light = document.documentElement.dataset.theme === "light";
      const flip = light !== LINE_WORK.has(name);
      cells = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const lum = (0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]) / 255;
          const n = Math.pow(flip ? 1 - lum : lum, 0.9);
          const ch = RAMP[Math.round(n * (RAMP.length - 1))];
          if (ch === " ") continue;
          // Two inks from the aurora, so the plates and the sky belong together.
          const [from, to] = light ? [[90, 63, 176], [22, 26, 72]] : [[92, 104, 235], [244, 241, 255]];
          const color = `rgb(${from.map((c, j) => Math.round(c + (to[j] - c) * n)).join(" ")})`;
          cells.push({ x: x * CW, y: y * CH, ch, color });
        }
      }
      // Shuffled once, so the picture resolves out of noise.
      for (let i = cells.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [cells[i], cells[j]] = [cells[j], cells[i]];
      }
      t.setTransform(d, 0, 0, d, 0, 0);
      t.font = g.font = `600 10px "IBM Plex Mono", monospace`;
      t.textBaseline = g.textBaseline = "top";
      t.globalAlpha = light ? 0.2 : 0.34;
      t.filter = "grayscale(1)";
      t.drawImage(img, cover.x, cover.y, cover.w, cover.h);
      t.filter = "none";
      t.globalAlpha = 1;
      drawn = 0;
      if (still || (born && performance.now() - born > DECODE_MS)) printUpTo(cells.length);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(layer, 0, 0);
    };

    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || !ready || !cells.length || ms - last < 40) return;
      last = ms;
      born ||= ms;
      const progress = Math.min(1, (ms - born) / DECODE_MS);
      printUpTo(Math.floor(cells.length * progress * progress));
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.drawImage(layer, 0, 0);
      g.setTransform(d, 0, 0, d, 0, 0);
      g.font = `600 10px "IBM Plex Mono", monospace`;
      g.textBaseline = "top";
      // A few characters keep rewriting themselves.
      const live = progress < 1 ? 260 : 45;
      for (let i = 0; i < live; i++) {
        const cell = cells[(Math.random() * cells.length) | 0];
        stamp(g, cell, RAMP[1 + ((Math.random() * (RAMP.length - 1)) | 0)]);
      }
    };

    void Promise.all([img.decode(), document.fonts.ready]).then(() => {
      if (disposed) return;
      ready = true;
      typeset();
    });
    const resized = new ResizeObserver(typeset);
    resized.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.15 });
    seen.observe(canvas);
    const themed = new MutationObserver(typeset);
    themed.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    if (!still) {
      raf = requestAnimationFrame(frame);
    }
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resized.disconnect();
      seen.disconnect();
      themed.disconnect();
    };
  }, [name, focus]);

  return <canvas ref={ref} aria-hidden="true" className={clsx("ascii-plate", className)} />;
}
