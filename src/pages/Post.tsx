import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import clsx from "clsx";
import { PiArrowLeftBold, PiLinkedinLogo, PiThreadsLogo } from "react-icons/pi";
import { buttonClass } from "@/components/button";
import { formatDate, getPost, getProject, posts, shortTitle, type Post as PostType } from "@/data/portfolio";
import { Reveal, RiseWords } from "@/components/Reveal";
import { Roll } from "@/components/Roll";
import { useTitle } from "@/lib/useTitle";
import NotFound from "./NotFound";
import { wrap } from "@/lib/wrap";

/** Marks the h2 currently in the reading band as active in the contents rail. */
function useActiveHeading(toc?: PostType["toc"]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const headings = toc?.map(({ id }) => document.getElementById(id)) ?? [];
    const update = () => {
      let current = null;
      for (const heading of headings) {
        if (!heading) continue;
        if (heading.getBoundingClientRect().top > Math.max(110, window.innerHeight * 0.25)) break;
        current = heading.id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [toc]);
  return active;
}

export default function Post() {
  const { slug } = useParams();
  const post = getPost(slug);
  useTitle(post?.title ?? "Not found");
  const active = useActiveHeading(post?.toc);

  if (!post) return <NotFound />;

  const project = getProject(post.project);
  const next = posts.length > 1 ? posts[(posts.indexOf(post) + 1) % posts.length] : undefined;

  return (
    <article id="post-start">
      <header className={`${wrap} pt-28 pb-12 md:pt-36`}>
        <Link to="/blog" className="group inline-flex items-center gap-2 text-sm text-mute hover:text-ink">
          <PiArrowLeftBold aria-hidden="true" className="transition-transform group-hover:-translate-x-1" />
          <Roll>All posts</Roll>
        </Link>
        <p className="eyebrow mt-12 flex-wrap">
          <time dateTime={post.date}>{formatDate(post.date)}</time> <span aria-hidden="true">/</span> {post.minutes} min read
        </p>
        <RiseWords as="h1" text={post.title} className="display mt-6 max-w-[24ch] text-balance text-[clamp(2.5rem,6vw,5.5rem)]" />
        <Reveal delay={0.2} className="mt-8 grid items-start gap-5 border-t border-line pt-6 lg:grid-cols-[minmax(0,1fr)_auto]">
          <p className="max-w-[58ch] text-lg leading-relaxed text-mute md:text-xl lg:row-span-2">{post.summary}</p>
          {project && (
            <p className="text-sm text-mute">
              From the project{" "}
              <Link to={`/projects/${project.slug}`} className="link text-ink">
                {shortTitle(project)}
              </Link>
            </p>
          )}
          {post.social && (
            <div className="flex flex-wrap gap-3 lg:col-start-2 lg:flex-col">
              {post.social.linkedin && (
                <a href={post.social.linkedin} target="_blank" rel="noreferrer" className={buttonClass("outline")}>
                  <PiLinkedinLogo aria-hidden="true" className="size-4" />
                  Read on LinkedIn
                </a>
              )}
              {post.social.threads && (
                <a href={post.social.threads} target="_blank" rel="noreferrer" className={buttonClass("outline")}>
                  <PiThreadsLogo aria-hidden="true" className="size-4" />
                  Read on Threads
                </a>
              )}
            </div>
          )}
        </Reveal>
      </header>

      {post.cover && (
        <div className={wrap}>
          {/* Covers are 1200x630, the link-preview size, so they show uncropped. */}
          <img src={post.cover} alt="" className="aspect-[40/21] w-full rounded-3xl border border-line bg-sunk object-cover" />
        </div>
      )}

      <div className={`${wrap} grid gap-9 pt-10 lg:grid-cols-[minmax(14rem,22%)_minmax(0,1fr)] lg:gap-16 lg:pt-20`}>
        {post.toc.length > 0 && (
          <nav aria-label="On this page" className="glass reading lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-auto">
            <p className="eyebrow mb-5 hidden lg:flex">On this page</p>
            <label className="block py-3 lg:hidden">
              <span className="eyebrow">Jump to section</span>
              <select
                className="block min-h-11 w-full truncate bg-transparent text-ink"
                value={active ?? ""}
                onChange={(event) => { window.location.hash = event.target.value; }}
              >
                <option value="" disabled>On this page</option>
                {post.toc.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </label>
            <ol className="hidden lg:block">
              {post.toc.map((t, i) => (
                <li key={t.id}>
                  <a
                    href={`#${t.id}`}
                    aria-current={active === t.id ? "location" : undefined}
                    className={clsx(
                      "flex items-baseline gap-3 border-l py-2 pr-2 pl-4 text-sm transition-colors focus-visible:-outline-offset-2",
                      active === t.id ? "border-sea bg-sunk text-ink" : "border-line text-mute hover:text-ink",
                    )}
                  >
                    <span aria-hidden="true" className="font-mono text-xs text-sea">{String(i + 1).padStart(2, "0")}</span>
                    {t.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        {/* The HTML is rendered at build time from our own markdown. */}
        <div className="prose-post min-w-0 [overflow-wrap:anywhere] lg:col-start-2" dangerouslySetInnerHTML={{ __html: post.html }} />
      </div>

      <div className={`${wrap} mt-16 md:mt-24`}>
        <a href="#post-start" className="inline-flex min-h-11 items-center gap-2 text-sm text-mute hover:text-ink">
          <PiArrowLeftBold aria-hidden="true" className="rotate-90" /> Back to top
        </a>
        {next && (
          <nav aria-label="Next post" className="mt-4 border-t border-line">
            <Link to={`/blog/${next.slug}`} className="group flex items-center justify-between gap-6 py-9">
              <div>
                <p className="eyebrow">Next post</p>
                <p className="display mt-4 max-w-[28ch] text-balance text-[clamp(1.65rem,4vw,3.5rem)] transition-colors group-hover:text-sea group-focus-visible:text-sea">
                  {next.title}
                </p>
                <p className="editorial mt-3 text-lg text-mute">{next.minutes} min read</p>
              </div>
              <PiArrowLeftBold aria-hidden="true" className="size-6 shrink-0 rotate-180 text-sea motion-safe:transition-transform motion-safe:group-hover:translate-x-2 md:size-10" />
            </Link>
          </nav>
        )}
      </div>
    </article>
  );
}
