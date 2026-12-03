import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Where each history entry was last left, so Back returns the reader there. */
const positions = new Map<string, number>();

/**
 * Remembers the scroll position per history entry and restores it on POP.
 * A new navigation starts at the top. The scroll is applied after paint, so
 * lazy routes have laid out before the browser clamps the value.
 */
export function useScrollRestore() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const key = location.key;
  const lastKey = useRef(key);

  useEffect(() => {
    if (lastKey.current !== key) {
      positions.set(lastKey.current, window.scrollY);
      lastKey.current = key;
    }
    const save = () => positions.set(key, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      window.removeEventListener("scroll", save);
      positions.set(key, window.scrollY);
    };
  }, [key]);

  useEffect(() => {
    const target = navigationType === "POP" ? (positions.get(key) ?? 0) : 0;
    if (target === 0) {
      window.scrollTo(0, 0);
      return;
    }
    // Two frames: one for React's commit, one for layout and lazy chunks.
    const id = requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, target)));
    return () => cancelAnimationFrame(id);
  }, [key, navigationType]);
}
