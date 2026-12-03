import { useEffect, useState } from "react";

/**
 * Returns the id of the section currently crossing the middle of the screen.
 * One observer for the whole page, so the cost does not grow with the number
 * of sections, and no scroll listener is involved.
 *
 * `active` is stored with the key it belongs to. When the key changes the old
 * value simply stops matching, which clears it without a reset effect that
 * would render twice on mount.
 */
export function useActiveSection(ids: string[]) {
  const key = ids.join("|");
  const [state, setState] = useState<{ key: string; active: string | null }>({ key: "", active: null });
  const active = state.key === key ? state.active : null;

  useEffect(() => {
    if (!key) return;
    const order = key.split("|");
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        // Keep the topmost section in document order, not the arrival order.
        const next = order.find((id) => visible.has(id)) ?? null;
        setState((prev) => (prev.key === key && prev.active === next ? prev : { key, active: next }));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const id of order) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [key]);

  return active;
}
