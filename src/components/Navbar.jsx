import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun, Volume2, VolumeX, X } from "lucide-react";

const STATION_RANGES = [
  { id: "home", start: 0, end: 0.1 },
  { id: "about", start: 0.1, end: 0.19 },
  { id: "expertise", start: 0.19, end: 0.36 },
  { id: "experience", start: 0.36, end: 0.5 },
  { id: "work", start: 0.5, end: 0.96 },
  { id: "contact", start: 0.96, end: 1.01 },
];

export default function Navbar({
  brand,
  nav = [],
  soundOn = false,
  onToggleSound,
  theme = "paper",
  onToggleTheme,
  progress = 0,
  onJumpTo,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [volume, setVolume] = useState(75);
  const soundWrapRef = useRef(null);
  const isNight = theme === "night";

  const items = useMemo(() => {
    const fallback = [
      { id: "home", num: "01", label: "Home", href: "#home" },
      { id: "about", num: "02", label: "About", href: "#about" },
      { id: "expertise", num: "03", label: "Expertise", href: "#expertise" },
      { id: "experience", num: "04", label: "Experience", href: "#experience" },
      { id: "work", num: "05", label: "Work", href: "#work" },
      { id: "contact", num: "06", label: "Contact", href: "#contact" },
    ];
    const source = Array.isArray(nav) && nav.length ? nav : fallback;
    return source.map((item, i) => {
      const href = item.href || (item.id ? `#${item.id}` : `#${fallback[i]?.id || "home"}`);
      const id = (item.id || href.replace("#", "") || fallback[i]?.id || "").toLowerCase();
      return {
        id,
        num: item.num || String(i + 1).padStart(2, "0"),
        label: item.label || item.title || fallback[i]?.label || `0${i + 1}`,
        href,
      };
    });
  }, [nav]);

  const activeId = useMemo(() => {
    const hit = STATION_RANGES.find((s) => progress >= s.start && progress < s.end);
    return hit ? hit.id : "home";
  }, [progress]);

  useEffect(() => {
    if (!soundOn) setVolumeOpen(false);
  }, [soundOn]);

  // Close volume popover on outside click, Escape, or page scroll
  useEffect(() => {
    if (!volumeOpen) return;

    const handlePointerDown = (e) => {
      if (soundWrapRef.current && !soundWrapRef.current.contains(e.target)) {
        setVolumeOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setVolumeOpen(false);
    };
    const handleScroll = () => setVolumeOpen(false);

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [volumeOpen]);

  const handleJump = (e, href) => {
    if (e) e.preventDefault();
    setMenuOpen(false);
    setVolumeOpen(false);
    if (typeof onJumpTo === "function") onJumpTo(href);
  };

  const handleVolumeChange = (nextVal) => {
    const v = Number(nextVal);
    setVolume(v);
    window.dispatchEvent(new CustomEvent("tz-ambient-volume", { detail: v / 100 }));
  };

  const handleSoundClick = () => {
    if (typeof onToggleSound === "function") onToggleSound();
    if (!soundOn) {
      setVolumeOpen(true);
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("tz-ambient-volume", { detail: volume / 100 }));
      }, 40);
    } else {
      setVolumeOpen(false);
    }
  };

  const palette = isNight
    ? {
        shell: "rgba(9, 13, 24, 0.72)",
        border: "rgba(255, 255, 255, 0.14)",
        shadow: "0 18px 48px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.10)",
        fg: "#f4f6fb",
        fgMuted: "rgba(226, 232, 240, 0.74)",
        pillActiveBg: "rgba(255, 255, 255, 0.14)",
        pillHoverBg: "rgba(255, 255, 255, 0.08)",
        chipBg: "rgba(255, 255, 255, 0.07)",
        chipBorder: "rgba(255, 255, 255, 0.15)",
        ctaBg: "#f5f7ff",
        ctaFg: "#0b1222",
      }
    : {
        shell: "rgba(255, 255, 255, 0.78)",
        border: "rgba(15, 23, 42, 0.12)",
        shadow: "0 14px 40px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
        fg: "#0f172a",
        fgMuted: "rgba(15, 23, 42, 0.68)",
        pillActiveBg: "rgba(15, 23, 42, 0.09)",
        pillHoverBg: "rgba(15, 23, 42, 0.05)",
        chipBg: "rgba(15, 23, 42, 0.05)",
        chipBorder: "rgba(15, 23, 42, 0.12)",
        ctaBg: "#0f172a",
        ctaFg: "#f8fafc",
      };

  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);

  return (
    <>
      <style>{`
        @keyframes tz-eq-bar {
          0%, 100% { transform: scaleY(0.35); }
          50% { transform: scaleY(1); }
        }
        @keyframes tz-pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(1.3); }
        }
      `}</style>

      <header className="no-print pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-2">
          {/* Left Island: Brand Monogram + Live Progress */}
          <a
            href="#home"
            onClick={(e) => handleJump(e, "#home")}
            className="pointer-events-auto flex items-center gap-2.5 rounded-full px-3.5 py-2 transition-transform duration-200 hover:scale-[1.02]"
            style={{
              background: palette.shell,
              border: `1px solid ${palette.border}`,
              boxShadow: palette.shadow,
              backdropFilter: "blur(20px) saturate(160%)",
              WebkitBackdropFilter: "blur(20px) saturate(160%)",
              color: palette.fg,
            }}
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-extrabold tracking-tight text-white"
              style={{
                background: "linear-gradient(135deg, #4f6ef7 0%, #8b5cf6 60%, #f59e0b 100%)",
              }}
            >
              TZ
            </span>
            <span className="hidden text-[13px] font-semibold tracking-[-0.02em] sm:inline">
              {brand?.name || "Talha Zubair"}
            </span>
            <span
              className="rounded-full px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums"
              style={{ background: palette.chipBg, color: palette.fgMuted }}
            >
              {String(pct).padStart(2, "0")}%
            </span>
          </a>

          {/* Center Island: Desktop Floating Station Pills */}
          <nav
            aria-label="Primary navigation"
            className="pointer-events-auto relative hidden items-center gap-1 overflow-hidden rounded-full px-2 py-1.5 lg:flex"
            style={{
              background: palette.shell,
              border: `1px solid ${palette.border}`,
              boxShadow: palette.shadow,
              backdropFilter: "blur(22px) saturate(170%)",
              WebkitBackdropFilter: "blur(22px) saturate(170%)",
            }}
          >
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleJump(e, item.href)}
                  className="relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium tracking-[-0.01em] transition-all duration-200"
                  style={{
                    color: isActive ? palette.fg : palette.fgMuted,
                    background: isActive ? palette.pillActiveBg : "transparent",
                  }}
                >
                  <span className="font-mono text-[10px] opacity-65">{item.num}</span>
                  <span>{item.label}</span>
                </a>
              );
            })}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 bottom-0 h-[2px] overflow-hidden rounded-full"
              style={{ background: isNight ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)" }}
            >
              <div
                className="h-full rounded-full transition-[width] duration-150"
                style={{
                  width: `${pct}%`,
                  background: "linear-gradient(90deg, #4f6ef7, #38bdf8, #f59e0b)",
                }}
              />
            </div>
          </nav>

          {/* Right Island: Sound + Theme + Status CTA */}
          <div className="pointer-events-auto relative flex items-center gap-1.5">
            {/* Sound Toggle with Auto-Closing Hover/Click Popover */}
            <div
              ref={soundWrapRef}
              className="relative"
              onMouseEnter={() => {
                if (soundOn) setVolumeOpen(true);
              }}
              onMouseLeave={() => setVolumeOpen(false)}
            >
              <button
                type="button"
                onClick={handleSoundClick}
                aria-label={soundOn ? "Mute ambient sound" : "Turn on ambient sound"}
                className="flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-medium transition-all duration-200 hover:scale-[1.02]"
                style={{
                  background: palette.shell,
                  border: `1px solid ${soundOn ? "rgba(79,110,247,0.55)" : palette.border}`,
                  boxShadow: palette.shadow,
                  backdropFilter: "blur(20px) saturate(160%)",
                  WebkitBackdropFilter: "blur(20px) saturate(160%)",
                  color: palette.fg,
                }}
              >
                {soundOn ? (
                  <>
                    <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                      {[0, 0.2, 0.4].map((delay, idx) => (
                        <span
                          key={idx}
                          className="w-[2.5px] rounded-full"
                          style={{
                            height: "12px",
                            transformOrigin: "bottom",
                            background: isNight ? "#93c5fd" : "#4f6ef7",
                            animation: `tz-eq-bar 0.85s ease-in-out ${delay}s infinite`,
                          }}
                        />
                      ))}
                    </span>
                    <Volume2 size={14} className="hidden sm:inline" />
                    <span className="hidden sm:inline">On</span>
                  </>
                ) : (
                  <>
                    <VolumeX size={14} style={{ opacity: 0.7 }} />
                    <span className="hidden sm:inline" style={{ color: palette.fgMuted }}>
                      Sound
                    </span>
                  </>
                )}
              </button>

              {soundOn && volumeOpen && (
                <div className="absolute right-0 top-full pt-2">
                  <div
                    className="flex w-48 items-center gap-2.5 rounded-2xl px-3.5 py-2.5"
                    style={{
                      background: palette.shell,
                      border: `1px solid ${palette.border}`,
                      boxShadow: palette.shadow,
                      backdropFilter: "blur(22px) saturate(160%)",
                      WebkitBackdropFilter: "blur(22px) saturate(160%)",
                      color: palette.fg,
                    }}
                  >
                    <span className="font-mono text-[10px] uppercase tracking-wider opacity-70">
                      Vol
                    </span>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      value={volume}
                      onChange={(e) => handleVolumeChange(e.target.value)}
                      className="h-1 flex-1 cursor-pointer accent-[#4f6ef7]"
                    />
                    <span className="w-7 text-right font-mono text-[10px] tabular-nums">
                      {volume}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle color theme"
              className="flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 hover:scale-[1.04]"
              style={{
                background: palette.shell,
                border: `1px solid ${palette.border}`,
                boxShadow: palette.shadow,
                backdropFilter: "blur(20px) saturate(160%)",
                WebkitBackdropFilter: "blur(20px) saturate(160%)",
                color: palette.fg,
              }}
            >
              {isNight ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {/* Availability CTA */}
            <a
              href="#contact"
              onClick={(e) => handleJump(e, "#contact")}
              className="hidden h-10 items-center gap-2 rounded-full px-4 text-[12px] font-semibold tracking-[-0.01em] transition-all duration-200 hover:scale-[1.02] sm:flex"
              style={{
                background: palette.ctaBg,
                color: palette.ctaFg,
                boxShadow: "0 10px 26px rgba(15, 23, 42, 0.25)",
              }}
            >
              <span
                className="h-2 w-2 rounded-full bg-emerald-400"
                style={{ animation: "tz-pulse-dot 2s ease-in-out infinite" }}
              />
              <span>Open to work</span>
              <ArrowUpRight size={13} />
            </a>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-full lg:hidden"
              style={{
                background: palette.shell,
                border: `1px solid ${palette.border}`,
                boxShadow: palette.shadow,
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                color: palette.fg,
              }}
            >
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {/* Mobile Floating Drawer */}
        {menuOpen && (
          <div
            className="pointer-events-auto mx-auto mt-2.5 max-w-sm rounded-3xl p-3 lg:hidden"
            style={{
              background: palette.shell,
              border: `1px solid ${palette.border}`,
              boxShadow: palette.shadow,
              backdropFilter: "blur(24px) saturate(160%)",
              WebkitBackdropFilter: "blur(24px) saturate(160%)",
            }}
          >
            <div className="grid gap-1">
              {items.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleJump(e, item.href)}
                    className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-[13px] font-medium"
                    style={{
                      background: isActive ? palette.pillActiveBg : "transparent",
                      color: isActive ? palette.fg : palette.fgMuted,
                    }}
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-[11px] opacity-60">{item.num}</span>
                      {item.label}
                    </span>
                    <ArrowUpRight size={13} className="opacity-50" />
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </header>
    </>
  );
}