import type { ReactNode } from "react";
import { Reveal, RiseWords } from "./Reveal";
import { wrap } from "@/lib/wrap";

/**
 * The head of every route. One shape for all of them, because the canvas sheets
 * define it: a mono kicker, the title, then one lede at reading width. A page
 * adds nothing above this; the header is the only thing overhead.
 *
 * The lede sits under the title at full column width rather than pinned to a
 * second column: at 1440 px a two-column head pushed the paragraph to the right
 * of a title only three words wide, which read as a caption instead of a lede.
 */
export function PageIntro({
  kicker,
  title,
  lede,
  children,
  aside,
}: {
  /** Short all-caps label. Defaults to the title, which is what most pages want. */
  kicker?: string;
  title: string;
  /** One paragraph. Rendered at 20 px so it reads as the lede it is. */
  lede?: ReactNode;
  /** Anything after the lede, still inside the head block. */
  children?: ReactNode;
  /** Right-hand detail at desktop, e.g. a count. */
  aside?: ReactNode;
}) {
  return (
    <header className={`${wrap} pt-32 pb-12 md:pt-40 md:pb-16`}>
      <div className="grid gap-8 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-9">
          <Reveal y={12}>
            <p className="label uppercase">{kicker ?? title}</p>
          </Reveal>
          <RiseWords as="h1" text={title} className="display mt-4 max-w-[18ch] text-[clamp(2.75rem,7vw,6.5rem)]" />
        </div>
        {aside && (
          <Reveal delay={0.15} className="self-end md:col-span-3 md:text-right">
            {aside}
          </Reveal>
        )}
      </div>
      {(lede || children) && (
        <Reveal delay={0.25} className="mt-8 grid gap-6 md:grid-cols-12">
          <div className="prose-body max-w-[68ch] text-lg md:col-span-7">{lede}</div>
          {children && <div className="md:col-span-5">{children}</div>}
        </Reveal>
      )}
    </header>
  );
}
