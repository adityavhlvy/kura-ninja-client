import { useRef, useState } from "react";
import { PiMagnifyingGlass } from "react-icons/pi";
import { motion, useReducedMotion } from "framer-motion";
import clsx from "clsx";
import { certificationCount, certifications } from "@/data/portfolio";
import { PageIntro } from "@/components/PageIntro";
import { ease } from "@/components/Reveal";
import { useTitle } from "@/lib/useTitle";
import { wrap } from "@/lib/wrap";

const issuers = new Set(certifications.flatMap((g) => g.items.map((i) => i.issuer)));

export default function Credentials() {
  useTitle("Credentials");
  const [tab, setTab] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const group = certifications[tab];

  const reduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const filter = query.trim().toLowerCase();
  const items = group.items.filter((c) =>
    [c.name, c.issuer, c.type, ...(c.skills ?? [])].some((value) => value.toLowerCase().includes(filter)),
  );

  function selectTab(index: number) {
    if (index !== tab) setQuery("");
    setTab(index);
  }

  // Roving focus: arrow keys move between tabs, as the ARIA tabs pattern expects.
  const onKey = (e: React.KeyboardEvent) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? certifications.length - 1 : (tab + dir + certifications.length) % certifications.length;
    selectTab(next);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <PageIntro
        kicker="Credentials"
        title="Credentials"
        lede={`${certificationCount} certificates from ${issuers.size} issuers, grouped by what they cover.`}
      />

      <div className={`${wrap} pb-28 md:pb-40`}>
        <div role="tablist" aria-label="Credential categories" onKeyDown={onKey} className="glass rail grid grid-cols-2 lg:grid-cols-4">
          {certifications.map((g, i) => (
            <button
              key={g.category}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`tab-${i}`}
              aria-selected={tab === i}
              aria-controls="cert-panel"
              tabIndex={tab === i ? 0 : -1}
              onClick={() => selectTab(i)}
              className={clsx(
                "relative flex items-center justify-between gap-2 px-2 py-4 text-left text-sm transition-colors focus-visible:-outline-offset-2 sm:px-5 sm:text-base [&>span]:shrink-0",
                tab === i ? "bg-sunk text-ink" : "text-mute hover:text-ink",
              )}
            >
              {g.category}
              <span className="font-mono text-xs text-sea">{g.items.length}</span>
              {tab === i && (
                <motion.span layoutId={reduced ? undefined : "cert-tab"} className="absolute inset-x-1/3 bottom-1 h-0.5 rounded-full bg-sea" transition={{ type: "spring", stiffness: 420, damping: 36 }} />
              )}
            </button>
          ))}
        </div>

        <div id="cert-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0} className="mt-8 md:mt-12">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
            <h2 className="editorial text-3xl md:text-4xl">{group.category}</h2>
            <label className="glass field flex w-full items-center gap-3 py-2 sm:w-72">
              <PiMagnifyingGlass aria-hidden="true" className="size-5 shrink-0 text-sea" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Filter this category by certificate, issuer, type or skill"
                placeholder="Filter this category"
                className="min-h-8 w-full bg-transparent text-ink placeholder:text-mute"
              />
            </label>
          </div>
          <div className="grid border-y border-line py-3 font-mono text-xs text-sea md:grid-cols-[1fr_12rem_6rem] md:gap-8">
            <span role="status">{items.length} {items.length === 1 ? "certificate" : "certificates"}</span>
            <span className="hidden md:block">Issuer / Type</span>
            <span className="hidden text-right md:block">Issued</span>
          </div>
          {!items.length && (
            <p className="py-10 text-mute">No matches in this category. <button type="button" onClick={() => setQuery("")} className="link text-ink">Clear filter</button></p>
          )}
          <motion.ul
            key={group.category}
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease }}
          >
            {items.map((c) => (
              <li key={c.name} className="grid gap-2 border-b border-line py-6 md:grid-cols-[minmax(0,1fr)_12rem_6rem] md:items-baseline md:gap-8 md:py-7">
                <div>
                  <h3 className="text-xl leading-snug font-medium tracking-tight text-balance md:text-2xl">{c.name}</h3>
                  {c.skills?.length ? <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-mute">{c.skills.join(" · ")}</p> : null}
                </div>
                <p className="text-sm">{c.issuer} <span className="text-mute md:mt-1 md:block">{c.type}</span></p>
                <p className="font-mono text-xs text-mute md:text-right">{c.date}</p>
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </>
  );
}
