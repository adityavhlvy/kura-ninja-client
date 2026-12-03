import { lazy, Suspense, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion, useScroll } from "framer-motion";
import { Analytics } from "@vercel/analytics/react";
import { Header } from "./layout/Header";
import { Footer } from "./layout/Footer";
import { ease } from "./components/Reveal";
import { useScrollRestore } from "./lib/useScrollRestore";
import { MarkLoader } from "./components/LogoMark";
import Home from "./pages/Home";

const CommandMenu = lazy(() =>
  import("./components/CommandMenu").then((m) => ({ default: m.CommandMenu })),
);

const Work = lazy(() => import("./pages/Work"));
const CaseStudy = lazy(() => import("./pages/CaseStudy"));
const Blog = lazy(() => import("./pages/Blog"));
const Post = lazy(() => import("./pages/Post"));
const About = lazy(() => import("./pages/About"));
const Credentials = lazy(() => import("./pages/Credentials"));
const Contact = lazy(() => import("./pages/Contact"));
const Hire = lazy(() => import("./pages/Hire"));
const Brand = lazy(() => import("./pages/Brand"));
const Tools = lazy(() => import("./pages/Tools"));
const NotFound = lazy(() => import("./pages/NotFound"));

export default function App() {
  const location = useLocation();
  const { scrollYProgress } = useScroll();
  // The QR app's search button hands off to the palette on arrival. This is
  // read during render, not in an effect, so the first paint already has it.
  const wantsPalette = new URLSearchParams(location.search).get("palette") === "open";
  const [commandOpen, setCommandOpen] = useState(wantsPalette);
  useScrollRestore();

  // Strip the hand-off parameter once, after the URL has served its purpose.
  useEffect(() => {
    if (!wantsPalette) return;
    const params = new URLSearchParams(location.search);
    params.delete("palette");
    const next = `${location.pathname}${params.toString() ? `?${params}` : ""}${location.hash}`;
    window.history.replaceState(null, "", next);
  }, [wantsPalette, location.pathname, location.search, location.hash]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        aria-hidden="true"
        style={{ scaleX: scrollYProgress }}
        className="fixed inset-x-0 top-0 z-overlay h-0.5 origin-left bg-sea"
      />
      <a
        href="#main"
        className="fixed top-2 left-2 z-top -translate-y-20 bg-sea px-4 py-2 text-sm text-on-sea focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header onOpenCommand={() => setCommandOpen(true)} />
      {commandOpen && (
        <Suspense fallback={null}>
          <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
        </Suspense>
      )}

      <AnimatePresence mode="wait">
        <motion.main
          id="main"
          key={location.pathname}
          initial={{ opacity: 0, clipPath: "inset(0 0 0 100%)" }}
          animate={{ opacity: 1, clipPath: "inset(0 0 0 0%)" }}
          exit={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
          transition={{ duration: 0.42, ease }}
          className="min-h-dvh"
        >
          <Suspense
            fallback={
              <div className="loader-wait grid min-h-dvh place-items-center" aria-busy="true">
                <MarkLoader className="w-16" label="Loading page" />
              </div>
            }
          >
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/projects" element={<Work />} />
              <Route path="/projects/:slug" element={<CaseStudy />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<Post />} />
              <Route path="/about" element={<About />} />
              <Route path="/certifications" element={<Credentials />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/hire" element={<Hire />} />
              <Route path="/brand" element={<Brand />} />
              <Route path="/tools" element={<Tools />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>

      <Footer />
      <Analytics />
    </MotionConfig>
  );
}
