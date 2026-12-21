import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { PiArrowUpRight } from "react-icons/pi";
import { wrap } from "@/lib/wrap";

export function PageIntro({ kicker, title, lede, children, aside }: {
  kicker?: string;
  title: string;
  lede?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  const words = title.split(" ");
  const last = words.pop();
  return (
    <header className={`${wrap} page-head pt-32 pb-12 md:pt-40 md:pb-20`}>
      <div className="eyebrow mb-6 flex items-center gap-3">
        <Link to="/" className="hover:text-ink">Home</Link><PiArrowUpRight />{kicker ?? title}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1>{words.length > 0 && <>{words.join(" ")} </>}<em className="editorial">{last}</em></h1>
        {aside}
      </div>
      {lede && <div className="mt-6 max-w-[56ch] text-lg leading-relaxed text-mute sm:text-xl">{lede}</div>}
      {children}
    </header>
  );
}
