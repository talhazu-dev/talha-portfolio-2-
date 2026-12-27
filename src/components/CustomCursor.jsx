import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState("");
  const [hovering, setHovering] = useState(false);
  const [hidden, setHidden] = useState(true);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const ringX = useSpring(mouseX, { stiffness: 280, damping: 28, mass: 0.4 });
  const ringY = useSpring(mouseY, { stiffness: 280, damping: 28, mass: 0.4 });

  useEffect(() => {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!canHover) return;

    setEnabled(true);
    document.documentElement.classList.add("has-cursor");

    const onMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setHidden(false);

      const target = e.target.closest("a, button, summary, label, [data-cursor]");
      if (target) {
        setHovering(true);
        setLabel(target.getAttribute("data-cursor") || "");
      } else {
        setHovering(false);
        setLabel("");
      }
    };

    const onLeave = () => setHidden(true);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0"
      style={{ zIndex: "var(--z-cursor)" }}
    >
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
          opacity: hidden || label ? 0 : 1,
          background: "var(--blue)",
        }}
        className="fixed top-0 left-0 h-2 w-2 rounded-full transition-opacity duration-200"
      />

      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
          opacity: hidden ? 0 : 1,
          background: label ? "var(--blue)" : hovering ? "rgba(88, 123, 255, 0.14)" : "transparent",
          borderColor: hovering || label ? "var(--blue)" : "var(--line-strong)",
        }}
        animate={{
          width: label ? 76 : hovering ? 46 : 30,
          height: label ? 32 : hovering ? 46 : 30,
        }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 flex items-center justify-center rounded-full border font-mono text-[10px] uppercase tracking-wider text-white"
      >
        {label}
      </motion.div>
    </div>
  );
}