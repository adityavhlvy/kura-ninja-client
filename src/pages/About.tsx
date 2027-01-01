import { Link } from "react-router-dom";
import { PiArrowRight } from "react-icons/pi";
import { journey, profile } from "@/data/portfolio";
import { PageIntro } from "@/components/PageIntro";
import { JourneyLegend, JourneyMarker, JourneyTag } from "@/components/JourneyMarker";
import { useTitle } from "@/lib/useTitle";
import { wrap } from "@/lib/wrap";

export default function About() {
  useTitle("About");
  const { bio, skills, philosophy, thanks } = profile;
  const people = thanks.groups.flatMap((group) => group.people.map((person) => person.name));

  return (
    <>
      <PageIntro title="Hi, I am Aditya." />
      <div className={`${wrap} space-y-24 pb-28 md:space-y-36 md:pb-40`}>
        <section aria-label="Biography" className="grid items-start gap-10 md:grid-cols-12 md:gap-6">
          <figure className="relative w-full max-w-sm justify-self-center overflow-hidden rounded-3xl md:sticky md:top-28 md:col-span-5 lg:col-span-4">
            <img
              src={bio.avatar}
              alt={`Portrait of ${bio.name}`}
              width={1024}
              height={1536}
              className="aspect-[4/5] h-auto w-full bg-sunk object-cover object-bottom"
            />
            <figcaption className="glass sheet absolute inset-x-3 bottom-3 flex flex-col gap-0.5 px-5 py-3 text-sm">
              {bio.name}
              <span className="text-xs text-mute">@{bio.alias}</span>
            </figcaption>
          </figure>
          <div className="calm max-w-[68ch] md:col-span-7 lg:col-start-6">
            <div className="prose-body space-y-6 text-[17px] leading-[1.8]">
              {bio.paragraphs.map((p) => <p key={p}>{p}</p>)}
            </div>
            <div>
              <dl className="mt-12 grid gap-8 border-t border-line pt-7 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                <div>
                  <dt className="text-sm text-mute">Now</dt>
                  <dd className="mt-3 leading-relaxed">{bio.current_role_detail}</dd>
                </div>
                <div>
                  <dt className="text-sm text-mute">Studied</dt>
                  <dd className="mt-3 leading-relaxed">{bio.degree_detail}</dd>
                </div>
              </dl>
            </div>
            <div>
              <Link to="/thanks" className="glass panel group mt-10 flex items-center gap-5 p-5 sm:p-6">
                <span className="min-w-0 flex-1">
                  <span className="text-sm text-mute">Thank you</span>
                  <span className="mt-2 block font-medium">The people who taught me the work</span>
                  <span className="mt-1 block text-sm leading-relaxed text-mute">{people.join(", ")}</span>
                </span>
                <PiArrowRight aria-hidden="true" className="size-5 shrink-0 text-sea transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="stack-h" className={spread}>
          <div>
            <h2 id="stack-h" className={heading}>What I work with</h2>
          </div>
          <Ledger rows={skills.map((g) => [g.category, g.items])} />
        </section>

        <section aria-labelledby="journey-h" className={spread}>
          <div className="lg:sticky lg:top-28">
            <div className="space-y-6">
              <h2 id="journey-h" className={heading}>Milestones</h2>
              <JourneyLegend />
            </div>
          </div>
          <ol className="relative ml-2 border-l border-line">
            {[...journey].reverse().map((n) => (
              <li key={n.id} className="relative pb-14 pl-7 sm:pl-12 last:pb-0">
                <JourneyMarker type={n.type} className="absolute top-1 -left-2 size-4 bg-paper" />
                <div>
                  <p className="flex items-center gap-3 font-mono text-xs text-mute">
                    <JourneyTag type={n.type} />
                    {n.details.date}
                  </p>
                  <h3 className="mt-2 text-xl sm:text-2xl font-medium tracking-tight">
                    {n.details.role}
                    <span className="font-normal text-mute">, {n.details.company ?? n.label}</span>
                  </h3>
                  <p className="mt-4 max-w-[62ch] leading-7 text-mute">{n.details.description}</p>
                  <p className="mt-4 text-sm leading-6">
                    <span className="font-medium text-sea">{n.details.highlight}</span>
                    <span className="text-mute">. {n.details.skills.join(", ")}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex items-center gap-6 text-center before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
          <blockquote className="max-w-[30ch] text-2xl font-medium leading-snug">
            {philosophy.vibe_quote}
          </blockquote>
        </div>
      </div>
    </>
  );
}

const spread = "grid items-start gap-10 border-t border-line pt-10 lg:grid-cols-[4fr_7fr] lg:gap-[8%]";
const heading = "text-2xl font-semibold md:text-3xl text-balance";

function Ledger({ rows }: { rows: [string, readonly string[]][] }) {
  return (
    <dl className="divide-y divide-line">
      {rows.map(([label, items]) => (
        <div key={label} className="grid gap-3 py-6 first:pt-0 last:pb-0 sm:grid-cols-[1fr_2.5fr]">
          <dt className="pt-1 font-mono text-xs tracking-wider text-sea uppercase">{label}</dt>
          <dd className="leading-7">{items.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}
