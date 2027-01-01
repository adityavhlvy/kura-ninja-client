import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link, NavLink, useLocation } from "react-router-dom";
import { NAV as SHELL_NAV, useTheme } from "@adityavhlvy/design-system";
import { PiArrowUpRight, PiCaretDown, PiList, PiMagnifyingGlass, PiMoon, PiSun, PiX } from "react-icons/pi";
import { LogoMark } from "@/components/LogoMark";
import { wrap } from "@/lib/wrap";

/** The shell's pages, plus the thank-you page right after About. */
export const NAV = SHELL_NAV.flatMap((item) => (item.to === "/about" ? [item, { to: "/thanks", label: "Thank you" }] : [item]));
const primary = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Work" },
  { to: "/blog", label: "Blog" },
  { to: "/about", label: "About" },
  { to: "/thanks", label: "Thank you" },
];
const more = NAV.filter(item => !primary.some(link => link.to === item.to) && item.to !== "/contact");

export function Header({ onOpenCommand }: { onOpenCommand: () => void }) {
  // Pages are prerendered without the trailing slash a visitor may type.
  const pathname = useLocation().pathname.replace(/(.)\/$/, "$1");
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 16);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    // layoutRoot: the header is fixed, so the nav lens is measured against it and not
    // against the document. Without it a scroll reset sends the lens across the page.
    <motion.header layoutRoot ref={header} className={`mast ${scrolled || open ? "solid" : ""}`}>
      <div className={`${wrap} mast-row`}>
        <Link to="/" className="signature" aria-label="adityavhlvy, home" onClick={() => setOpen(false)}>
          <LogoMark className="w-11" />adityavhlvy
        </Link>
        <nav aria-label="Primary" className="glass">
          {primary.map(item => <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)}>
            {({ isActive }) => <>
              {isActive && <motion.span aria-hidden="true" className="lens" layoutId="navigation-lens" transition={{ type: "spring", stiffness: 480, damping: 37 }} />}
              <span className="relative">{item.label}</span>
            </>}
          </NavLink>)}
          <div className="relative">
            <button type="button" ref={trigger} aria-expanded={open} aria-controls="more-links" onClick={() => setOpen(!open)}
              className={more.some(item => item.to === pathname) ? "current" : ""}>
              {more.some(item => item.to === pathname) && <motion.span aria-hidden="true" className="lens" layoutId="navigation-lens" />}
              <span className="relative hidden items-center gap-1.5 lg:flex">More <PiCaretDown size={13} /></span>
              <span className="relative lg:hidden"><span className="sr-only">Menu</span>{open ? <PiX size={24} /> : <PiList size={24} />}</span>
            </button>
            <div id="more-links" className="glass sheet" hidden={!open}>
              {[...primary, ...more, { to: "/contact", label: "Contact" }].map(item => (
                <NavLink key={item.to} to={item.to} className={primary.includes(item) ? "lg:hidden" : "block"} onClick={() => setOpen(false)}>{item.label}</NavLink>
              ))}
            </div>
          </div>
        </nav>
        <div className="mast-actions">
          <div className="glass utilities">
          <button type="button" onClick={() => { setOpen(false); onOpenCommand(); }} aria-label="Search pages and projects" title="Search (Ctrl or ⌘ K)"><PiMagnifyingGlass /></button>
          <button type="button" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
            {theme === "dark" ? <PiSun /> : <PiMoon />}
          </button>
          </div>
          <Link to="/contact" className="glass" onClick={() => setOpen(false)}>Contact <PiArrowUpRight /></Link>
        </div>
      </div>
    </motion.header>
  );
}
