import { PiArrowUpRight, PiLinkedinLogo } from "react-icons/pi";
import { profile } from "@/data/portfolio";
import { PageIntro } from "@/components/PageIntro";
import { Reveal } from "@/components/Reveal";
import { useTitle } from "@/lib/useTitle";
import { wrap } from "@/lib/wrap";

/** "Pak Aji" reads as A: the honorific is not the person. */
const initial = (name: string) => name.split(" ").at(-1)?.[0] ?? name[0];

export default function Thanks() {
  useTitle("Thank you");
  const { thanks } = profile;

  return (
    <>
      <PageIntro kicker="Thank you" title="The people who taught me the work" lede={thanks.intro} />
      <div className={`${wrap} space-y-14 pb-28 md:space-y-20 md:pb-40`}>
        {thanks.groups.map((group, i) => (
          <section key={group.context} aria-labelledby={`thanks-${i}`}
            className="grid items-start gap-6 border-t border-line pt-8 lg:grid-cols-[1fr_2.6fr] lg:gap-[6%]">
            <Reveal>
              <p className="font-mono text-xs text-sea">{String(i + 1).padStart(2, "0")}</p>
              <h2 id={`thanks-${i}`} className="mt-2 text-xl font-semibold tracking-tight">{group.context}</h2>
            </Reveal>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {group.people.map((person, j) => {
                const card = (
                  <>
                    <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-sea/15 text-lg font-semibold text-sea">
                      {initial(person.name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{person.name}</span>
                      {person.linkedin && (
                        <span className="mt-0.5 flex items-center gap-1.5 text-sm text-mute">
                          <PiLinkedinLogo aria-hidden="true" className="size-4" /> LinkedIn
                        </span>
                      )}
                    </span>
                  </>
                );
                return (
                  <li key={person.name}>
                  <Reveal delay={0.05 + j * 0.05} y={12}>
                    {person.linkedin ? (
                      <a href={person.linkedin} target="_blank" rel="noreferrer" aria-label={`${person.name} on LinkedIn`}
                        className="glass panel group flex items-center gap-4 p-4">
                        {card}
                        <PiArrowUpRight aria-hidden="true" className="size-5 text-sea transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    ) : (
                      <div className="glass panel flex items-center gap-4 p-4">{card}</div>
                    )}
                  </Reveal>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
