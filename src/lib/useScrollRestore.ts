import { useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Where each history entry was last left, so Back returns the reader there. */
const positions = new Map<string, number>();

/**
 * Remembers the scroll position per history entry and puts it back on POP.
 * A new navigation starts at the top.
 *
 * The page does not scroll when the URL changes: the old page is still on
 * screen, fading out, and moving it would make it jump. Call the returned
 * `settle` once the old page is gone (AnimatePresence onExitComplete), when the
 * position can change without anyone seeing it. A navigation that keeps the
 * same route has no fade, so it settles at once.
 */
export function useScrollRestore() {
  const { key, pathname } = useLocation();
  const navigationType = useNavigationType();
  const lastKey = useRef(key);
  const lastPath = useRef(pathname);
  const target = useRef(0);
  const frame = useRef(0);

  const settle = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const top = target.current;
    // "instant" beats the smooth scrolling the home page sets on <html>.
    window.scrollTo({ top, left: 0, behavior: "instant" });
    if (top === 0) return;
    // Two frames: one for React's commit, one for layout and lazy chunks.
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => window.scrollTo({ top, left: 0, behavior: "instant" }));
    });
  }, []);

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
    target.current = navigationType === "POP" ? (positions.get(key) ?? 0) : 0;
    if (lastPath.current === pathname) settle();
    lastPath.current = pathname;
  }, [key, pathname, navigationType, settle]);

  return settle;
}
