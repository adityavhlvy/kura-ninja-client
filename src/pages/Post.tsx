import { Link, useParams } from "react-router-dom";
import { PiArrowLeftBold, PiLinkedinLogo, PiThreadsLogo } from "react-icons/pi";
import { buttonClass } from "@/components/button";
import { formatDate, getPost, getProject, posts, shortTitle } from "@/data/portfolio";
import { Roll } from "@/components/Roll";
import { useTitle } from "@/lib/useTitle";
import NotFound from "./NotFound";
import { wrap } from "@/lib/wrap";

export default function Post() {
  const { slug } = useParams();
  const post = getPost(slug);
  useTitle(post?.title ?? "Not found");

  if (!post) return <NotFound />;

  const project = getProject(post.project);
  const next = posts.length > 1 ? posts[(posts.indexOf(post) + 1) % posts.length] : undefined;

  return (
    <article id="post-start">
      <div className={`${wrap} pt-28 md:pt-32`}>
        <div className="mx-auto max-w-[44rem]">
          <header>
            <Link to="/blog" className="group inline-flex min-h-11 items-center gap-2 text-sm text-mute hover:text-ink">
              <PiArrowLeftBold aria-hidden="true" />
              <Roll>All posts</Roll>
            </Link>
            <h1 className="mt-6 text-[clamp(2rem,4.5vw,3rem)] leading-[1.15] font-semibold text-balance">{post.title}</h1>
            <p className="mt-4 text-sm text-mute">
              <time dateTime={post.date}>{formatDate(post.date)}</time>, {post.minutes} min read
              {project && (
                <>
                  , from <Link to={`/projects/${project.slug}`} className="link text-ink">{shortTitle(project)}</Link>
                </>
              )}
            </p>
            <p className="mt-6 text-xl leading-relaxed text-mute">{post.summary}</p>
          </header>

          {/* Covers are 1200x630, the link-preview size, so they show uncropped. */}
          {post.cover && <img src={post.cover} alt="" className="mt-8 aspect-[40/21] w-full rounded-xl border border-line bg-sunk object-cover" />}

          {post.toc.length > 2 && (
            <details className="mt-8 rounded-xl border border-line px-5">
              <summary className="cursor-pointer py-4 font-medium">In this post</summary>
              <ol className="list-decimal pb-4 pl-5 text-mute">
                {post.toc.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="block py-2 hover:text-sea">{t.label}</a>
                  </li>
                ))}
              </ol>
            </details>
          )}

          {/* The HTML is rendered at build time from our own markdown. */}
          <div className="prose-post mt-10 [overflow-wrap:anywhere]" dangerouslySetInnerHTML={{ __html: post.html }} />

          {post.social && (
            <div className="mt-12 flex flex-wrap gap-3">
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
        </div>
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
                <p className="display mt-4 max-w-[28ch] text-balance text-[clamp(1.35rem,2.5vw,1.9rem)] transition-colors group-hover:text-sea group-focus-visible:text-sea">
                  {next.title}
                </p>
              </div>
              <PiArrowLeftBold aria-hidden="true" className="size-6 shrink-0 rotate-180 text-sea motion-safe:transition-transform motion-safe:group-hover:translate-x-2 md:size-10" />
            </Link>
          </nav>
        )}
      </div>
    </article>
  );
}
