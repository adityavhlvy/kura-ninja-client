import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { getProject, profile, shortTitle } from "@/data/portfolio";
import { budgets, services, timelines } from "@/data/services";
import { buttonClass, chipClass, fieldClass } from "@/components/button";
import { PageIntro } from "@/components/PageIntro";
import { Reveal } from "@/components/Reveal";
import { Roll } from "@/components/Roll";
import { useTitle } from "@/lib/useTitle";
import { wrap } from "@/lib/wrap";

/** Builds the email the visitor sends; exported so the self-check below can test it. */
export function brief(f: { name: string; company: string; kinds: string[]; budget: string; timeline: string; message: string }) {
  const subject = `Project inquiry: ${f.kinds.join(", ") || "General"}${f.company ? ` (${f.company})` : ""}`;
  const body = [
    `Name: ${f.name}`,
    f.company ? `Company: ${f.company}` : "",
    `Service: ${f.kinds.join(", ") || "Not sure"}`,
    `Budget: ${f.budget}`,
    `Timeline: ${f.timeline}`,
    f.message,
  ]
    .filter((l) => l !== "")
    .join("\n")
    .replace("Timeline: " + f.timeline + "\n", "Timeline: " + f.timeline + "\n\n");
  return `mailto:${profile.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function Choices({ legend, name, options, value, onChange, multi }: {
  legend: string;
  name: string;
  options: readonly string[];
  value: string[];
  onChange: (v: string[]) => void;
  multi?: boolean;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-medium text-ink">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <label key={o} className={chipClass(on)}>
              <input
                type={multi ? "checkbox" : "radio"}
                name={name}
                value={o}
                required={!multi && value.length === 0}
                checked={on}
                onChange={() => onChange(multi ? (on ? value.filter((x) => x !== o) : [...value, o]) : [o])}
                className="sr-only"
              />
              {o}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function Brief() {
  const [kinds, setKinds] = useState<string[]>([]);
  const [budget, setBudget] = useState<string[]>([]);
  const [timeline, setTimeline] = useState<string[]>([]);
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    window.location.href = brief({
      name: get("name"),
      company: get("company"),
      kinds,
      budget: budget[0],
      timeline: timeline[0],
      message: get("message"),
    });
    setSent(true);
  };

  return (
    <form onSubmit={submit} className="grid min-w-0 gap-10">
      <Choices legend="What do you need? Pick any that apply." name="kind" options={services.map((s) => s.title)} value={kinds} onChange={setKinds} multi />
      <div className="grid gap-6 md:grid-cols-2">
        <label>
          <span className="font-medium text-ink">Your name</span>
          <input name="name" required autoComplete="name" maxLength={80} className={`${fieldClass} mt-2`} />
        </label>
        <label>
          <span className="font-medium text-ink">Company (optional)</span>
          <input name="company" autoComplete="organization" maxLength={80} className={`${fieldClass} mt-2`} />
        </label>
      </div>
      <Choices legend="Budget" name="budget" options={budgets} value={budget} onChange={setBudget} />
      <Choices legend="Timeline" name="timeline" options={timelines} value={timeline} onChange={setTimeline} />
      <label>
        <span className="font-medium text-ink">The project</span>
        <textarea
          name="message"
          required
          rows={5}
          maxLength={1500}
          placeholder="What are you building, who is it for, and what exists already?"
          className={`${fieldClass} mt-2 h-auto min-h-36 resize-y py-3 leading-relaxed`}
        />
      </label>
      <div className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center">
        <button type="submit" className={buttonClass("primary")}>
          <Roll>Open it in my mail app</Roll>
        </button>
        <p role="status" className="text-sm leading-relaxed text-mute">
          {sent
            ? `Your mail app should be open with the brief filled in. If not, write to ${profile.contact.email}.`
            : "Nothing is stored here. The brief goes from your own mail app, and I reply within two working days."}
        </p>
      </div>
    </form>
  );
}

/** The one status badge on the site. It is a claim, so it sits at the title, not in body copy. */
function Availability() {
  return (
    <span className="inline-flex items-center gap-3 text-left font-mono text-xs tracking-wide text-sea">
      <span aria-hidden="true" className="size-2 shrink-0 motion-safe:animate-pulse rounded-full bg-sea" />
      Open for a few side projects
    </span>
  );
}

export default function Hire() {
  useTitle("Hire me");
  return (
    <>
      <PageIntro
        kicker="Hire"
        title="Work with me"
        lede="I take on freelance work alongside my role at Pupuk Indonesia: AI agents, maps, and full-stack apps. Pricing depends on scope, so tell me about the project and we start from there."
        aside={<Availability />}
      />

      <section aria-labelledby="services-title" className={`${wrap} pb-20`}>
        <h2 id="services-title" className="eyebrow mb-6">Services</h2>
        <ul className="divide-y divide-line border-y border-line">
          {services.map((s, i) => {
            const proof = getProject(s.proof);
            return (
              <li key={s.id}>
                <Reveal y={16} className="grid gap-6 py-10 md:grid-cols-12 md:py-14">
                  <div className="flex items-baseline gap-5 md:col-span-5 lg:col-span-4">
                    <span aria-hidden="true" className="editorial text-2xl text-sea">0{i + 1}</span>
                    <h3 className="display text-[clamp(1.75rem,2.6vw,2.75rem)] leading-tight text-balance">{s.title}</h3>
                  </div>
                  <div className="md:col-span-7 lg:col-span-4 lg:pr-6">
                    <p className="max-w-[50ch] leading-7">{s.pitch}</p>
                    {proof && (
                      <Link to={`/projects/${proof.slug}`} className="group mt-4 inline-flex py-2 font-medium text-sea">
                        <Roll>{`See it in ${shortTitle(proof)}`}</Roll>
                      </Link>
                    )}
                  </div>
                  <ul className="space-y-3 text-sm leading-6 text-mute md:col-span-7 md:col-start-6 lg:col-span-4 lg:col-start-9">
                    {s.includes.map((x) => (
                      <li key={x} className="flex gap-3 before:mt-3 before:h-px before:w-4 before:shrink-0 before:bg-sea">{x}</li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="brief-title" className="border-t border-line bg-sunk py-20 md:py-28">
        <div className={`${wrap} grid items-start gap-12 lg:grid-cols-12 lg:gap-6`}>
          <div className="lg:sticky lg:top-28 lg:col-span-4">
            <h2 id="brief-title" className="display text-[clamp(2.5rem,4vw,4rem)] leading-tight">
              Send a <span className="editorial text-sea">brief</span>
            </h2>
            <p className="mt-6 max-w-[42ch] leading-7 text-mute">
              A few quick picks and one paragraph. I read every one and reply with questions or a rough plan. Prefer to just talk? Use any channel on
              the{" "}
              <Link to="/contact" className="text-sea underline underline-offset-4">
                contact page
              </Link>
              .
            </p>
          </div>
          <div className="min-w-0 lg:col-span-7 lg:col-start-6">
            <Brief />
          </div>
        </div>
      </section>
    </>
  );
}
