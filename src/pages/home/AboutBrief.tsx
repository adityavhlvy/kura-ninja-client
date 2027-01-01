import { Link } from "react-router-dom";
import { PiArrowUpRight } from "react-icons/pi";
import { profile } from "@/data/portfolio";
import { wrap } from "@/lib/wrap";

export function AboutBrief() {
  return (
    <section aria-labelledby="about-brief-title" className={`${wrap} grid items-center gap-10 py-16 md:grid-cols-[1fr_2fr] md:gap-20 md:py-24`}>
      <img loading="lazy" src={profile.bio.avatar} width="1024" height="1536" alt={profile.bio.name} className="aspect-[4/5] h-auto w-full max-w-80 justify-self-center rounded-3xl bg-sunk object-cover object-bottom" />
      <div>
        <h2 className="text-sm text-mute" id="about-brief-title">How I work, roughly</h2>
        <blockquote className="my-4 max-w-[28ch] text-2xl font-medium leading-snug md:text-3xl">“{profile.philosophy.quote}”</blockquote>
        <Link to="/about" className="inline-flex items-center gap-2 text-sea hover:underline">More about me <PiArrowUpRight /></Link>
      </div>
    </section>
  );
}
