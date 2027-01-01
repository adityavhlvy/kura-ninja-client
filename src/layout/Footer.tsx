import { Link } from "react-router-dom";
import { PiArrowUp, PiArrowUpRight } from "react-icons/pi";
import { NAV } from "@/layout/Header";
import { profile } from "@/data/portfolio";
import { LogoMark } from "@/components/LogoMark";
import { wrap } from "@/lib/wrap";

export function Footer() {
  return (
    <footer className="border-t border-line bg-sunk/40">
      <div className={`${wrap} pt-16 pb-8`}>
        <div className="grid grid-cols-2 gap-10 pb-16 md:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="signature"><LogoMark className="w-11" />adityavhlvy</Link>
            <p className="mt-4 max-w-[30ch] text-mute">{profile.philosophy.vibe_quote}</p>
          </div>
          <nav aria-label="All pages" className="grid gap-3 text-sm">
            {NAV.map(item => <Link key={item.to} className="w-fit hover:text-sea" to={item.to}>{item.label}</Link>)}
          </nav>
          <div className="space-y-3 text-sm">
            {profile.contact.socials.map(s => <a href={s.url} key={s.name} className="flex w-fit items-center gap-2 hover:text-sea">{s.name} <PiArrowUpRight /></a>)}
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-line pt-6 text-sm text-mute">
          <span>© {new Date().getFullYear()} {profile.bio.name}. Plates after public domain paintings.</span>
          <a href="#main" className="flex items-center gap-2 whitespace-nowrap hover:text-ink">Back to top <PiArrowUp /></a>
        </div>
      </div>
    </footer>
  );
}
