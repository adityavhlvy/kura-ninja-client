import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { PiArrowUpRightBold } from "react-icons/pi";
import { otherProjects, statusLabel } from "@/data/portfolio";
import { buttonClass } from "@/components/button";
import { Roll } from "@/components/Roll";
import { ease } from "@adityavhlvy/design-system";
import { wrap } from "@/lib/wrap";

// The rest of the work as a line-up on fixed column starts. Titles take the ink,
// the stack, status, and year share the size but take the quiet ink, so each
// row reads title first. The type is smaller than a full-width line-up would
// use, because the preview holds a column of its own.
const ROW = "text-[clamp(1.15rem,1.8vw,1.75rem)] leading-[1.6]";
const DOT: Record<string, string> = {
  active: "bg-sea",
  "in-progress": "bg-mute",
  completed: "bg-ink",
  archived: "bg-line",
};

// The preview has its own column, so it never covers a row. On a phone there is
// no column and no hover, so it simply is not rendered.
// Split only at xl. At lg the table would lose so much width that the stack and
// status columns collide, and the rows are the point.
const GRID = "gap-10 xl:grid-cols-[minmax(0,1fr)_26rem] xl:items-start";

/** Every project has a screenshot, but the type says optional. Skip the ones without. */
const previewOf = (p: { image?: string; title: string }) =>
  p.image ? { src: p.image, title: p.title } : null;

export function WorkIndex() {
  const [preview, setPreview] = useState<{ src: string; title: string } | null>(null);

  return (
    <section id="work-index" className={`${wrap} flex min-h-[calc(100svh-4rem)] snap-start scroll-mt-16 flex-col justify-center py-6`}>
      <p className="label">02 / Before, and on the side</p>
      <h2 className="display mt-4 max-w-[18ch] text-[clamp(2rem,3.6vw,3.25rem)]">The rest of the work.</h2>
      <p className="mt-4 max-w-[52ch] text-mute">
        Shipped, in development, and the side quests that taught me the stack. Every row opens a case study.
      </p>

      <div className={`mt-8 grid ${GRID}`}>
        <div>
          <div className="hidden border-b border-line pb-3 font-mono text-[10px] tracking-[0.12em] text-mute md:grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.5fr)_4.5rem]">
            <span>PROJECT</span>
            <span>STACK</span>
            <span>STATUS</span>
            <span className="text-right">YEAR</span>
          </div>

          <ul onPointerLeave={() => setPreview(null)}>
            {otherProjects.map((p, i) => (
              <motion.li
                key={p.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: Math.min(i, 5) * 0.07 }}
              >
                <Link
                  to={`/projects/${p.slug}`}
                  onPointerEnter={() => setPreview(previewOf(p))}
                  onFocus={() => setPreview(previewOf(p))}
                  className={`group relative block border-t border-line py-2 md:grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.5fr)_4.5rem] md:items-baseline ${ROW}`}
                >
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-px origin-left bg-sea"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: 0.05 + i * 0.05, ease }}
                  />
                  <span className="block transition-[color,transform] duration-300 group-hover:translate-x-2 group-hover:text-sea">
                    {p.title}
                  </span>
                  <span className="flex items-center justify-between gap-4 text-lg text-mute md:contents md:text-[length:inherit]">
                    <span>{p.techStack[0]}</span>
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <span className={`size-1.5 shrink-0 rounded-full ${DOT[p.status] ?? "bg-line"}`} />
                      {statusLabel[p.status]}
                    </span>
                    <span className="text-right whitespace-nowrap tabular-nums">{p.date}</span>
                  </span>
                </Link>
              </motion.li>
            ))}
          </ul>

          <Link to="/projects" className={`${buttonClass("outline")} mt-6 inline-flex`}>
            <Roll>All work, with search and filters</Roll>
            <PiArrowUpRightBold aria-hidden="true" />
          </Link>
        </div>

        {/* One panel, sticky beside the list. It swaps without moving anything,
            and it is reachable by keyboard because focus sets it too. */}
        <div aria-hidden="true" className="hidden xl:block">
          <div className="sticky top-24 aspect-[16/10] w-full overflow-hidden border border-line bg-sunk">
            <AnimatePresence initial={false} mode="wait">
              {preview ? (
                <motion.img
                  key={preview.src}
                  src={preview.src}
                  alt=""
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="size-full object-cover object-top"
                />
              ) : (
                <motion.p
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="grid size-full place-items-center px-6 text-center font-mono text-xs text-mute"
                >
                  Point at a row to see the screen
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <p className="mt-2 h-4 font-mono text-[11px] text-mute">{preview?.title ?? ""}</p>
        </div>
      </div>
    </section>
  );
}
