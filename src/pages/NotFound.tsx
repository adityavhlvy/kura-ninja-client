import { Link } from "react-router-dom";
import { buttonClass } from "@/components/button";
import { Roll } from "@/components/Roll";
import { useTitle } from "@/lib/useTitle";
import { PageIntro } from "@/components/PageIntro";
import { Reveal } from "@/components/Reveal";
import { wrap } from "@/lib/wrap";

export default function NotFound() {
  useTitle("Not found");
  return (
    <section className="min-h-[80dvh] pb-28">
      <PageIntro
        kicker="404 / Page not found"
        title="This cell is open sea."
        lede={<span className="editorial text-3xl text-sea sm:text-4xl">Nothing is mapped here.</span>}
      />
      <div className={wrap}>
        <Reveal className="relative border-t border-line pt-10 md:pt-14">
          <svg aria-hidden="true" viewBox="0 0 240 72" fill="none" stroke="currentColor" className="absolute right-0 bottom-full w-1/3 max-w-72 text-sea">
            <path opacity=".45" d="M0 72 35 54 48 56 82 33 104 40 143 10 158 26 169 23 206 56 240 72" />
            <path d="M45 72 84 54 101 56 119 44 132 47 150 36 185 59 196 56 228 72" />
            <circle cx="192" cy="13" r="6" />
          </svg>
          <div className="flex flex-wrap gap-3">
            <Link to="/" className={buttonClass("primary")}>
              <Roll>Back to home</Roll>
            </Link>
            <Link to="/projects" className={buttonClass("outline")}>
              <Roll>See all work</Roll>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
