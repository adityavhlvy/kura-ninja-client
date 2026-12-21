import { PiArrowUpRightBold, PiQrCode, PiScan, PiWaveform } from "react-icons/pi";
import { PageIntro } from "@/components/PageIntro";
import { tools } from "@/data/tools";
import { useTitle } from "@/lib/useTitle";
import { wrap } from "@/lib/wrap";

function Instrument({ slug }: { slug: string }) {
  const Icon = slug === "qr" ? PiQrCode : slug === "qr-damage" ? PiScan : PiWaveform;
  return (
    <div aria-hidden="true" className="relative grid h-32 place-items-center overflow-hidden rounded-2xl bg-sunk text-sea sm:h-44 lg:h-52">
      <svg className="absolute inset-0 size-full" viewBox="0 0 320 180" fill="none" stroke="currentColor">
        <path opacity=".22" strokeDasharray="2 5" d="M0 90H320M160 0V180" />
        <circle cx="160" cy="90" r="74" opacity=".18" />
        <circle cx="160" cy="90" r="65" opacity=".45" strokeDasharray="1 7.51" className="origin-center motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:rotate-45 motion-safe:group-focus-visible:rotate-45" />
        <path d="M160 10v12m0 136v12M80 90h12m136 0h12" />
      </svg>
      <Icon className="relative size-14 bg-sunk sm:size-16" />
    </div>
  );
}

export default function Tools() {
  useTitle("Tools");
  return (
    <>
      <PageIntro
        kicker="Tools"
        title="Tools"
        lede="Small things I build for myself, then leave open for anyone."
        aside={<span className="label">{tools.filter((tool) => tool.status === "live").length} live</span>}
      />
      <div className={`${wrap} pb-28 md:pb-40`}>
        <ul className="grid gap-12 md:grid-cols-3 md:gap-6 xl:gap-10">
          {tools.map((tool, i) => (
            <li key={tool.slug} className="min-w-0">
              <a href={tool.href} className="glass panel group flex h-full flex-col p-5">
                <Instrument slug={tool.slug} />
                <div className="mt-6 flex items-center justify-between font-mono text-xs text-mute">
                  <span>/{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex items-center gap-2">
                    <span className={`size-1.5 rounded-full ${tool.status === "live" ? "bg-sea" : "bg-mute"}`} />
                    {tool.status === "live" ? "Live" : "Soon"}
                  </span>
                </div>
                <h2 className="display mt-3 text-[clamp(1.65rem,2.65vw,2.75rem)] transition-colors group-hover:text-sea group-focus-visible:text-sea">{tool.name}</h2>
                <p className="mt-4 mb-8 max-w-[46ch] leading-relaxed text-mute">{tool.summary}</p>
                <span className="mt-auto flex items-center justify-between pb-4 text-sea">
                  <span className="editorial text-xl">Open tool</span>
                  <PiArrowUpRightBold aria-hidden="true" className="size-5 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:rotate-45" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
