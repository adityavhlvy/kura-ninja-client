import type { ReactNode } from "react";
import { wrap } from "@/lib/wrap";

export function PageIntro({ title, lede, children, aside }: {
  title: string;
  lede?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className={`${wrap} page-head pt-28 pb-10 md:pt-32`}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.1] font-semibold text-balance">{title}</h1>
        {aside}
      </div>
      {lede && <div className="mt-4 max-w-[60ch] text-lg leading-relaxed text-mute">{lede}</div>}
      {children}
    </header>
  );
}
