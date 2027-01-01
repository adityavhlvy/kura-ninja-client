import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PiArrowUpRight, PiCaretDown, PiMagnifyingGlass, PiSlidersHorizontal } from "react-icons/pi";
import clsx from "clsx";
import { flagships, projects, shortTitle, statusLabel, type Project } from "@/data/portfolio";
import { chipClass } from "@/components/button";
import { PageIntro } from "@/components/PageIntro";
import { CardMedia } from "@/components/Card";
import { AutoVideo } from "@/components/AutoVideo";
import { ease } from "@/components/Reveal";
import { useTitle } from "@/lib/useTitle";
import { wrap } from "@/lib/wrap";

// Filter chips: tools used by more than one project, most common first.
const TOOLS = Object.entries(
  projects
    .flatMap((p) => p.techStack)
    .reduce<Record<string, number>>((acc, t) => {
      acc[t] = (acc[t] ?? 0) + 1;
      return acc;
    }, {}),
)
  .filter(([, n]) => n > 1)
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .map(([t]) => t);

const media =
  "size-full object-cover object-top motion-safe:transition-transform duration-700 ease-out-quint motion-safe:group-hover:scale-[1.025]";

function ProjectCard({ project, wide, play }: { project: Project; wide: boolean; play: boolean }) {
  const number = String(projects.indexOf(project) + 1).padStart(2, "0");
  return (
    <Link to={`/projects/${project.slug}`} className="group block outline-offset-8 [overflow-wrap:anywhere]">
      <CardMedia
        ratio={wide ? "aspect-[16/10] md:aspect-[2/1]" : "aspect-[16/10]"}
        className="rounded-3xl border transition-colors group-hover:border-sea"
      >
        {!project.image ? (
          <span className="grid size-full place-items-center bg-sunk text-2xl font-semibold text-mute">{shortTitle(project)}</span>
        ) : project.video && play ? (
          <AutoVideo src={project.video} poster={project.image} aria-hidden="true" className={media} />
        ) : (
          <img src={project.image} alt="" loading={wide ? "eager" : "lazy"} decoding="async" className={media} />
        )}
      </CardMedia>
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-mute">
        <span className="text-sea">{number}</span>
        <span className="h-px w-8 bg-line" />
        <span>{project.date}</span>
        <span className="ml-auto">
          {statusLabel[project.status]} / {project.visibility === "private" ? "Internal" : "Public"}
        </span>
      </div>
      <div className={clsx("mt-3 grid items-start gap-x-10 gap-y-3", wide && "lg:grid-cols-[2fr_3fr]")}>
        <h2
          className={clsx(
            "flex items-start justify-between gap-4 font-semibold tracking-[-0.045em] transition-colors group-hover:text-sea",
            wide ? "text-4xl md:text-6xl" : "text-3xl lg:text-4xl",
          )}
        >
          {shortTitle(project)}
          <PiArrowUpRight
            aria-hidden="true"
            className="mt-1 shrink-0 text-[0.8em] text-sea motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
          />
        </h2>
        <p className={clsx("max-w-[62ch] leading-relaxed text-mute", wide && "md:text-lg")}>{project.description}</p>
      </div>
    </Link>
  );
}

export default function Work() {
  useTitle("Work");
  const [tool, setTool] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const [expanded, setExpanded] = useState(false);
  const [play, setPlay] = useState(true);
  const reduced = useReducedMotion();
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter(
      (p) =>
        (!tool || p.techStack.includes(tool)) &&
        (!q || `${p.title} ${p.description} ${p.techStack.join(" ")}`.toLowerCase().includes(q)),
    );
  }, [tool, query]);

  const hasLead = flagships.includes(shown[0]);
  const hasOrphan = (shown.length - Number(hasLead)) % 2 === 1;

  return (
    <>
      <PageIntro
        kicker="Work"
        title="Work"
        lede={`${projects.length} projects, from enterprise platforms at Pupuk Indonesia to research on satellite imagery and small things built for fun.`}
      />

      <div className={wrap}>
        <div className="grid items-center gap-3 py-3 sm:grid-cols-[1fr_auto_auto]">
          <label className="glass field flex min-w-0 items-center gap-3 text-mute focus-within:text-sea">
            <PiMagnifyingGlass aria-hidden="true" className="size-5 shrink-0" />
            <span className="sr-only">Search projects by title, tool, or topic</span>
            <input
              id="work-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, tool, or topic"
              className="h-12 w-full min-w-0 bg-transparent text-ink placeholder:text-mute focus-visible:outline-sea"
            />
          </label>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls="work-tools"
            onClick={() => setExpanded(!expanded)}
            className="glass flex min-h-12 items-center gap-2 px-5 text-sm hover:text-sea max-sm:row-start-2 max-sm:justify-self-start"
          >
            <PiSlidersHorizontal aria-hidden="true" className="size-5 text-sea" />
            {tool ?? "Filter by tool"}
            <PiCaretDown aria-hidden="true" className={clsx(expanded && "rotate-180")} />
          </button>
          <p
            role="status"
            className="font-mono text-xs text-mute max-sm:row-start-3 sm:border-l sm:border-line sm:pl-8"
          >
            {shown.length} of {projects.length} projects
          </p>
          <div
            id="work-tools"
            role="group"
            aria-label="Filter by tool"
            className={clsx(
              "col-span-full flex-wrap gap-2 border-t border-line pt-4 pb-2 mt-3",
              expanded ? "flex" : "hidden",
            )}
          >
            {[null, ...TOOLS].map((t) => (
              <button
                key={t ?? "all"}
                type="button"
                aria-pressed={tool === t}
                onClick={() => setTool(tool === t ? null : t)}
                className={chipClass(tool === t)}
              >
                {t ?? "Everything"}
              </button>
            ))}
          </div>
        </div>

        {shown.some((p) => p.video) && (
          <div className="flex justify-end motion-reduce:hidden">
            <button type="button" className="min-h-11 text-xs text-mute hover:text-sea" onClick={() => setPlay(!play)}>
              {play ? "Pause previews" : "Play previews"}
            </button>
          </div>
        )}
        <motion.ul layout={!reduced} className="relative grid gap-x-8 gap-y-14 pt-5 pb-16 md:grid-cols-2 md:gap-y-20">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p, i) => {
              const wide = (hasLead && i === 0) || (hasOrphan && i === shown.length - 1);
              return (
                <motion.li
                  key={p.slug}
                  layout={!reduced}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.35, ease }}
                  className={clsx("min-w-0", wide && "md:col-span-2")}
                >
                  <ProjectCard project={p} wide={wide} play={play} />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>

        {shown.length === 0 && (
          <div className="px-6 pb-16 text-center [overflow-wrap:anywhere]">
            <p className="text-lg">No project matches {query ? `"${query}"` : "that filter"}.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setTool(null);
              }}
              className="link mt-3 text-sm text-sea"
            >
              Clear search and filters
            </button>
          </div>
        )}
      </div>
    </>
  );
}
