import { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { portfolioData } from "./data/portfolioData";
import { contentShowcaseItems } from "./data/contentShowcaseData";
import { useAmbientSound } from "./hooks/useAmbientSound";
import { useLenis } from "./hooks/useLenis";
import Preloader from "./components/Preloader";
import CustomCursor from "./components/CustomCursor";
import Navbar from "./components/Navbar";
import CorridorWorld3D from "./components/CorridorWorld3D";
import TunnelHUD from "./components/TunnelHUD";
import CaseStudyModal from "./components/CaseStudyModal";
import ArticleModal from "./components/ArticleModal";
import ContentPageModal from "./components/ContentPageModal";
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
  const [selectedPage, setSelectedPage] = useState(null);
  const [tickleSignal, setTickleSignal] = useState(0);

  const handlePreloaderDone = useCallback(() => setReady(true), []);
  const lenisRef = useLenis(Boolean(selectedCase || selectedArticle || selectedPage));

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

  // Hash-synced modals (#/work/, #/writing/, and #/page/)
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      const allCases = [...portfolioData.work.featured, ...portfolioData.work.more];
      if (hash.startsWith("#/work/")) {
        setSelectedCase(allCases.find((c) => c.slug === hash.replace("#/work/", "")) ?? null);
        setSelectedArticle(null);
        setSelectedPage(null);
      } else if (hash.startsWith("#/writing/")) {
        setSelectedArticle(
          portfolioData.writing.find((a) => a.slug === hash.replace("#/writing/", "")) ?? null
        );
        setSelectedCase(null);
        setSelectedPage(null);
      } else if (hash.startsWith("#/page/")) {
        setSelectedPage(
          contentShowcaseItems.find((p) => p.slug === hash.replace("#/page/", "")) ?? null
        );
        setSelectedCase(null);
        setSelectedArticle(null);
      } else {
        setSelectedCase(null);
        setSelectedArticle(null);
        setSelectedPage(null);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const closeModals = useCallback(() => {
    setSelectedCase(null);
    setSelectedArticle(null);
    setSelectedPage(null);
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

        <CorridorWorld3D
          data={portfolioData}
          progressRef={progressRef}
          activePillarId={activePillarId}
          tickleSignal={tickleSignal}
        />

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

        <TunnelHUD
          data={portfolioData}
          progress={progress}
          ready={ready}
          activePillarId={activePillarId}
          onSelectPillar={setActivePillarId}
          onJumpTo={jumpTo}
          onOpenCase={(p) => (window.location.hash = `#/work/${p.slug}`)}
          onOpenArticle={(a) => (window.location.hash = `#/writing/${a.slug}`)}
          onOpenPage={(item) => (window.location.hash = `#/page/${item.slug}`)}
          onTickleMascot={() => setTickleSignal((n) => n + 1)}
        />

        {/* Synchronized 208 m Scroll Track (Blogs -> Pages Showcase -> Contact) */}
        <div className="no-print relative z-0 h-[1350vh] w-full">
          <div id="home" className="absolute top-[0%] h-[7%] w-full" />
          <div id="about" className="absolute top-[11%] h-[7%] w-full" />
          <div id="expertise" className="absolute top-[20%] h-[13%] w-full" />
          <div id="experience" className="absolute top-[34%] h-[15%] w-full" />
          <div id="work" className="absolute top-[52%] h-[28%] w-full" />
          <div id="journal" className="absolute top-[81%] h-[4%] w-full" />
          <div id="pages" className="absolute top-[86%] h-[4%] w-full" />
          <div id="contact" className="absolute top-[92%] h-[8%] w-full" />
        </div>

        <CaseStudyModal project={selectedCase} onClose={closeModals} />
        <ArticleModal article={selectedArticle} onClose={closeModals} />
        <ContentPageModal page={selectedPage} onClose={closeModals} />
        <PrintableResume data={portfolioData} />
      </div>
    </MotionConfig>
  );
}