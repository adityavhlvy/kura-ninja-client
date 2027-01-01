import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { getProject, profile, shortTitle } from "@/data/portfolio";
import { services } from "@/data/services";
import { buttonClass, chipClass, fieldClass } from "@/components/button";
import { PageIntro } from "@/components/PageIntro";
import { Roll } from "@/components/Roll";
import { useTitle } from "@/lib/useTitle";
import { wrap } from "@/lib/wrap";

/** Builds the email the visitor sends; exported so the self-check below can test it. */
export function brief(f: { name: string; kinds: string[]; message: string }) {
  const subject = `Project inquiry: ${f.kinds.join(", ") || "General"}`;
  const body = `Name: ${f.name}\nService: ${f.kinds.join(", ") || "Not sure"}\n\n${f.message}`;
  return `mailto:${profile.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function Brief() {
  const [kinds, setKinds] = useState<string[]>([]);
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    window.location.href = brief({ name: get("name"), kinds, message: get("message") });
    setSent(true);
  };

  return (
    <form onSubmit={submit} className="grid min-w-0 gap-9">
      <fieldset className="min-w-0">
        <legend className="brief-step">what do you need?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {services.map(({ title }) => {
            const on = kinds.includes(title);
            return (
              <label key={title} className={chipClass(on)}>
                <input type="checkbox" checked={on} className="sr-only"
                  onChange={() => setKinds(on ? kinds.filter((k) => k !== title) : [...kinds, title])} />
                {title}
              </label>
            );
          })}
        </div>
      </fieldset>
      <label>
        <span className="brief-step">what is slow or painful today?</span>
        <textarea name="message" required rows={4} maxLength={1500}
          placeholder="Example: our team copies shipment data into spreadsheets every morning."
          className={`${fieldClass} mt-3 h-auto min-h-32 resize-y py-3 leading-relaxed`} />
      </label>
      <label>
        <span className="brief-step">who is asking?</span>
        <input name="name" required autoComplete="name" maxLength={80} placeholder="Your name" className={`${fieldClass} mt-3`} />
      </label>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button type="submit" className={buttonClass("primary")}>
          <Roll>Write the email</Roll>
        </button>
        <p role="status" className="text-sm leading-relaxed text-mute">
          {sent
            ? `Your mail app should be open. If not, write to ${profile.contact.email}.`
            : "It opens in your mail app. Nothing is stored on this site."}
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
        title="Work with me"
        lede="I take on freelance work alongside my role at Pupuk Indonesia: AI agents, maps, and full-stack apps. Pricing depends on scope, so tell me about the project and we start from there."
        aside={<Availability />}
      />

      <section aria-labelledby="services-title" className={`${wrap} pb-20`}>
        <h2 id="services-title" className="text-2xl font-semibold md:text-3xl mb-6">Services</h2>
        <ul className="grid gap-6 lg:grid-cols-3">
          {services.map((s) => {
            const proof = getProject(s.proof);
            return (
              <li key={s.id} className="leaf">
                <div className="flex h-full flex-col gap-5 p-6 md:p-8">
                  <div>
                    <h3 className="text-2xl font-semibold text-balance">{s.title}</h3>
                  </div>
                  <div className="flex-1">
                    <p className="max-w-[50ch] leading-7">{s.pitch}</p>
                    {proof && (
                      <Link to={`/projects/${proof.slug}`} className="group mt-4 inline-flex py-2 font-medium text-sea">
                        <Roll>{`See it in ${shortTitle(proof)}`}</Roll>
                      </Link>
                    )}
                  </div>
                  <ul className="space-y-3 border-t border-line pt-5 text-sm leading-6 text-mute">
                    {s.includes.map((x) => (
                      <li key={x} className="flex gap-3 before:mt-3 before:h-px before:w-4 before:shrink-0 before:bg-sea">{x}</li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="brief-title" className={`${wrap} pb-20`}>
        <div className="leaf padded grid items-start gap-10 lg:grid-cols-[1fr_2fr] lg:gap-14">
          <div>
            <h2 id="brief-title" className="text-3xl font-semibold md:text-4xl">Tell me the problem</h2>
            <p className="mt-5 max-w-[42ch] leading-7 text-mute">
              You do not need a specification. Describe the work that wastes your time, and I reply within two working
              days with questions or a rough plan. Other ways to reach me are on the{" "}
              <Link to="/contact" className="text-sea underline underline-offset-4">
                contact page
              </Link>
              .
            </p>
          </div>
          <div className="min-w-0">
            <Brief />
          </div>
        </div>
      </section>
    </>
  );
}