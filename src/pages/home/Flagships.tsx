import { Link } from "react-router-dom";
import { PiArrowRightBold } from "react-icons/pi";
import { flagships, shortTitle } from "@/data/portfolio";
import { buttonClass } from "@/components/button";
import { wrap } from "@/lib/wrap";

const plates: Record<string, { image: string; text: string }> = {
  oxi: { image: "/assets/pinter/galleries/2027-agent-builder-canvas.png", text: "Business teams build their own AI agents on a canvas, without code." },
  "aegis-atlas": { image: "/assets/aegis-atlas/galleries/2027-fertilizer-demand-map.png", text: "Planners change assumptions and see fertilizer demand across 34 provinces." },
  nexus: { image: "/assets/nexus/galleries/2027-vista-route-map.png", text: "Carrier contracts, freight tariffs, and routes, moved out of spreadsheets." },
  "oxi-shell": { image: "/assets/oxi-shell/galleries/2027-welcome.png", text: "A coding agent in the terminal that asks before it edits or runs anything." },
};

export function Flagships() {
  return (
    <section id="work" aria-labelledby="selected" className={`${wrap} selected`}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 id="selected" className="text-2xl font-semibold md:text-3xl">What I have built</h2>
        <Link to="/projects" className={buttonClass("outline")}>All projects <PiArrowRightBold /></Link>
      </div>
      <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2">
        {flagships.map((project) => (
          <li key={project.slug}>
            <Link to={`/projects/${project.slug}`} className="group block">
              <img src={plates[project.slug].image} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-xl border border-line bg-sunk object-cover object-top group-hover:border-sea" />
              <h3 className="mt-4 text-xl font-semibold group-hover:text-sea">{shortTitle(project)}</h3>
              <p className="mt-1 max-w-[52ch] leading-relaxed text-mute">{plates[project.slug].text}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
