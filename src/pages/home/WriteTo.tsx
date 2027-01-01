import { Link } from "react-router-dom";
import { PiArrowUpRight, PiCopy } from "react-icons/pi";
import { Toast, useCopy } from "@adityavhlvy/design-system";
import { profile } from "@/data/portfolio";
import { wrap } from "@/lib/wrap";

export function WriteTo() {
  const { email } = profile.contact;
  const { state, copy } = useCopy();
  return (
    <section aria-labelledby="write" className={`${wrap} py-16 md:py-24`}>
      <div data-term="./contact.sh" className="leaf padded">
      <h2 id="write" className="text-2xl font-semibold md:text-3xl">Have a project in mind?</h2>
      <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a className="text-lg hover:text-sea" href={`mailto:${email}`}>{email}</a>
        <button className="glass grid size-11 place-items-center hover:text-sea" type="button" aria-label="Copy email address" onClick={() => copy(email)}><PiCopy size={20} /></button>
      </div>
      <Link to="/hire" className="link mt-6 inline-flex items-center gap-2 py-2">Send a project brief <PiArrowUpRight /></Link>
      <Toast message={state === "copied" ? "Address copied" : state === "failed" ? "Select the address to copy it manually" : null} />
      </div>
    </section>
  );
}
