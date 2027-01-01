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
          <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {ordered.map((p, i) => (
              <li key={p.slug} className={i === 0 ? "leaf md:col-span-2 xl:col-span-3" : "leaf"}>
                <Link to={`/blog/${p.slug}`} className={`group grid h-full content-start ${i === 0 ? "lg:grid-cols-2 lg:items-center" : ""}`}>
                  {p.cover && (
                    <img src={p.cover} alt="" loading={i === 0 ? "eager" : "lazy"} className={`aspect-[40/21] w-full border-line bg-sunk object-cover ${i === 0 ? "border-b lg:order-2 lg:border-b-0 lg:border-l" : "border-b"}`} />
                  )}
                  <div className="p-5 md:p-7">
                    <p className="font-mono text-xs text-mute">
                      <time dateTime={p.date}>{formatDate(p.date)}</time>, {p.minutes} min read
                    </p>
                    <h2 className={`mt-3 leading-tight font-semibold text-balance group-hover:text-sea ${i === 0 ? "text-3xl md:text-4xl" : "text-2xl"}`}>{p.title}</h2>
                    <p className="mt-3 leading-relaxed text-mute">{p.summary}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}