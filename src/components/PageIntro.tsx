import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { AsciiPlate, type PlateName } from "@/components/AsciiPlate";
import { wrap } from "@/lib/wrap";

// Each page opens on the painting that says what the page is for.
const ROUTE_PLATES: Record<string, { name: PlateName; focus?: number }> = {
  projects: { name: "babel", focus: 0.35 },
  blog: { name: "erasmus", focus: 0.35 },
  about: { name: "mona", focus: 0.22 },
  thanks: { name: "athens", focus: 0.6 },
  certifications: { name: "jerome", focus: 0.55 },
  hire: { name: "adam" },
  contact: { name: "adam" },
  tools: { name: "melencolia", focus: 0.3 },
};
const LOST = { name: "vitruvian", focus: 0.3 } as const;

export function PageIntro({ title, lede, children, aside }: {
  title: string;
  lede?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  const { pathname } = useLocation();
  const plate: { name: PlateName; focus?: number } = ROUTE_PLATES[pathname.split("/")[1]] ?? LOST;
  return (
    <header className={`${wrap} page-head relative isolate flex min-h-48 flex-col justify-end pt-28 pb-10`}>
      <div className="plate-fade absolute inset-y-0 right-0 -z-10 hidden w-1/2 md:block">
        <AsciiPlate name={plate.name} focus={plate.focus} />
      </div>
      <div className="calm max-w-2xl">
        <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.05] font-semibold text-balance">{title}</h1>
        {lede && <div className="mt-3 max-w-[56ch] text-lg leading-relaxed">{lede}</div>}
        {aside && <div className="mt-4">{aside}</div>}
        {children}
      </div>
    </header>
  );
}
