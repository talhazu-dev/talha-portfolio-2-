import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const ringFillRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Sirf mouse/desktop devices par active rahega (mobile touch par nahi)
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!mq.matches) return;

    setEnabled(true);
    document.documentElement.classList.add("tz-custom-cursor");

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let ringScale = 1;
    let dotScale = 1;
    let visible = false;
    let hoveringInteractive = false;
    let pressed = false;
    let rafId = 0;

    const interactiveSelector =
      "a, button, [role='button'], input, textarea, select, label, summary";

    const updateInteractive = (target) => {
      if (target && typeof target.closest === "function") {
        hoveringInteractive = Boolean(target.closest(interactiveSelector));
      } else {
        hoveringInteractive = false;
      }
    };

    const onMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        ringX = targetX;
        ringY = targetY;
      }
      updateInteractive(e.target);
    };

    const onDown = (e) => {
      pressed = true;
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      updateInteractive(e.target);
    };

    const onUp = () => {
      pressed = false;
    };

    const onLeave = () => {
      visible = false;
    };

    const onEnter = () => {
      visible = true;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);
    window.addEventListener("blur", onLeave);

    const render = () => {
      rafId = requestAnimationFrame(render);

      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;

      // Tom/Jerry hover ko auto-detect karta hai (CorridorWorld3D.jsx ko edit nahi karna padega)
      const hoveringMascot = document.body.style.cursor === "pointer";
      const active = hoveringInteractive || hoveringMascot;

      const targetRingScale = pressed ? 0.72 : hoveringMascot ? 1.52 : active ? 1.35 : 1;
      const targetDotScale = pressed ? 0.65 : active ? 1.35 : 1;
      ringScale += (targetRingScale - ringScale) * 0.2;
      dotScale += (targetDotScale - dotScale) * 0.22;

      const dotEl = dotRef.current;
      const ringEl = ringRef.current;
      const ringFillEl = ringFillRef.current;

      if (dotEl) {
        dotEl.style.opacity = visible ? "1" : "0";
        dotEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${dotScale})`;
      }

      if (ringEl && ringFillEl) {
        ringEl.style.opacity = visible ? "1" : "0";
        ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${ringScale})`;
        ringFillEl.style.opacity = hoveringMascot ? "0.32" : active ? "0.24" : "0.11";
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove("tz-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <style>{`
        @media screen and (hover: hover) and (pointer: fine) {
          html.tz-custom-cursor,
          html.tz-custom-cursor body,
          html.tz-custom-cursor * {
            cursor: none !important;
          }
        }
        @keyframes tz-cursor-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Outer trailing colorful gradient ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="no-print"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "38px",
          height: "38px",
          borderRadius: "9999px",
          pointerEvents: "none",
          zIndex: 9998,
          opacity: 0,
          willChange: "transform, opacity",
          transition: "opacity 0.18s ease",
          filter: "drop-shadow(0 0 10px rgba(88, 123, 255, 0.55))",
        }}
      >
        <div
          ref={ringFillRef}
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(88,123,255,0.9) 0%, rgba(255,107,157,0.7) 55%, rgba(255,201,138,0.45) 100%)",
            opacity: 0.11,
            transition: "opacity 0.2s ease",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "9999px",
            background:
              "conic-gradient(from 0deg, #587bff, #38bdf8, #a855f7, #ff6b9d, #ffc98a, #587bff)",
            WebkitMask:
              "radial-gradient(farthest-side, transparent calc(100% - 2.6px), #000 calc(100% - 2.1px))",
            mask:
              "radial-gradient(farthest-side, transparent calc(100% - 2.6px), #000 calc(100% - 2.1px))",
            animation: "tz-cursor-spin 3s linear infinite",
          }}
        />
      </div>

      {/* Inner instant colorful dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="no-print"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "10px",
          height: "10px",
          borderRadius: "9999px",
          pointerEvents: "none",
          zIndex: 9999,
          opacity: 0,
          willChange: "transform, opacity",
          background: "linear-gradient(135deg, #587bff 0%, #ff6b9d 55%, #ffc98a 100%)",
          boxShadow: "0 0 12px rgba(255, 107, 157, 0.7), 0 0 4px rgba(255, 255, 255, 0.9)",
          border: "1.5px solid rgba(255, 255, 255, 0.85)",
          transition: "opacity 0.16s ease",
        }}
      />
    </>
  );
}