import { profile } from "@/data/portfolio";
import { AsciiPlate } from "@/components/AsciiPlate";
import { wrap } from "@/lib/wrap";

const links = ["GitHub", "LinkedIn"];

export function Hero() {
  const { bio, contact } = profile;
  return (
    <section aria-labelledby="identity" className={`${wrap} grid min-h-dvh relative isolate items-center gap-10 pt-28 pb-10 md:grid-cols-[1.4fr_1fr] md:gap-16`}>
        <div className="plate-fade absolute inset-y-0 right-0 -z-10 hidden w-4/5 md:block">
          <AsciiPlate name="venus" focus={0.3} />
        </div>
        <div className="calm">
          <p className="font-mono text-sm text-sea">❯ @adityavhlvy</p>
          <h1 id="identity" className="mt-3 text-[clamp(3rem,7vw,6.5rem)] leading-[.95] font-semibold text-balance">{bio.name}</h1>
          <p className="mt-7 max-w-[46ch] text-lg leading-relaxed md:text-xl">
            I’m a software engineer at Pupuk Indonesia. I build the AI platform business teams use to create their own
            agents, and the maps and logistics systems behind fertilizer distribution.
          </p>
          <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-sm">
            <a className="link py-2" href={`mailto:${contact.email}`}>{contact.email}</a>
            {contact.socials.filter((s) => links.includes(s.name)).map((s) => (
              <a key={s.name} className="link py-2" href={s.url}>{s.name}</a>
            ))}
          </p>
        </div>
        <div data-term="portrait.png" className="leaf w-full max-w-md justify-self-center md:justify-self-end">
          <img src={bio.avatar} alt={`Portrait of ${bio.name}`} width="1024" height="1536" className="aspect-[4/5] w-full object-cover object-[center_55%]" />
        </div>
    </section>
  );
}
