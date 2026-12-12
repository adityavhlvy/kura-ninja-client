import { PiArrowUpRightBold } from "react-icons/pi";
import { PageIntro } from "@/components/PageIntro";
import { Card } from "@/components/Card";
import { tools } from "@/data/tools";
import { useTitle } from "@/lib/useTitle";
import { wrap } from "@/lib/wrap";

export default function Tools() {
  useTitle("Tools");
  return (
    <>
      <PageIntro
        kicker="Tools"
        title="Tools"
        lede="Small things I build for myself, then leave open for anyone."
        aside={<span className="label">{tools.length} live</span>}
      />

      <div className={`${wrap} pb-28 md:pb-40`}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {tools.map((tool) => (
            <Card as="li" key={tool.slug} interactive className="hover:bg-sunk">
              <a href={tool.href} className="group flex h-full flex-col justify-between gap-10 p-6 md:p-8">
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="text-xl font-semibold tracking-tight">{tool.name}</h2>
                    <span className="font-mono text-xs text-mute">{tool.status === "live" ? "Live" : "Soon"}</span>
                  </div>
                  <p className="mt-3 max-w-[46ch] text-mute">{tool.summary}</p>
                </div>
                <span className="inline-flex items-center gap-2 font-mono text-xs text-ink">
                  Open
                  <PiArrowUpRightBold aria-hidden="true" className="transition-transform duration-300 group-hover:rotate-45" />
                </span>
              </a>
            </Card>
          ))}
        </ul>
      </div>
    </>
  );
}
