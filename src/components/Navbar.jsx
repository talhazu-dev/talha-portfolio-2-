import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, Moon, Sun, Volume2, VolumeX, X } from "lucide-react";

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function Navbar({ brand, nav, soundOn, onToggleSound, theme, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.div
        style={{ scaleX, zIndex: "var(--z-wipe)", background: "var(--blue)" }}
        className="no-print fixed top-0 left-0 right-0 h-[2px] origin-left"
      />

      <header
        className="no-print fixed top-0 left-0 right-0 transition-all duration-500"
        style={{
          zIndex: "var(--z-nav)",
          background: scrolled ? "var(--mist)" : "transparent",
          borderBottom: scrolled ? "1px solid var(--line)" : "1px solid transparent",
          backdropFilter: scrolled ? "blur(14px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(14px)" : "none",
        }}
      >
        <div className="site-shell flex items-center justify-between py-4">
          <a
            href="#home"
            data-cursor="Top"
            className="text-[var(--step-0)] font-medium tracking-[-0.02em] text-[var(--fg)]"
          >
            {brand.name}
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-6 xl:flex">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="group flex items-baseline gap-1.5 font-mono text-[var(--step--1)] text-[var(--fg-soft)] transition-colors hover:text-[var(--fg)]"
              >
                <span className="text-[var(--fg-faint)] transition-colors group-hover:text-[var(--accent-ink)]">
                  {item.index}
                </span>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle day and night theme"
              data-cursor={theme === "night" ? "Day" : "Night"}
              className="flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[var(--step--1)] text-[var(--fg-soft)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
            >
              {theme === "night" ? <Sun size={13} /> : <Moon size={13} />}
              <span className="hidden sm:inline">{theme === "night" ? "Day" : "Night"}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label="Toggle ambient sound"
              className="flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[var(--step--1)] text-[var(--fg-soft)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
            >
              {soundOn ? (
                <Volume2 size={13} style={{ color: "var(--accent)" }} />
              ) : (
                <VolumeX size={13} />
              )}
              <span className="hidden md:inline">{soundOn ? "Sound on" : "Sound off"}</span>
            </button>

            <a
              href="#contact"
              data-cursor="Talk"
              className="hidden items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 font-mono text-[var(--step--1)] text-[var(--fg)] transition-colors hover:border-[var(--blue)] sm:flex"
            >
              <span className="relative flex h-2 w-2">
                <span
                  className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70"
                  style={{ background: "var(--blue)" }}
                />
                <span
                  className="relative inline-flex h-2 w-2 rounded-full"
                  style={{ background: "var(--blue)" }}
                />
              </span>
              {brand.availability}
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[var(--step--1)] text-[var(--fg)] xl:hidden"
            >
              <Menu size={14} /> Menu
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="no-print fixed inset-0 flex flex-col justify-between p-[var(--gutter)]"
            style={{
              zIndex: "var(--z-overlay)",
              background: "var(--plate)",
              color: "var(--plate-fg)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[var(--step-0)] font-medium">{brand.name}</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-1.5 rounded-full border border-[var(--plate-line)] px-3.5 py-1.5 font-mono text-[var(--step--1)]"
              >
                <X size={14} /> Close
              </button>
            </div>

            <nav className="flex flex-col">
              {nav.map((item, idx) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  initial={{ y: 28, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 12, opacity: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.5, ease: EASE_OUT }}
                  className="flex items-baseline gap-4 border-b border-[var(--plate-line)] py-3 text-[var(--step-3)] font-light leading-tight tracking-[-0.03em]"
                >
                  <span className="font-mono text-[var(--step--1)]" style={{ color: "var(--blue)" }}>
                    {item.index}
                  </span>
                  <span>{item.label}</span>
                </motion.a>
              ))}
            </nav>

            <div className="flex flex-wrap justify-between gap-2 font-mono text-[var(--step--1)] opacity-70">
              <a href={`mailto:${brand.email}`}>{brand.email}</a>
              <span>{brand.city}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}