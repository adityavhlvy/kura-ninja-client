import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import clsx from "clsx";
import { PiArrowLeftBold, PiArrowUpRightBold, PiMagnifyingGlassPlus } from "react-icons/pi";
import { getProject, projects, shortTitle, statusLabel, type Project } from "@/data/portfolio";
import { Reveal, RiseWords, ease } from "@/components/Reveal";
import { Lightbox } from "@/components/Lightbox";
import { AutoVideo } from "@/components/AutoVideo";
import { Roll } from "@/components/Roll";
import { ProjectLogo } from "@/components/ProjectLogo";
import { useTitle } from "@/lib/useTitle";
import NotFound from "./NotFound";
import { wrap } from "@/lib/wrap";

type SectionDef = { id: string; label: string; body: ReactNode };

/** Groups the single-paragraph case study into readable paragraphs of ~3 sentences. */
function paragraphs(text: string) {
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [text];
  const out: string[] = [];
  for (let i = 0; i < sentences.length; i += 3)
    out.push(
      sentences
        .slice(i, i + 3)
        .join("")
        .trim(),
    );
  return out;
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-4">
      {items.map((t) => (
        <li key={t} className="flex gap-4 border-b border-line pb-4 leading-relaxed">
          <span aria-hidden="true" className="mt-3 h-px w-4 shrink-0 bg-sea" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

function Measurements({ rows }: { rows: NonNullable<Project["beforeAfter"]> }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Before and after measurements">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-mute">
            <th scope="col" className="label py-3 pr-6 font-normal">
              Measure
            </th>
            <th scope="col" className="label py-3 pr-6 font-normal">
              Before
            </th>
            <th scope="col" className="label py-3 font-normal">
              After
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.measure} className="border-b border-line align-top">
              <th scope="row" className="py-4 pr-6 font-medium">
                {row.measure}
              </th>
              <td className="py-4 pr-6 text-mute">{row.before}</td>
              <td className="py-4 font-medium text-sea">
                {row.after}
                {row.evidence && (
                  <span className="mt-1 block font-mono text-[11px] break-all text-mute">{row.evidence}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function buildSections(p: Project): SectionDef[] {
  const s: SectionDef[] = [];
  if (p.caseStudy)
    s.push({
      id: "story",
      label: "The story",
      body: (
        <div className="prose-body max-w-[66ch] space-y-6 text-lg leading-relaxed">
          {paragraphs(p.caseStudy).map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      ),
    });
  if (p.fiveWOneH)
    s.push({
      id: "scope",
      label: "Scope",
      body: (
        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {Object.entries(p.fiveWOneH).map(([k, v]) => (
            <div key={k} className="border-t border-line pt-3">
              <dt className="font-mono text-xs uppercase tracking-widest text-sea">{k}</dt>
              <dd className="mt-2 text-base leading-relaxed">{v}</dd>
            </div>
          ))}
        </dl>
      ),
    });
  if (p.problemChangeResult?.length)
    s.push({
      id: "problems",
      label: "Problems solved",
      body: (
        <ol className="space-y-10">
          {p.problemChangeResult.map((pcr) => (
            <li key={pcr.problem} className="grid gap-5 border-t border-line pt-5 md:grid-cols-3 md:gap-8">
              {(
                [
                  ["Problem", pcr.problem],
                  ["Change", pcr.change],
                  ["Result", pcr.result],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <p className={clsx("label", k === "Result" && "text-sea")}>{k}</p>
                  <p className="mt-2 text-base leading-relaxed">{v}</p>
                </div>
              ))}
            </li>
          ))}
        </ol>
      ),
    });
  if (p.beforeAfter?.length)
    s.push({
      id: "before-after",
      label: "Before and after",
      body: <Measurements rows={p.beforeAfter} />,
    });
  const built = p.contributions?.length ? p.contributions : p.details;
  if (built?.length)
    s.push({
      id: "built",
      label: p.contributions?.length ? "My part" : "What I built",
      body: <Bullets items={built} />,
    });
  if (p.contributions?.length && p.details?.length)
    s.push({ id: "platform", label: "Platform scope", body: <Bullets items={p.details} /> });
  if (p.keyDecisions?.length)
    s.push({
      id: "decisions",
      label: "Decisions",
      body: (
        <ol className="space-y-8">
          {p.keyDecisions.map((d, i) => (
            <li key={d.decision} className="grid grid-cols-[2.5rem_1fr] gap-2">
              <span className="font-mono text-sm text-sea">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-xl font-medium tracking-tight">{d.decision}</h3>
                <p className="mt-2 leading-relaxed text-mute">{d.explanation}</p>
              </div>
            </li>
          ))}
        </ol>
      ),
    });
  if (p.technicalChallenges?.length)
    s.push({ id: "hard-parts", label: "Hard parts", body: <Bullets items={p.technicalChallenges} /> });
  if (p.audit2026)
    s.push({
      id: "audit",
      label: "Security and performance audit",
      body: (
        <div className="space-y-8">
          <p className="text-sm text-mute">
            {p.audit2026.window}. {p.audit2026.findings} findings, {p.audit2026.fixed} fixed,{" "}
            {p.audit2026.deferredWithReason} left open with a written reason.
          </p>
          <Measurements rows={p.audit2026.measured} />
          <div>
            <p className="label">Claims I withdrew</p>
            <ul className="mt-3 space-y-2 text-sm text-mute">
              {p.audit2026.corrections.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label">Not measured</p>
            <ul className="mt-3 space-y-2 text-sm text-mute">
              {p.audit2026.notMeasured.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label">Still open</p>
            <ul className="mt-3 space-y-2 text-sm text-mute">
              {p.audit2026.knownOpen.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      ),
    });
  if (p.notMeasured?.length || p.readiness)
    s.push({
      id: "honesty",
      label: "Not measured yet",
      body: (
        <div className="space-y-8">
          {p.notMeasured?.length ? (
            <ul className="space-y-2 text-sm text-mute">
              {p.notMeasured.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          ) : null}
          {p.readiness && (
            <div>
              <p className="text-sm text-mute">My own readiness estimate, self-assessed and not audited:</p>
              <dl className="mt-4 flex flex-wrap gap-10">
                {Object.entries(p.readiness).map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-mono text-xs uppercase tracking-widest text-sea">{k}</dt>
                    <dd className="display mt-1 text-4xl">
                      {v}
                      <span className="text-lg text-mute">/100</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      ),
    });
  if (p.evidenceCommits?.length)
    s.push({
      id: "commits",
      label: "Commits",
      body: (
        <>
          <p className="mb-4 text-sm text-mute">
            Commit hashes the claims on this page trace back to. The repositories are internal.
          </p>
          <ul className="flex flex-wrap gap-2">
            {p.evidenceCommits.map((c) => (
              <li key={c} className="border border-line px-2 py-1 font-mono text-xs">
                {c}
              </li>
            ))}
          </ul>
        </>
      ),
    });
  return s;
}

// Placed above the gallery so a project with a video leads with it.
function ProductVideo({ project }: { project: Project }) {
  if (!project.video) return null;
  return (
    <section aria-label="Product video" className={`${wrap} pb-10 md:pb-16`}>
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease }}
      >
        <div data-theme="dark" className="aspect-video overflow-hidden rounded-lg border border-line bg-paper">
          <AutoVideo
            src={project.video}
            controls
            poster={project.image}
            aria-label={`${shortTitle(project)} overview`}
            className="size-full object-contain"
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="eyebrow">Product video</span>
          <span className="editorial text-lg text-mute">{shortTitle(project)} overview</span>
        </div>
      </motion.div>
    </section>
  );
}

function Gallery({ project }: { project: Project }) {
  const images = project.images?.length ? project.images : project.image ? [project.image] : [];
  const [open, setOpen] = useState<number | null>(null);
  if (!images.length) return null;
  const [first, ...rest] = images;

  const shot = (src: string, i: number, className: string) => (
    <motion.button
      key={src}
      type="button"
      onClick={() => setOpen(i)}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease, delay: Math.min(i, 3) * 0.08 }}
      className={clsx(
        "group relative block w-full overflow-hidden rounded-lg border border-line bg-sunk outline-offset-4 hover:border-sea",
        className,
      )}
      aria-label={`Open screenshot ${i + 1} of ${images.length}`}
    >
      <img
        src={src}
        alt=""
        loading={i ? "lazy" : "eager"}
        decoding="async"
        className="size-full object-cover object-top motion-safe:transition-transform duration-700 ease-out-quint motion-safe:group-hover:scale-[1.02]"
      />
      <span className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full border border-line bg-paper text-ink group-hover:text-sea">
        <PiMagnifyingGlassPlus aria-hidden="true" className="size-5" />
      </span>
    </motion.button>
  );

  return (
    <section aria-label="Screens" className={wrap}>
      <div className="mb-5 flex items-center justify-between gap-4">
        <span className="eyebrow">{images.length === 1 ? "Screenshot" : "Screenshots"}</span>
        <span className="font-mono text-xs text-mute">{String(images.length).padStart(2, "0")}</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 md:gap-6">
        {shot(first, 0, images.length % 2 ? "aspect-video sm:col-span-2" : "aspect-[16/10]")}
        {rest.map((src, i) => shot(src, i + 1, "aspect-[16/10]"))}
      </div>
      <Lightbox images={images} index={open} title={project.title} onClose={() => setOpen(null)} onIndex={setOpen} />
    </section>
  );
}

export default function CaseStudy() {
  const { slug } = useParams();
  const project = getProject(slug);
  const [active, setActive] = useState<string | null>(null);
  useTitle(project?.title ?? "Not found");

  if (!project) return <NotFound />;

  const sections = buildSections(project);
  const idx = projects.indexOf(project);
  const next = projects[(idx + 1) % projects.length];
  const isPublic = project.visibility === "public";

  const number = String(idx + 1).padStart(2, "0");
  const contents = (
    <ol className="mt-5 border-l border-line">
      {sections.map((s, i) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            aria-current={active === s.id ? "location" : undefined}
            className={clsx(
              "-ml-px flex items-baseline gap-3 border-l py-2 pl-4 text-sm transition-colors hover:text-sea",
              active === s.id ? "border-sea text-ink" : "border-transparent text-mute",
            )}
          >
            <span aria-hidden="true" className="font-mono text-xs">
              {String(i + 1).padStart(2, "0")}
            </span>
            {s.label}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <MotionConfig reducedMotion="user">
      <article key={project.slug} className="[overflow-wrap:anywhere]">
        <header className={`${wrap} pt-28 pb-12 md:pt-36 md:pb-20`}>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
            <Link to="/projects" className="group inline-flex min-h-10 items-center gap-3 text-sm hover:text-sea">
              <PiArrowLeftBold
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
              />
              <Roll>All work</Roll>
            </Link>
            <span className="eyebrow">Case study {number}</span>
          </div>
          <div className="mt-10 flex flex-col-reverse gap-6 md:mt-16 md:flex-row md:items-start md:justify-between">
            <RiseWords
              as="h1"
              text={project.title}
              className="display min-w-0 max-w-[19ch] text-[clamp(2.25rem,6.6vw,6.5rem)] text-balance [&_span]:max-w-full"
            />
            <ProjectLogo project={project} className="size-14 rounded-xl md:size-20" />
          </div>
          <div className="mt-8 grid gap-10 md:mt-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
            <Reveal delay={0.15}>
              <p className="max-w-[54ch] text-lg leading-relaxed tracking-tight text-mute md:text-xl md:leading-relaxed">
                {project.summary ?? project.description}
              </p>
            </Reveal>
            <Reveal delay={0.25}>
              <dl className="divide-y divide-line border-y border-line text-sm leading-relaxed [&>div]:grid [&>div]:grid-cols-[5rem_1fr] [&>div]:gap-3 [&>div]:py-3 [&_dt]:text-mute">
                <div>
                  <dt>Year</dt>
                  <dd>{project.date}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{statusLabel[project.status]}</dd>
                </div>
                <div>
                  <dt>Stack</dt>
                  <dd>{project.techStack.join(", ")}</dd>
                </div>
                <div>
                  <dt>Source</dt>
                  <dd className="flex flex-wrap gap-x-5 gap-y-1">
                    {isPublic && project.links.length ? (
                      project.links.map((l) => (
                        <a
                          key={l.url}
                          href={l.url}
                          target="_blank"
                          rel="noreferrer"
                          className="link inline-flex items-center gap-1"
                        >
                          {l.label} <PiArrowUpRightBold aria-hidden="true" />
                        </a>
                      ))
                    ) : (
                      <span>
                        {isPublic ? "Public project. No source link listed." : "Internal. Source is not public."}
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>
        </header>

        <ProductVideo project={project} />

        <Gallery project={project} />

        {sections.length > 0 && (
          <div className={`${wrap} grid gap-8 pt-16 md:pt-24 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16`}>
            {sections.length > 2 && (
              <nav
                aria-label="On this page"
                className="glass reading lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto"
              >
                <details className="border-y border-line lg:hidden">
                  <summary className="cursor-pointer py-4 text-sea">On this page</summary>
                  {contents}
                </details>
                <div className="hidden lg:block">
                  <p className="eyebrow">Contents</p>
                  {contents}
                </div>
              </nav>
            )}
            <div className="min-w-0 space-y-16 md:space-y-24 lg:col-start-2">
              {sections.map((s, i) => (
                <motion.section
                  key={s.id}
                  id={s.id}
                  aria-labelledby={`${s.id}-h`}
                  onViewportEnter={() => setActive(s.id)}
                  viewport={{ margin: "-15% 0px -55% 0px" }}
                  className="scroll-mt-24 border-t border-line pt-6"
                >
                  <Reveal>
                    <h2 id={`${s.id}-h`} className="mb-8 flex items-baseline gap-5 text-3xl tracking-tight md:text-5xl">
                      <span aria-hidden="true" className="font-mono text-sm tracking-normal text-sea">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="editorial">{s.label}</span>
                    </h2>
                    {s.body}
                  </Reveal>
                </motion.section>
              ))}
            </div>
          </div>
        )}

        <nav aria-label="Next project" className={`${wrap} mt-20 md:mt-32`}>
          <Link
            to={`/projects/${next.slug}`}
            className="group grid items-center gap-8 border-y border-line py-10 md:grid-cols-[3fr_2fr]"
          >
            <div>
              <p className="eyebrow">Next project</p>
              <p className="display mt-5 flex items-baseline gap-4 text-[clamp(2rem,5vw,4.5rem)] transition-colors group-hover:text-sea">
                {shortTitle(next)} <PiArrowUpRightBold aria-hidden="true" className="shrink-0 text-[0.55em] text-sea" />
              </p>
            </div>
            {next.image && (
              <div className="overflow-hidden rounded-lg border border-line">
                <img
                  src={next.image}
                  alt=""
                  loading="lazy"
                  className="aspect-video w-full object-cover object-top motion-safe:transition-transform duration-700 ease-out-quint motion-safe:group-hover:scale-105"
                />
              </div>
            )}
          </Link>
        </nav>
      </article>
    </MotionConfig>
  );
}
