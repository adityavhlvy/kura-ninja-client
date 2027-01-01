import { Link } from "react-router-dom";
import { PiArrowUpRightBold, PiArrowRightBold } from "react-icons/pi";
import { flagships, shortTitle } from "@/data/portfolio";
import { Reveal } from "@/components/Reveal";
import { buttonClass } from "@/components/button";
import { wrap } from "@/lib/wrap";

const plates: Record<string, { image: string; caption: string }> = {
  oxi: { image: "/assets/pinter/galleries/2027-agent-builder-canvas.png", caption: "AI agent builder" },
  "aegis-atlas": { image: "/assets/aegis-atlas/galleries/2027-fertilizer-demand-map.png", caption: "Geospatial demand planning" },
  nexus: { image: "/assets/nexus/galleries/2027-vista-route-map.png", caption: "Freight & logistics" },
  "oxi-shell": { image: "/assets/oxi-shell/galleries/2027-welcome.png", caption: "Terminal coding agent" },
};

export function Flagships() {
  return (
    <section id="work" aria-labelledby="selected" className={`${wrap} selected`}>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4 md:mb-10">
        <h2 id="selected">Selected <em className="editorial text-sea">work.</em></h2>
        <Link to="/projects" className={buttonClass("outline")}>All projects <PiArrowRightBold /></Link>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {flagships.map((project, index) => (
          <Reveal key={project.slug} delay={index * 0.08}>
          <Link to={`/projects/${project.slug}`} className="plate group relative block overflow-hidden rounded-[28px] border border-line">
            <div className="aspect-[6/5] bg-sunk sm:aspect-video">
              <img src={plates[project.slug].image} alt="" loading="lazy" />
            </div>
            <div className="glass sheet absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 px-5 py-4">
              <div>
                <h3>{shortTitle(project)}</h3>
                <p>{plates[project.slug].caption}</p>
              </div>
              <PiArrowUpRightBold aria-hidden="true" className="shrink-0" />
            </div>
          </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
