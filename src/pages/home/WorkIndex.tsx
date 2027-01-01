import { Link } from "react-router-dom";
import { PiArrowUpRight } from "react-icons/pi";
import { otherProjects, statusLabel } from "@/data/portfolio";
import { wrap } from "@/lib/wrap";

export function WorkIndex() {
  return (
    <section id="work-index" className={`${wrap} pb-24`}>
      <details data-term="ls ~/work --all" className="leaf padded group !py-0">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-6 text-xl font-medium hover:text-sea md:text-2xl">
          <span>More projects <sup className="ml-2 font-mono text-xs text-sea">{otherProjects.length}</sup></span>
          <span aria-hidden="true" className="text-3xl font-light group-open:rotate-45">+</span>
        </summary>
        <ul>
          {otherProjects.map(project => (
            <li key={project.slug} className="border-t border-line">
              <Link to={`/projects/${project.slug}`} className="grid grid-cols-[1fr_auto] items-center gap-4 py-5 hover:text-sea sm:grid-cols-[1fr_8rem_5rem_auto]">
                <span className="flex items-center gap-5 text-lg">
                  {project.image && <img className="hidden h-14 w-24 rounded-md object-cover md:block" loading="lazy" src={project.image} alt="" />}
                  {project.title}
                </span>
                <span className="hidden text-sm text-mute sm:block">{statusLabel[project.status]}</span>
                <span className="hidden font-mono text-sm text-mute sm:block">{project.date}</span>
                <PiArrowUpRight size={20} />
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
