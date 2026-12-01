import { useRef } from "react";
import { AutoVideo } from "@/components/AutoVideo";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { flagships, shortTitle, type Project } from "@/data/portfolio";
import { Roll } from "@/components/Roll";
import { wrap } from "@/lib/wrap";

// The screen that shows the work itself: the agent graph, the demand map, the
// route on the map. Text never sits on top of it, because the interfaces are
// full of their own text and the two fought each other.
const PLATE: Record<string, string> = {
  pinter: "/assets/pinter/galleries/pinter-agent-builder-canvas.webp",
  "aegis-atlas": "/assets/aegis-atlas/galleries/aegis-atlas-fertilizer-demand-map.webp",
  nexus: "/assets/nexus/galleries/nexus-vista-home.webp",
};

/** Three beats, so each panel reads as an argument instead of a spec sheet. */
const BEATS = ["The problem", "What changed", "What it measured"] as const;

/**
 * One plate per platform. The media is pinned inside a taller wrapper, so the
 * screenshot holds still while its own story scrolls past it, and the wipe and
 * the slow push both finish right as the next panel arrives.
 */
function Panel({ project, index, total }: { project: Project; index: number; total: number }) {
  const ref = useRef<HTMLElement>(null);
  // Offsets are measured against the panel, which is taller than the viewport,
  // so 0 is "top edge at the bottom of the screen" and 1 is the reverse.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.06, 1]);
  const clip = useTransform(scrollYProgress, [0, 0.34], ["inset(100% 0 0 0)", "inset(0% 0 0 0)"]);
  const reduce = useReducedMotion();
  const title = shortTitle(project);

  const beats = (project.problemChangeResult ?? [])[0];
  const facts = (project.beforeAfter ?? []).filter((f) => f.after !== "Not measured").slice(0, 3);
  const measure = (project.beforeAfter ?? []).find((f) => f.after !== "Not measured");

  return (
    <article
      ref={ref}
      id={index === 0 ? "work" : undefined}
      data-theme="dark"
      // Taller than the screen on a wide layout only: the pinned media needs a
      // runway, and the story is what scrolls past it. On a phone nothing is
      // pinned, so an over-tall panel would just be empty space.
      className="grain relative flex snap-start scroll-mt-16 flex-col justify-center bg-paper py-16 text-ink lg:min-h-[140svh]"
    >
      <div className={wrap}>
        <p className="label mb-3 flex items-center gap-3">
          <span className="tabular-nums text-sea">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <span aria-hidden="true" className="h-px w-6 bg-line" />
          <span>{index === 0 ? "Three platforms at Pupuk Indonesia" : "Platform"}</span>
        </p>
        <header className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-b border-line pb-4">
          <h2 className="display text-[clamp(2.25rem,4.2vw,3.75rem)]">{title}</h2>
          <span className="tabular-nums text-mute">{project.date}</span>
        </header>

        {/* The story column is taller than the media, and that difference is the
            whole travel of the pin: the screenshot holds while the last third
            of the argument scrolls past it. */}
        <div className="mt-10 grid gap-10 lg:min-h-[104svh] lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-4">
            <p className="text-lg leading-relaxed">{project.description}</p>

            {beats && (
              <dl className="mt-8 space-y-6">
                {BEATS.map((label, i) => {
                  const body = [beats.problem, beats.change, beats.result][i];
                  return (
                    <div key={label} className="border-l border-line pl-4">
                      <dt className="font-mono text-[10px] tracking-[0.12em] text-mute uppercase">{label}</dt>
                      <dd className="mt-1.5 leading-relaxed">{body}</dd>
                    </div>
                  );
                })}
              </dl>
            )}

            {!beats && facts.length > 0 && (
              <dl className="mt-8 space-y-5">
                {facts.map((f) => (
                  <div key={f.measure}>
                    <dt className="text-mute">{f.measure}</dt>
                    <dd className="mt-0.5 font-medium">{f.after}</dd>
                  </div>
                ))}
              </dl>
            )}

            {beats && measure && (
              <p className="mt-6 flex items-baseline gap-2 border-t border-line pt-4">
                <span className="display text-2xl tabular-nums">{measure.after}</span>
                <span className="text-sm text-mute">{measure.measure}</span>
              </p>
            )}

            <Link to={`/projects/${project.slug}`} className="group mt-8 inline-flex text-lg font-medium text-sea">
              <Roll>Read the case study</Roll>
            </Link>
          </div>

          <div className="lg:col-span-8">
            <div className="lg:sticky lg:top-24">
              <div className="overflow-hidden border border-line">
                <motion.div style={{ clipPath: reduce ? "none" : clip }} className="overflow-hidden">
                  {project.video ? (
                    <motion.div style={{ scale }}>
                      <AutoVideo
                        src={project.video}
                        poster={PLATE[project.slug] ?? project.image}
                        aria-label={`${title}, product video`}
                        className="aspect-[16/10] max-h-[46svh] w-full object-cover object-left-top"
                      />
                    </motion.div>
                  ) : (
                    <motion.img
                      src={PLATE[project.slug] ?? project.image}
                      alt={`${title}, a working screen`}
                      loading="lazy"
                      decoding="async"
                      style={{ scale }}
                      className="aspect-[16/10] max-h-[46svh] w-full object-cover object-left-top"
                    />
                  )}
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Flagships() {
  return (
    <section aria-label="Three platforms at Pupuk Indonesia">
      {flagships.map((p, i) => (
        <Panel key={p.slug} project={p} index={i} total={flagships.length} />
      ))}
    </section>
  );
}
