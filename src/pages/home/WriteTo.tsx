import { Link } from "react-router-dom";
import { PiArrowUpRight, PiCopy } from "react-icons/pi";
import { Toast, useCopy } from "@adityavhlvy/design-system";
import { profile } from "@/data/portfolio";
import { wrap } from "@/lib/wrap";

export function WriteTo() {
  const { email } = profile.contact;
  const { state, copy } = useCopy();
  return (
    <section aria-labelledby="write" className={`${wrap} closing py-24 md:py-36`}>
      <p className="eyebrow">Contact</p>
      <h2 id="write" className="chapter mt-6">Let’s work <em className="editorial text-sea">together.</em></h2>
      <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a className="text-[clamp(1rem,3vw,2rem)] hover:text-sea" href={`mailto:${email}`}>{email}</a>
        <button className="glass grid size-11 place-items-center hover:text-sea" type="button" aria-label="Copy email address" onClick={() => copy(email)}><PiCopy size={20} /></button>
      </div>
      <Link to="/hire" className="glass luminous moon-link mt-9">Send a project brief <PiArrowUpRight /></Link>
      <Toast message={state === "copied" ? "Address copied" : state === "failed" ? "Select the address to copy it manually" : null} />
    </section>
  );
}
