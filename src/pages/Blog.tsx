import { Link } from "react-router-dom";
import { formatDate, posts } from "@/data/portfolio";
import { PageIntro } from "@/components/PageIntro";
import { useTitle } from "@/lib/useTitle";
import { wrap } from "@/lib/wrap";

export default function Blog() {
  useTitle("Blog");
  const ordered = [...posts].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <PageIntro title="Blog" lede="Notes on the systems I build: how they work, what I picked, and what I would change." />
      <div className={`${wrap} pb-16`}>
        {posts.length === 0 ? (
          <p className="border-y border-line py-16 text-lg">No posts yet. The first one is on its way.</p>
        ) : (
          <ul className="max-w-4xl border-t border-line">
            {ordered.map((p) => (
              <li key={p.slug} className="border-b border-line">
                <Link to={`/blog/${p.slug}`} className="group grid items-start gap-5 py-8 sm:grid-cols-[1fr_13rem] sm:gap-10">
                  <div>
                    <p className="text-sm text-mute">
                      <time dateTime={p.date}>{formatDate(p.date)}</time>, {p.minutes} min read
                    </p>
                    <h2 className="mt-2 text-2xl leading-snug font-semibold text-balance group-hover:text-sea">{p.title}</h2>
                    <p className="mt-3 leading-relaxed text-mute">{p.summary}</p>
                  </div>
                  {p.cover && (
                    <img src={p.cover} alt="" loading="lazy" className="aspect-[40/21] w-full rounded-lg border border-line bg-sunk object-cover max-sm:row-start-1" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
