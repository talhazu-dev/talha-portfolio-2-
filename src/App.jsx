import { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { portfolioData } from "./data/portfolioData";
import { useAmbientSound } from "./hooks/useAmbientSound";
import { useLenis } from "./hooks/useLenis";
import Preloader from "./components/Preloader";
import CustomCursor from "./components/CustomCursor";
import Navbar from "./components/Navbar";
import CorridorWorld3D from "./components/CorridorWorld3D";
import TunnelHUD from "./components/TunnelHUD";
import CaseStudyModal from "./components/CaseStudyModal";
import ArticleModal from "./components/ArticleModal";
import PrintableResume from "./components/PrintableResume";

export default function App() {
  const { soundOn, toggle: toggleSound } = useAmbientSound();
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const [manualTheme, setManualTheme] = useState(false);
  const [theme, setTheme] = useState("paper");
  const [activePillarId, setActivePillarId] = useState(portfolioData.expertise[0].id);
  const [selectedCase, setSelectedCase] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [tickleSignal, setTickleSignal] = useState(0);

  const handlePreloaderDone = useCallback(() => setReady(true), []);
  const lenisRef = useLenis(Boolean(selectedCase || selectedArticle));

  // Track smooth 0 -> 1 scroll progress along the 208m tunnel rail
  useEffect(() => {
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      progressRef.current = p;
      setProgress(p);
      if (!manualTheme) {
        setTheme(p > 0.49 ? "night" : "paper");
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [manualTheme]);

  useEffect(() => {
    if (theme === "night") {
      document.documentElement.setAttribute("data-theme", "night");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }, [theme]);

  const toggleTheme = () => {
    setManualTheme(true);
    setTheme((prev) => (prev === "night" ? "paper" : "night"));
  };

  // Smooth jump to any station inside the 3D tunnel
  const jumpTo = useCallback(
    (selector) => {
      const el = document.querySelector(selector);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { offset: 0 });
      } else {
        el.scrollIntoView({ behavior: "smooth" });
      }
    },
    [lenisRef]
  );

  // Hash-synced modals
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      const allCases = [...portfolioData.work.featured, ...portfolioData.work.more];
      if (hash.startsWith("#/work/")) {
        setSelectedCase(allCases.find((c) => c.slug === hash.replace("#/work/", "")) ?? null);
        setSelectedArticle(null);
      } else if (hash.startsWith("#/writing/")) {
        setSelectedArticle(
          portfolioData.writing.find((a) => a.slug === hash.replace("#/writing/", "")) ?? null
        );
        setSelectedCase(null);
      } else {
        setSelectedCase(null);
        setSelectedArticle(null);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const closeModals = useCallback(() => {
    setSelectedCase(null);
    setSelectedArticle(null);
    if (window.location.hash.startsWith("#/")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeModals();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeModals]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative">
        <Preloader name={portfolioData.brand.name} onDone={handlePreloaderDone} />
        <CustomCursor />

        {/* Fixed Full-Viewport 3D Corridor Engine */}
        <CorridorWorld3D
          data={portfolioData}
          progressRef={progressRef}
          activePillarId={activePillarId}
          tickleSignal={tickleSignal}
        />

        {/* Fixed Top Pill Navigation */}
        <Navbar
          brand={portfolioData.brand}
          nav={portfolioData.nav}
          soundOn={soundOn}
          onToggleSound={toggleSound}
          theme={theme}
          onToggleTheme={toggleTheme}
          progress={progress}
          onJumpTo={jumpTo}
        />

        {/* Fixed Scroll-Synced HUD Overlays */}
        <TunnelHUD
          data={portfolioData}
          progress={progress}
          ready={ready}
          activePillarId={activePillarId}
          onSelectPillar={setActivePillarId}
          onJumpTo={jumpTo}
          onOpenCase={(p) => (window.location.hash = `#/work/${p.slug}`)}
          onOpenArticle={(a) => (window.location.hash = `#/writing/${a.slug}`)}
          onTickleMascot={() => setTickleSignal((n) => n + 1)}
        />

        {/* Synchronized 208 m Scroll Track Markers */}
        <div className="no-print relative z-0 h-[1200vh] w-full">
          <div id="home" className="absolute top-[0%] h-[8%] w-full" />
          <div id="about" className="absolute top-[11%] h-[7%] w-full" />
          <div id="expertise" className="absolute top-[20%] h-[14%] w-full" />
          <div id="experience" className="absolute top-[37%] h-[14%] w-full" />
          <div id="work" className="absolute top-[51%] h-[41%] w-full" />
          <div id="contact" className="absolute top-[95%] h-[5%] w-full" />
        </div>

        <CaseStudyModal project={selectedCase} onClose={closeModals} />
        <ArticleModal article={selectedArticle} onClose={closeModals} />
        <PrintableResume data={portfolioData} />
      </div>
    </MotionConfig>
  );
}