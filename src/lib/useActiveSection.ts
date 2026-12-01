import { useEffect, useState } from "react";

/**
 * Returns the id of the section currently crossing the middle of the screen.
 * One observer for the whole page, so the cost does not grow with the number
 * of sections, and no scroll listener is involved.
 */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");

  useEffect(() => {
    if (!ids.length) {
      setActive(null);
      return;
    }
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        // Keep the topmost section in document order, not the arrival order.
        setActive(ids.find((id) => visible.has(id)) ?? active);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
    // `key` stands in for the array, so a fresh literal each render is fine.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return active;
}
