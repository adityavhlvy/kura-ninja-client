import { Link, useLocation } from "react-router-dom";
import { Header as ShellHeader, NAV } from "@adityavhlvy/design-system";
import type { RenderLink } from "@adityavhlvy/design-system";
import { useActiveSection } from "@/lib/useActiveSection";

export { NAV };

const renderLink: RenderLink = ({ to, className, children, onClick, ...rest }) => (
  <Link to={to} className={className} onClick={onClick} {...rest}>
    {children}
  </Link>
);

/** Home sections in scroll order, keyed by the id actually rendered on the page. */
const HOME_SECTIONS: Record<string, string> = {
  work: "Three platforms",
  "work-index": "The rest of the work",
  "journey-title": "Path",
  "about-brief-title": "About",
  write: "Contact",
};
const HOME_IDS = Object.keys(HOME_SECTIONS);

export function Header({ onOpenCommand }: { onOpenCommand: () => void }) {
  const { pathname } = useLocation();
  const atHome = pathname === "/";
  const section = useActiveSection(atHome ? HOME_IDS : []);

  return (
    <ShellHeader
      activePath={pathname}
      onSearch={onOpenCommand}
      renderLink={renderLink}
      status={atHome && section ? HOME_SECTIONS[section] : undefined}
    />
  );
}
