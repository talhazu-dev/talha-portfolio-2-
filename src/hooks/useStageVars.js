import { useEffect } from "react";

export function useStageVars() {
  useEffect(() => {
    const root = document.documentElement;
    let targetPx = 0.5;
    let targetPy = 0.35;
    let px = 0.5;
    let py = 0.35;
    let rafId;

    const updateProgress = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / max));
      root.style.setProperty("--progress", progress.toFixed(3));
    };

    const onPointerMove = (e) => {
      targetPx = Math.min(1, Math.max(0, e.clientX / window.innerWidth));
      targetPy = Math.min(1, Math.max(0, e.clientY / window.innerHeight));
    };

    const tick = () => {
      px += (targetPx - px) * 0.08;
      py += (targetPy - py) * 0.08;
      root.style.setProperty("--px", px.toFixed(3));
      root.style.setProperty("--py", py.toFixed(3));
      rafId = requestAnimationFrame(tick);
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);
}