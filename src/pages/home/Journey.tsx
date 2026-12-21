import { useState, type FocusEvent } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { PiArrowRight, PiArrowUpRight } from "react-icons/pi";
import { getPost } from "@/data/portfolio";
import { ArchipelagoMap, VIEW_H, VIEW_W, project } from "@/components/ArchipelagoMap";
import { Reveal } from "@/components/Reveal";
import { wrap } from "@/lib/wrap";

type Point = [number, number];

const PEKANBARU = project(101.45, 0.51);
const JAKARTA = project(106.82, -6.2);
const MOVE = `M${PEKANBARU[0]} ${PEKANBARU[1]} Q${PEKANBARU[0] + 120} ${(PEKANBARU[1] + JAKARTA[1]) / 2 - 40} ${JAKARTA[0]} ${JAKARTA[1]}`;

/** A bowed line from the home base, so a trip reads as going out and coming back. */
function arc([x1, y1]: Point, [x2, y2]: Point) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy);
  const bend = Math.max(length * 0.3, 24);
  const cx = (x1 + x2) / 2 + (dy / length) * bend;
  const cy = (y1 + y2) / 2 - (dx / length) * bend;
  return `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
}

// Work trips from Jakarta, in the order they happened. Bogor and Semarang get
// their dates and notes once the write-ups exist.
const TRIPS = [
  { city: "Batam", at: project(104.03, 1.13), when: "Oct 2026", note: "Procurement AI workshop", slug: "procurement-fgd-where-ai-should-stop" },
  { city: "Surabaya", at: project(112.75, -7.26), when: "Dec 2026", note: "IT Agent PKG, Petrokimia Gresik", slug: "the-model-is-not-the-platform" },
  { city: "Bogor", at: project(106.8, -6.6) },
  { city: "Semarang", at: project(110.42, -6.99) },
].map((trip) => ({ ...trip, path: arc(JAKARTA, trip.at), post: trip.slug ? getPost(trip.slug) : undefined }));

const CHAPTERS = [
  {
    years: "2018",
    title: "First lines of code",
    body: "I started programming in a school computer lab in Pekanbaru, Riau.",
  },
  {
    years: "2021–2024",
    title: "Computer science and production planning",
    body: "I studied computer science in Jakarta and learned how Astra Otoparts plans factory production.",
  },
  {
    years: "2025–present",
    title: "Geospatial software and AI",
    body: "At Pupuk Indonesia, I build demand planning maps and tools for creating AI agents. The work also takes me to the people who use it.",
  },
];

export function Journey() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const leave = (event: FocusEvent<HTMLOListElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
  };

  return (
    <section aria-labelledby="journey-title" className="grain overflow-hidden border-y border-line py-16 md:py-24">
      <div className={`${wrap} grid items-center gap-10 lg:grid-cols-[2fr_3fr] lg:gap-14`}>
        <Reveal>
          <p className="eyebrow">My journey</p>
          <h2 id="journey-title" className="mt-4 flex items-center gap-[.28em] text-[clamp(1.5rem,7vw,3rem)] leading-tight font-semibold tracking-tight lg:text-[clamp(1.5rem,2.95vw,2.85rem)]">
            Pekanbaru <PiArrowRight className="shrink-0 text-[.72em] text-sea" aria-label="to" /> Jakarta
          </h2>
          <ol className="mt-9 ml-1">
            {CHAPTERS.map(({ years, title, body }, index) => (
              <li key={years} className="relative pl-6 not-last:pb-7 not-last:before:absolute not-last:before:inset-y-2 not-last:before:left-0 not-last:before:-mb-4 not-last:before:w-px not-last:before:bg-line">
                <span aria-hidden="true" className="absolute top-1.5 -left-1 size-[9px] rounded-full bg-sea ring-4 ring-paper" />
                <p className="font-mono text-xs text-sea">{years}</p>
                <h3 className="mt-1.5 text-lg leading-snug font-semibold tracking-tight">{title}</h3>
                <p className="mt-1 max-w-[46ch] text-[15px] leading-relaxed text-mute">{body}</p>
                {index === CHAPTERS.length - 1 && (
                  <div className="mt-5">
                    <h4 id="work-trips" className="font-mono text-xs text-mute">Work trips</h4>
                    <ol aria-labelledby="work-trips" className="-mx-3 mt-2 grid gap-1" onPointerLeave={() => setActive(null)} onBlur={leave}>
                      {TRIPS.map((trip, n) => {
                        const row = `grid min-h-11 grid-cols-[1.5rem_1fr_auto] items-center gap-x-2 rounded-2xl px-3 py-2 text-left text-[15px] transition-colors ${
                          active === n ? "bg-sea/12" : ""
                        }`;
                        const handlers = { onPointerEnter: () => setActive(n), onFocus: () => setActive(n) };
                        const content = (
                          <>
                            <span className="font-mono text-xs text-sea">{n + 1}</span>
                            <span>
                              <span className="font-medium">{trip.city}</span>
                              {trip.note && <span className="block text-sm text-mute">{trip.when} · {trip.note}</span>}
                            </span>
                            {trip.post && <PiArrowUpRight aria-hidden="true" className="text-sea" />}
                          </>
                        );
                        return (
                          <li key={trip.city}>
                            {trip.post ? (
                              <Link to={`/blog/${trip.post.slug}`} className={`${row} hover:text-sea`} aria-label={`${trip.city}: ${trip.post.title}`} {...handlers}>
                                {content}
                              </Link>
                            ) : (
                              <div className={row} {...handlers}>{content}</div>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="relative min-w-0 pt-10 pb-10" delay={0.1}>
          <div className="relative">
            <ArchipelagoMap className="h-auto w-full touch-pan-y [&>g:first-of-type]:opacity-45">
              <g aria-hidden="true" fill="none" strokeLinecap="round">
                <path d={MOVE} stroke="var(--paper)" strokeWidth={9} />
                <path d={MOVE} stroke="var(--sea)" strokeWidth={4} />
                {TRIPS.map((trip, n) => (
                  <motion.path
                    key={trip.city}
                    d={trip.path}
                    stroke="var(--sea)"
                    strokeWidth={active === n ? 4 : 2.5}
                    initial={reduced ? false : { pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    animate={{ opacity: active === null || active === n ? 1 : 0.3 }}
                    transition={{ pathLength: { duration: 0.9, delay: 0.5 + n * 0.3, ease: "easeInOut" }, opacity: { duration: 0.2 } }}
                  />
                ))}
                {TRIPS.map(({ city, at: [x, y] }, n) => (
                  <circle key={city} cx={x} cy={y} r={active === n ? 9 : 6} fill={active === n ? "var(--sea)" : "var(--paper)"}
                    stroke="var(--sea)" strokeWidth={3} className="transition-[r,fill] duration-200" />
                ))}
                {[PEKANBARU, JAKARTA].map(([x, y]) => (
                  <circle key={x} cx={x} cy={y} r={10} fill="var(--sea)" stroke="var(--paper)" strokeWidth={4} />
                ))}
              </g>
            </ArchipelagoMap>
            <MapLabel at={PEKANBARU} title="Pekanbaru" above />
            <MapLabel at={JAKARTA} title="Jakarta" />
            {active !== null && <TripLabel at={TRIPS[active].at} title={TRIPS[active].city} />}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function MapLabel({ at: [x, y], title, above }: { at: Point; title: string; above?: boolean }) {
  const height = (above ? y : VIEW_H - y) / VIEW_H;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute w-px bg-sea/80 ${above ? "top-0" : "bottom-0"}`}
      style={{ left: `${x / VIEW_W * 100}%`, height: `${height * 100}%` }}
    >
      <span className={`glass sheet absolute -translate-x-1/2 px-3 py-1.5 text-xs font-medium sm:text-sm ${above ? "bottom-full" : "top-full"}`}>{title}</span>
    </div>
  );
}

/** Sits to the right of the stop, so it never lands on Jakarta's label or line. */
function TripLabel({ at: [x, y], title }: { at: Point; title: string }) {
  return (
    <span
      aria-hidden="true"
      className="glass sheet pointer-events-none absolute translate-x-3 -translate-y-1/2 px-3 py-1.5 text-xs font-medium whitespace-nowrap sm:text-sm"
      style={{ left: `${x / VIEW_W * 100}%`, top: `${y / VIEW_H * 100}%` }}
    >
      {title}
    </span>
  );
}
