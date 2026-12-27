import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function Preloader({ name, onDone }) {
  const [pct, setPct] = useState(0);
  const [visible, setVisible] = useState(true);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setVisible(false);
      onDoneRef.current?.();
      return;
    }

    const start = performance.now();
    const duration = 950;
    let rafId;
    let timerId;

    const frame = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setPct(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        timerId = setTimeout(() => {
          setVisible(false);
          onDoneRef.current?.();
        }, 160);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.85, ease: EASE_OUT }}
          className="no-print fixed inset-0 flex flex-col justify-between p-[var(--gutter)]"
          style={{
            zIndex: "var(--z-preloader)",
            background: "var(--plate)",
            color: "var(--plate-fg)",
          }}
        >
          <div className="flex items-center justify-between font-mono text-[var(--step--1)] uppercase tracking-widest opacity-65">
            <span>{name}</span>
            <span>Portfolio / 2026</span>
          </div>

          <div className="flex items-end justify-between gap-6">
            <span className="font-mono text-[var(--step-4)] font-normal leading-none tracking-[-0.04em]">
              {String(pct).padStart(3, "0")}
            </span>
            <div className="mb-3 h-[2px] w-40 overflow-hidden rounded-full bg-white/15 sm:w-64">
              <div
                className="h-full transition-[width] duration-75"
                style={{ width: `${pct}%`, background: "var(--blue)" }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}