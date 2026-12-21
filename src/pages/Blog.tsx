import { useState } from "react";
import { Link } from "react-router-dom";
import { PiArrowRightBold, PiArrowsDownUp } from "react-icons/pi";
import { formatDate, posts } from "@/data/portfolio";
import { buttonClass } from "@/components/button";
import { PageIntro } from "@/components/PageIntro";
import { Reveal } from "@/components/Reveal";
import { useTitle } from "@/lib/useTitle";
import { wrap } from "@/lib/wrap";

export default function Blog() {
  useTitle("Blog");
  const [longest, setLongest] = useState(false);
  const ordered = [...posts].sort((a, b) => longest ? b.minutes - a.minutes : b.date.localeCompare(a.date));

  return (
    <>
      <PageIntro
        kicker="Blog"
        title="Blog"
        lede="Longer notes on the systems I build: how they work, the trade-offs I picked, and what I would change."
        aside={<span className="label">{posts.length} posts</span>}
      />
      <div className={`${wrap} pb-16`}>
        {posts.length === 0 ? (
          <p className="border-y border-line py-16 text-lg">No posts yet. The first one is on its way.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
              <p className="eyebrow">{longest ? "Longest first" : "Latest first"}</p>
              {posts.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLongest(!longest)}
                  className={buttonClass("outline")}
                >
                  <PiArrowsDownUp aria-hidden="true" className="size-4 text-sea" />
                  {longest ? "Sort by date" : "Sort by reading time"}
                </button>
              )}
            </div>
            <ul className="border-t border-line">
              {ordered.map((p, i) => (
                <li key={p.slug} className="border-b border-line">
                  <Reveal delay={Math.min(i, 4) * 0.06}>
                    <Link
                      to={`/blog/${p.slug}`}
                      className={`group grid items-center gap-6 py-8 md:gap-10 lg:gap-16 ${
                        !p.cover ? "" : i === 0 ? "lg:grid-cols-[1.15fr_1fr] lg:py-14" : "md:grid-cols-[32%_1fr] md:py-10"
                      }`}
                    >
                      {p.cover && (
                        <div className="overflow-hidden border border-line bg-sunk">
                          <img
                            src={p.cover}
                            alt=""
                            loading={i === 0 ? "eager" : "lazy"}
                            decoding="async"
                            className="aspect-[40/21] w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div>
                        <p className="flex items-center gap-3 font-mono text-xs text-mute">
                          <time dateTime={p.date}>{formatDate(p.date)}</time>
                          <span className="h-px w-8 bg-line" />{p.minutes} min read
                        </p>
                        <h2 className={`display mt-4 text-balance transition-colors group-hover:text-sea group-focus-visible:text-sea ${
                          i === 0 ? "text-[clamp(2rem,4vw,4rem)]" : "text-[clamp(1.65rem,2.6vw,2.5rem)]"
                        }`}>{p.title}</h2>
                        <p className="prose-body mt-4">{p.summary}</p>
                        <span className="mt-5 inline-flex items-center gap-3 text-sea">
                          <span className="editorial text-lg">Read post</span>
                          <PiArrowRightBold aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-2" />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
