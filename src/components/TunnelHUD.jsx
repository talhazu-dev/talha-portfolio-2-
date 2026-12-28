import { useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  Layers,
  Printer,
  Sparkles,
  Star,
} from "lucide-react";
import { useLocalClock } from "../hooks/useLocalClock";
import { SHOWCASE_TABS, contentShowcaseItems } from "../data/contentShowcaseData";

function zoneOpacity(p, start, fadeIn, fadeOut, end) {
  if (p < start || p > end) return 0;
  if (p < fadeIn) return (p - start) / Math.max(0.001, fadeIn - start);
  if (p > fadeOut) return (end - p) / Math.max(0.001, end - fadeOut);
  return 1;
}

function getZoneLabel(meters) {
  if (meters < 18) return "Plaza";
  if (meters < 39) return "About";
  if (meters < 73) return "Expertise";
  if (meters < 107) return "Hall";
  if (meters < 178) return "Gallery";
  if (meters < 188) return "Journal";
  if (meters < 199) return "Pages";
  return "End";
}

function getShowcaseTheme(category) {
  if (category === "hire") {
    return {
      cardBg:
        "linear-gradient(155deg, rgba(255, 208, 146, 0.12) 0%, rgba(15, 20, 34, 0.94) 58%)",
      border: "rgba(255, 208, 146, 0.28)",
      hoverBorder: "rgba(255, 208, 146, 0.85)",
      accentBar: "linear-gradient(90deg, #f59e0b, #ffd092)",
      badgeBg: "rgba(255, 208, 146, 0.16)",
      badgeBorder: "rgba(255, 208, 146, 0.45)",
      badgeText: "#ffe0b2",
      statBg: "rgba(255, 208, 146, 0.12)",
      statBorder: "rgba(255, 208, 146, 0.34)",
      statText: "#ffe7c2",
      spot: "rgba(255, 208, 146, 0.22)",
      tabActiveBg: "rgba(255, 208, 146, 0.18)",
      tabActiveBorder: "rgba(255, 208, 146, 0.78)",
      tabActiveText: "#ffd8a0",
      arrowHover: "#ffd092",
    };
  }
  if (category === "arabic") {
    return {
      cardBg:
        "linear-gradient(155deg, rgba(56, 189, 248, 0.14) 0%, rgba(10, 22, 38, 0.94) 58%)",
      border: "rgba(56, 189, 248, 0.30)",
      hoverBorder: "rgba(125, 211, 252, 0.88)",
      accentBar: "linear-gradient(90deg, #0ea5e9, #7dd3fc)",
      badgeBg: "rgba(56, 189, 248, 0.18)",
      badgeBorder: "rgba(56, 189, 248, 0.48)",
      badgeText: "#bae6fd",
      statBg: "rgba(56, 189, 248, 0.14)",
      statBorder: "rgba(56, 189, 248, 0.38)",
      statText: "#e0f2fe",
      spot: "rgba(56, 189, 248, 0.24)",
      tabActiveBg: "rgba(56, 189, 248, 0.18)",
      tabActiveBorder: "rgba(125, 211, 252, 0.80)",
      tabActiveText: "#bae6fd",
      arrowHover: "#7dd3fc",
    };
  }
  if (category === "case-studies") {
    return {
      cardBg:
        "linear-gradient(155deg, rgba(52, 211, 153, 0.14) 0%, rgba(10, 25, 29, 0.94) 58%)",
      border: "rgba(52, 211, 153, 0.30)",
      hoverBorder: "rgba(110, 231, 183, 0.88)",
      accentBar: "linear-gradient(90deg, #10b981, #6ee7b7)",
      badgeBg: "rgba(52, 211, 153, 0.18)",
      badgeBorder: "rgba(52, 211, 153, 0.48)",
      badgeText: "#a7f3d0",
      statBg: "rgba(52, 211, 153, 0.13)",
      statBorder: "rgba(52, 211, 153, 0.38)",
      statText: "#d1fae5",
      spot: "rgba(52, 211, 153, 0.22)",
      tabActiveBg: "rgba(52, 211, 153, 0.18)",
      tabActiveBorder: "rgba(110, 231, 183, 0.80)",
      tabActiveText: "#a7f3d0",
      arrowHover: "#6ee7b7",
    };
  }
  if (category === "services") {
    return {
      cardBg:
        "linear-gradient(155deg, rgba(79, 110, 247, 0.16) 0%, rgba(13, 20, 40, 0.94) 58%)",
      border: "rgba(115, 146, 255, 0.32)",
      hoverBorder: "rgba(165, 186, 255, 0.88)",
      accentBar: "linear-gradient(90deg, #4f6ef7, #93adff)",
      badgeBg: "rgba(79, 110, 247, 0.22)",
      badgeBorder: "rgba(115, 146, 255, 0.50)",
      badgeText: "#c7d6ff",
      statBg: "rgba(79, 110, 247, 0.15)",
      statBorder: "rgba(115, 146, 255, 0.38)",
      statText: "#dbe4ff",
      spot: "rgba(99, 129, 255, 0.25)",
      tabActiveBg: "rgba(79, 110, 247, 0.22)",
      tabActiveBorder: "rgba(147, 173, 255, 0.82)",
      tabActiveText: "#c7d6ff",
      arrowHover: "#93adff",
    };
  }
  // "all" tab default
  return {
    tabActiveBg: "linear-gradient(90deg, rgba(79,110,247,0.3), rgba(255,208,146,0.22))",
    tabActiveBorder: "rgba(255, 255, 255, 0.65)",
    tabActiveText: "#ffffff",
  };
}

export default function TunnelHUD({
  data,
  progress,
  ready,
  activePillarId,
  onSelectPillar,
  onJumpTo,
  onOpenCase,
  onOpenArticle,
  onOpenPage,
  onTickleMascot,
}) {
  const { hour, minute, colonVisible } = useLocalClock(data.brand.timezone);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  const totalShowcase = Array.isArray(contentShowcaseItems)
    ? contentShowcaseItems.length
    : 0;
  const filteredPages = Array.isArray(contentShowcaseItems)
    ? activeTab === "all"
      ? contentShowcaseItems
      : contentShowcaseItems.filter((item) => item.category === activeTab)
    : [];

  const meters = Math.round(progress * 208);
  const activePillar =
    data.expertise.find((e) => e.id === activePillarId) ?? data.expertise[0];

  const copyText = async (text, setter) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 1800);
    } catch {
      setter(false);
    }
  };

  // Locked 1:1 with progressToCamZ peaks in CorridorWorld3D.jsx
  const heroOp = ready ? zoneOpacity(progress, 0.0, 0.0, 0.042, 0.068) : 0;
  const aboutOp = zoneOpacity(progress, 0.088, 0.115, 0.155, 0.18);
  const expPillarsOp = zoneOpacity(progress, 0.19, 0.215, 0.305, 0.328);
  const nowOp = zoneOpacity(progress, 0.33, 0.344, 0.4, 0.413);
  const beforeOp = zoneOpacity(progress, 0.412, 0.424, 0.48, 0.492);

  // Active slab index synced directly to camera position
  const activeNowIdx = progress < 0.372 ? 0 : 1;
  const activeBeforeIdx = progress < 0.453 ? 0 : 1;

  const workWindows = [
    [0.525, 0.545, 0.578, 0.595],
    [0.602, 0.62, 0.652, 0.67],
    [0.676, 0.695, 0.725, 0.742],
    [0.748, 0.766, 0.796, 0.812],
  ];

  const moreOp = zoneOpacity(progress, 0.814, 0.826, 0.844, 0.854);
  const writingOp = zoneOpacity(progress, 0.856, 0.868, 0.892, 0.902);
  // Tighter fade-in so 190m (91%) is already 100% crisp full-contrast!
  const pagesOp = zoneOpacity(progress, 0.902, 0.91, 0.95, 0.959);
  const pagesBgOp = Math.min(1, pagesOp * 1.65);
  const contactOp = zoneOpacity(progress, 0.959, 0.97, 1.0, 1.05);

  const journalEntered = writingOp > 0.12;
  const pagesEntered = pagesOp > 0.08;

  const layerStyle = (op) => ({
    opacity: op,
    visibility: op > 0.02 ? "visible" : "hidden",
    pointerEvents: op > 0.35 ? "auto" : "none",
    transition: "opacity 0.16s linear",
  });

  const handleCardSpotlight = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div className="no-print pointer-events-none fixed inset-0 z-20 overflow-hidden">
      <style>{`
        .tz-journal-scroll::-webkit-scrollbar {
          width: 5px;
        }
        .tz-journal-scroll::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 999px;
        }
        .tz-journal-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, rgba(79,110,247,0.9), rgba(56,189,248,0.85), rgba(255,208,146,0.85));
          border-radius: 999px;
        }
        .tz-journal-card {
          position: relative;
          overflow: hidden;
          transition:
            transform 0.72s cubic-bezier(0.16, 1, 0.3, 1),
            opacity 0.58s cubic-bezier(0.16, 1, 0.3, 1),
            border-color 0.25s ease,
            background-color 0.25s ease,
            box-shadow 0.35s ease;
          transform-origin: center bottom;
          will-change: transform, opacity;
        }
        .tz-journal-card::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.3s ease;
          background: radial-gradient(
            260px circle at var(--mx, 50%) var(--my, 50%),
            rgba(115, 146, 255, 0.22),
            rgba(255, 198, 124, 0.08) 40%,
            transparent 72%
          );
        }
        .tz-journal-card:hover::before {
          opacity: 1;
        }

        @keyframes tzShowcaseCardIn {
          0% {
            opacity: 0;
            transform: translate3d(0, 22px, 0) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
        }
        .tz-showcase-card {
          position: relative;
          overflow: hidden;
          border: 1px solid var(--card-border, rgba(255, 255, 255, 0.16));
          background: var(--card-bg, rgba(12, 18, 34, 0.94));
          box-shadow: 0 10px 26px rgba(0, 0, 0, 0.38);
          transition:
            transform 0.28s cubic-bezier(0.16, 1, 0.3, 1),
            border-color 0.24s ease,
            box-shadow 0.28s ease;
          will-change: transform, opacity;
        }
        .tz-showcase-card-in {
          animation: tzShowcaseCardIn 0.52s cubic-bezier(0.16, 1, 0.3, 1) backwards;
        }
        .tz-showcase-card::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.26s ease;
          background: radial-gradient(
            240px circle at var(--mx, 50%) var(--my, 50%),
            var(--spot, rgba(115, 146, 255, 0.24)),
            transparent 70%
          );
        }
        .tz-showcase-card:hover {
          transform: translate3d(0, -3px, 0) scale(1.015);
          border-color: var(--hover-border, rgba(255, 208, 146, 0.8));
          box-shadow:
            0 16px 38px rgba(0, 0, 0, 0.55),
            0 0 24px var(--spot, rgba(79, 110, 247, 0.22));
        }
        .tz-showcase-card:hover::before {
          opacity: 1;
        }
        .tz-showcase-card:hover .tz-showcase-arrow {
          color: var(--arrow-hover, #ffd092);
          border-color: var(--arrow-hover, #ffd092);
          background: rgba(255, 255, 255, 0.12);
          transform: translate(1px, -1px);
        }
      `}</style>

      {/* 01 HOME */}
      <section
        style={layerStyle(heroOp)}
        className="absolute inset-0 flex flex-col justify-between pt-[5.5rem] pb-5 text-white md:pt-[5.75rem]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[44%]"
          style={{
            background:
              "linear-gradient(to bottom, rgba(24,35,52,0.72) 0%, rgba(46,60,78,0.28) 68%, rgba(56,70,88,0) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[25%]"
          style={{
            background:
              "linear-gradient(to top, rgba(13,22,36,0.72) 0%, rgba(24,37,56,0.22) 60%, rgba(24,37,56,0) 100%)",
          }}
        />

        <div className="site-shell relative z-10 flex w-full flex-col justify-between gap-2 lg:flex-row lg:items-start">
          <div className="max-w-2xl">
            <h1 className="text-[clamp(1.42rem,2.45vw,2.4rem)] font-medium leading-[1.04] tracking-[-0.032em] drop-shadow-sm">
              <span className="block text-white">{data.hero.headlineLine1}</span>
              <span className="block text-white/90">{data.hero.headlineLine2}</span>
              <span className="block text-white">{data.hero.headlineLine3}</span>
            </h1>
            <p className="mt-2 max-w-xl text-[clamp(0.76rem,0.86vw,0.88rem)] leading-snug text-white/90 drop-shadow-sm">
              {data.hero.subhead}
            </p>
          </div>

          <div className="flex flex-col items-start gap-1 lg:mt-1 lg:items-end lg:text-right">
            <Star size={14} className="text-white/80" />
            <p className="text-[12.5px] font-medium text-white">{data.hero.badgeTitle}</p>
            <p className="max-w-[240px] text-[11px] leading-snug text-white/85">
              {data.hero.badgeSub}
            </p>
          </div>
        </div>

        <div className="site-shell relative z-10 mt-auto flex w-full flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <ul className="space-y-0.5">
            {data.hero.disciplines.map((d) => (
              <li key={d.label}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPillar(d.tabId);
                    onJumpTo("#expertise");
                  }}
                  className="text-[12px] font-medium text-white/90 transition-colors hover:text-[#8fa6ff]"
                >
                  {d.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-2 gap-x-9 gap-y-2 sm:grid-cols-3 lg:mx-auto">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-wider text-white/60">Role</p>
              <p className="max-w-[220px] text-[12px] font-medium text-white">{data.hero.role}</p>
            </div>
            <div>
              <p className="font-mono text-[9px] uppercase tracking-wider text-white/60">Based in</p>
              <p className="text-[12px] font-medium text-white">{data.brand.city}</p>
            </div>
            <div>
              <p className="font-mono text-[9px] uppercase tracking-wider text-white/60">Local time</p>
              <p className="font-mono text-[12px] font-medium text-white">
                {hour}
                <span className={colonVisible ? "opacity-100" : "opacity-30"}>:</span>
                {minute}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onJumpTo("#about")}
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/90 hover:text-[#ffd092]"
          >
            Scroll
          </button>
        </div>
      </section>

      {/* 02 ABOUT */}
      <section style={layerStyle(aboutOp)} className="absolute inset-0 flex items-center pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[62%]"
          style={{
            background:
              "linear-gradient(to left, rgba(238,242,246,0.92) 0%, rgba(238,242,246,0.62) 65%, rgba(238,242,246,0) 100%)",
          }}
        />
        <div className="site-shell relative z-10 grid w-full lg:grid-cols-12">
          <div className="hidden lg:col-span-5 lg:block" />
          <div className="text-[#08090b] lg:col-span-7 lg:pl-8">
            <h2 className="text-[clamp(1.9rem,4vw,3.45rem)] font-medium leading-[1.06] tracking-[-0.032em]">
              {data.about.headline}
            </h2>
            <p className="mt-5 max-w-2xl text-[clamp(0.95rem,1.15vw,1.08rem)] leading-relaxed text-[#253042]">
              {data.about.bio}
            </p>

            <div className="mt-7 grid grid-cols-2 gap-5 border-t border-black/15 pt-5 sm:grid-cols-4">
              {data.about.stats.map((s) => (
                <div key={s.label}>
                  <p className="text-[clamp(1.5rem,2.5vw,2.2rem)] font-medium tracking-[-0.03em] text-[#08090b]">
                    {s.value}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#455064]">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-black/15 pt-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#5b6577]">
                Worked with
              </p>
              <p className="mt-1.5 text-[14px] font-medium text-[#1b2433]">
                {data.about.workedWith.join(", ")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 03 EXPERTISE */}
      <section style={layerStyle(expPillarsOp)} className="absolute inset-0 flex items-center pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[30%]"
          style={{
            background:
              "linear-gradient(to right, rgba(238,242,246,0.9) 0%, rgba(238,242,246,0.4) 60%, rgba(238,242,246,0) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[32%]"
          style={{
            background:
              "linear-gradient(to left, rgba(238,242,246,0.92) 0%, rgba(238,242,246,0.42) 60%, rgba(238,242,246,0) 100%)",
          }}
        />
        <div className="site-shell relative z-10 flex w-full flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-[290px] text-[#08090b]">
            <h2 className="text-[clamp(1.75rem,3vw,2.55rem)] font-medium leading-[1.06] tracking-[-0.03em]">
              How I deliver results.
            </h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {data.expertise.map((pillar) => {
                const active = pillar.id === activePillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => onSelectPillar(pillar.id)}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                      active
                        ? "bg-[#08090b] text-white"
                        : "border border-black/20 bg-white/80 text-[#1b2433] hover:bg-white"
                    }`}
                  >
                    {pillar.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="max-w-[310px] text-[#08090b] lg:text-right">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#4b566a]">
              {activePillar.technologies.length} technologies
            </p>
            <h3 className="mt-1.5 text-[clamp(1.6rem,2.7vw,2.3rem)] font-medium leading-tight tracking-[-0.025em]">
              {activePillar.title}
            </h3>
            <p className="mt-3 text-[14px] leading-relaxed text-[#253042]">
              {activePillar.summary}
            </p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-wider text-[#3a5fe0]">
              Keep scrolling into hall →
            </p>
          </div>
        </div>
      </section>

      {/* 04 EXPERIENCE — NOW */}
      <section style={layerStyle(nowOp)} className="absolute inset-0 flex items-center pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[44%]"
          style={{
            background:
              "linear-gradient(to right, rgba(238,242,246,0.9) 0%, rgba(238,242,246,0.52) 60%, rgba(238,242,246,0) 100%)",
          }}
        />
        <div className="site-shell relative z-10 w-full">
          <div className="max-w-sm text-[#08090b]">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#3a5fe0]">
              04 / Experience
            </p>
            <h2 className="mt-1 text-[clamp(2.2rem,3.8vw,3.3rem)] font-medium tracking-[-0.03em]">
              Now
            </h2>
            <p className="mt-1 hidden text-[12px] text-[#4b566a] lg:block">
              Synced with the role slab right beside you →
            </p>
            <div className="mt-5 space-y-3.5">
              {data.experience.now.map((item, idx) => {
                const isActive = idx === activeNowIdx;
                return (
                  <div
                    key={item.title}
                    className={`rounded-2xl border p-4 backdrop-blur-md transition-all duration-300 ${
                      isActive
                        ? "border-[#4f6ef7]/55 bg-white/95 shadow-lg lg:translate-x-1"
                        : "border-black/10 bg-white/55 opacity-60 shadow-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#3a5fe0]">
                        0{idx + 1} · {item.tag}
                      </p>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#4f6ef7]" />
                      )}
                    </div>
                    <h3 className="mt-1 text-[19px] font-semibold tracking-[-0.015em]">
                      {item.title}
                    </h3>
                    <p className="font-mono text-[11px] text-[#4b5563]">{item.role}</p>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#253042] lg:hidden">
                      {item.description}
                    </p>
                    {item.linkUrl && (
                      <a
                        href={item.linkUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-1 rounded-full border border-black/20 bg-white px-3.5 py-1 font-mono text-[11px] text-[#08090b] transition-colors hover:border-[#3a5fe0] hover:text-[#3a5fe0]"
                      >
                        {item.linkLabel} <ArrowUpRight size={12} />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 04 EXPERIENCE — BEFORE */}
      <section style={layerStyle(beforeOp)} className="absolute inset-0 flex items-center pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[44%]"
          style={{
            background:
              "linear-gradient(to left, rgba(238,242,246,0.9) 0%, rgba(238,242,246,0.5) 60%, rgba(238,242,246,0) 100%)",
          }}
        />
        <div className="site-shell relative z-10 flex w-full justify-end">
          <div className="max-w-sm text-[#08090b]">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#3a5fe0]">
              04 / Background
            </p>
            <h2 className="mt-1 text-[clamp(2.2rem,3.8vw,3.3rem)] font-medium tracking-[-0.03em]">
              Before
            </h2>
            <p className="mt-1 hidden text-[12px] text-[#4b566a] lg:block">
              ← Synced with the milestone slab on your left
            </p>
            <div className="mt-5 space-y-3.5">
              {data.experience.before.map((item, idx) => {
                const isActive = idx === activeBeforeIdx;
                return (
                  <div
                    key={item.title}
                    className={`rounded-2xl border p-4 backdrop-blur-md transition-all duration-300 ${
                      isActive
                        ? "border-[#4f6ef7]/55 bg-white/95 shadow-lg lg:-translate-x-1"
                        : "border-black/10 bg-white/55 opacity-60 shadow-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#3a5fe0]">
                        0{data.experience.now.length + idx + 1} · {item.tag}
                      </p>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#4f6ef7]" />
                      )}
                    </div>
                    <h3 className="mt-1 text-[19px] font-semibold tracking-[-0.015em]">
                      {item.title}
                    </h3>
                    <p className="font-mono text-[11px] text-[#4b5563]">{item.role}</p>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#253042] lg:hidden">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {data.experience.featuredIn.map((p) => (
                <a
                  key={p.name}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-black/20 bg-white/90 px-3.5 py-1.5 font-mono text-[10px] text-[#08090b] transition-colors hover:border-[#3a5fe0] hover:text-[#3a5fe0]"
                >
                  {p.name} <ArrowUpRight size={11} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 05 SELECTED WORK */}
      {data.work.featured.map((project, idx) => {
        const win = workWindows[idx];
        const op = win ? zoneOpacity(progress, ...win) : 0;
        const alignLeft = idx % 2 === 0;
        return (
          <section
            key={project.slug}
            style={layerStyle(op)}
            className="absolute inset-0 flex items-center pt-20 text-white"
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 w-[44%] ${
                alignLeft ? "left-0" : "right-0"
              }`}
              style={{
                background: alignLeft
                  ? "linear-gradient(to right, rgba(6,11,20,0.92) 0%, rgba(6,11,20,0.52) 60%, rgba(6,11,20,0) 100%)"
                  : "linear-gradient(to left, rgba(6,11,20,0.92) 0%, rgba(6,11,20,0.52) 60%, rgba(6,11,20,0) 100%)",
              }}
            />
            <div
              className={`site-shell relative z-10 flex w-full ${
                alignLeft ? "justify-start" : "justify-end"
              }`}
            >
              <div className="max-w-sm rounded-3xl border border-white/10 bg-[#070d18]/65 p-6 backdrop-blur-md">
                {idx === 0 && (
                  <p className="mb-3 text-[clamp(1.9rem,3.1vw,2.75rem)] font-medium leading-none tracking-[-0.03em] text-white">
                    Selected work.
                  </p>
                )}
                <p className="font-mono text-[11px] text-[#8fa6ff]">
                  #{idx + 1} / {project.domain}
                </p>
                <h3 className="mt-2 text-[clamp(1.55rem,2.6vw,2.3rem)] font-medium leading-tight tracking-[-0.025em]">
                  {project.title}
                </h3>
                <p className="mt-1 font-mono text-[11px] text-white/65">{project.role}</p>
                <p className="mt-3 text-[13.5px] leading-relaxed text-white/85">
                  {project.summary}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.stack.slice(0, 5).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/20 px-2.5 py-0.5 font-mono text-[10px] text-white/85"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onOpenCase(project)}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#f6f5f1] px-4 py-2 font-mono text-[11px] font-medium text-[#08090b] transition-transform hover:scale-[1.03]"
                >
                  Open case study <ArrowUpRight size={13} />
                </button>
              </div>
            </div>
          </section>
        );
      })}

      {/* 05 MORE CASE STUDIES */}
      <section style={layerStyle(moreOp)} className="absolute inset-0 flex items-center pt-20 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[46%]"
          style={{
            background:
              "linear-gradient(to right, rgba(6,11,20,0.92) 0%, rgba(6,11,20,0.55) 60%, rgba(6,11,20,0) 100%)",
          }}
        />
        <div className="site-shell relative z-10 w-full">
          <div className="max-w-md rounded-3xl border border-white/10 bg-[#070d18]/65 p-6 backdrop-blur-md">
            <h2 className="text-[clamp(1.9rem,3.2vw,2.75rem)] font-medium tracking-[-0.03em]">
              More case studies
            </h2>
            <ul className="mt-5 divide-y divide-white/15">
              {data.work.more.map((p) => (
                <li key={p.slug}>
                  <button
                    type="button"
                    onClick={() => onOpenCase(p)}
                    className="group flex w-full items-center justify-between gap-4 py-3.5 text-left"
                  >
                    <div>
                      <p className="text-[16px] font-medium text-white group-hover:text-[#ffd092]">
                        {p.title}
                      </p>
                      <p className="font-mono text-[11px] text-white/60">{p.domain}</p>
                    </div>
                    <ArrowUpRight
                      size={15}
                      className="shrink-0 text-white/60 group-hover:text-[#ffd092]"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FROM THE TRENCHES — Tailwind v3 Safe Staggered Editorial Bento Reveal */}
      <section
        style={layerStyle(writingOp)}
        className="absolute inset-0 flex items-center pt-24 pb-8 text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 35%, rgba(25,40,78,0.62) 0%, rgba(6,11,20,0.90) 60%, rgba(4,8,15,0.96) 100%)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
          }}
        />
        <div className="site-shell relative z-10 flex w-full justify-center">
          <div className="w-full max-w-4xl" style={{ perspective: "1200px" }}>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3 px-1">
              <div>
                <div
                  className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#4f6ef7]/40 bg-[#4f6ef7]/[0.14] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#b4c6ff] backdrop-blur-md"
                  style={{
                    opacity: journalEntered ? 1 : 0,
                    transform: journalEntered ? "translateY(0)" : "translateY(14px)",
                    transition: "all 0.55s cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                >
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#38bdf8] opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
                  </span>
                  <Sparkles size={11} className="text-[#ffd092]" />
                  Journal · {data.writing.length} Published Guides
                </div>

                <div className="overflow-hidden">
                  <h2
                    className="text-[clamp(2rem,3.8vw,3.15rem)] font-medium leading-none tracking-[-0.035em]"
                    style={{
                      transform: journalEntered ? "translateY(0)" : "translateY(108%)",
                      opacity: journalEntered ? 1 : 0,
                      transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1) 70ms",
                    }}
                  >
                    From the trenches
                  </h2>
                </div>
              </div>

              <p
                className="font-mono text-[10px] uppercase tracking-wider text-white/65"
                style={{
                  opacity: journalEntered ? 1 : 0,
                  transform: journalEntered ? "translateX(0)" : "translateX(16px)",
                  transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 140ms",
                }}
              >
                Written by {data.brand.name} · Tap to read full guide →
              </p>
            </div>

            <div
              aria-hidden="true"
              className="mb-4 h-px w-full origin-left bg-gradient-to-r from-[#4f6ef7] via-[#38bdf8]/75 to-transparent"
              style={{
                transform: journalEntered ? "scaleX(1)" : "scaleX(0)",
                transition: "transform 0.85s cubic-bezier(0.16, 1, 0.3, 1) 120ms",
              }}
            />

            <div
              data-lenis-prevent="true"
              className="tz-journal-scroll grid max-h-[60vh] grid-cols-1 gap-3.5 overflow-y-auto overscroll-contain pr-2 pb-2 md:grid-cols-2"
            >
              {data.writing.map((article, idx) => {
                const isLead = idx === 0;
                const delayMs = 110 + idx * 80;
                return (
                  <button
                    key={article.slug}
                    type="button"
                    onMouseMove={handleCardSpotlight}
                    onClick={() => onOpenArticle(article)}
                    style={{
                      opacity: journalEntered ? 1 : 0,
                      transform: journalEntered
                        ? "translate3d(0, 0, 0) rotateX(0deg) scale(1)"
                        : "translate3d(0, 38px, 0) rotateX(11deg) scale(0.95)",
                      transitionDelay: journalEntered ? `${delayMs}ms` : "0ms",
                    }}
                    className={`tz-journal-card group flex w-full flex-col justify-between rounded-2xl border p-5 text-left backdrop-blur-xl ${
                      isLead
                        ? "border-[#4f6ef7]/40 bg-gradient-to-br from-[#12203b]/[0.92] via-[#0b1322]/[0.92] to-[#0a101d]/[0.95] shadow-[0_18px_45px_rgba(12,24,60,0.45)] hover:border-[#ffd092]/70 md:col-span-2"
                        : "border-white/[0.14] bg-[#0b1322]/[0.90] hover:border-[#4f6ef7]/70 hover:bg-[#101c33]/[0.94]"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[#93adff]/75">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          {isLead && (
                            <span className="rounded-full bg-[#ffd092]/[0.18] px-2 py-0.5 uppercase tracking-wider text-[#ffd092]">
                              Featured
                            </span>
                          )}
                          {article.category && (
                            <span className="rounded-full border border-[#4f6ef7]/35 bg-[#4f6ef7]/15 px-2.5 py-0.5 uppercase tracking-wider text-[#b4c6ff]">
                              {article.category}
                            </span>
                          )}
                        </div>
                        <span className="text-white/55">
                          {article.date} · {article.readTime}
                        </span>
                      </div>

                      <div className="mt-3 flex items-start justify-between gap-3">
                        <h3
                          className={`font-medium leading-snug tracking-[-0.015em] text-white transition-colors group-hover:text-[#ffd092] ${
                            isLead ? "text-[19px] md:text-[22px]" : "text-[16.5px]"
                          }`}
                        >
                          {article.title}
                        </h3>
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition-all duration-300 group-hover:border-[#ffd092]/60 group-hover:bg-[#ffd092]/15 group-hover:text-[#ffd092]">
                          <ArrowUpRight
                            size={15}
                            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </span>
                      </div>

                      <p
                        className={`mt-2 leading-relaxed text-white/75 ${
                          isLead ? "max-w-3xl text-[13.5px]" : "text-[12.5px] line-clamp-3"
                        }`}
                      >
                        {article.excerpt}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-wider">
                      <span className="text-white/50">By {data.brand.name}</span>
                      <span className="inline-flex items-center gap-1 text-[#93adff] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#ffd092]">
                        Read full guide →
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* PAGES & CASE STUDIES — Cinematic High-Contrast Showcase */}
      <section
        style={{
          visibility: pagesOp > 0.02 ? "visible" : "hidden",
          pointerEvents: pagesOp > 0.35 ? "auto" : "none",
        }}
        className="absolute inset-0 flex items-center justify-center px-5 pt-[5.5rem] pb-7 text-white sm:px-8 md:pr-14"
      >
        {/* Full-Viewport Cinema Dimmer + Blur (mutes golden tunnel arches & Tom cleanly) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{
            opacity: pagesBgOp,
            background:
              "radial-gradient(ellipse 82% 70% at 50% 42%, rgba(20, 32, 68, 0.86) 0%, rgba(6, 10, 22, 0.94) 55%, rgba(3, 6, 14, 0.97) 100%)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
            transition: "opacity 0.2s linear",
          }}
        >
          {/* Ambient Category Glow Orbs */}
          <div
            style={{
              position: "absolute",
              top: "-10%",
              left: "-5%",
              width: "48vw",
              height: "48vw",
              background:
                "radial-gradient(circle, rgba(79, 110, 247, 0.24) 0%, transparent 65%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "8%",
              right: "-6%",
              width: "42vw",
              height: "42vw",
              background:
                "radial-gradient(circle, rgba(255, 208, 146, 0.16) 0%, transparent 65%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "-12%",
              left: "30%",
              width: "46vw",
              height: "38vw",
              background:
                "radial-gradient(circle, rgba(56, 189, 248, 0.14) 0%, transparent 65%)",
            }}
          />
        </div>

        {/* Centered Compact Cinematic Frame (De-Zoomed!) */}
        <div
          className="relative z-10 flex w-full max-w-[1000px] flex-col overflow-hidden rounded-[26px]"
          style={{
            maxHeight: "calc(100vh - 8rem)",
            opacity: Math.min(1, pagesOp * 1.15),
            transform: pagesEntered
              ? "translate3d(0, 0, 0) scale(1)"
              : "translate3d(0, 24px, 0) scale(0.93)",
            transition:
              "transform 0.58s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.22s linear",
            background:
              "linear-gradient(155deg, rgba(13, 21, 41, 0.96) 0%, rgba(7, 12, 26, 0.97) 58%, rgba(5, 9, 19, 0.98) 100%)",
            border: "1px solid rgba(255, 255, 255, 0.15)",
            boxShadow:
              "0 30px 90px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(79, 110, 247, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
          }}
        >
          {/* Top Multi-Color Cinema Lightbar */}
          <div
            aria-hidden="true"
            style={{
              height: "2px",
              width: "100%",
              flexShrink: 0,
              background:
                "linear-gradient(90deg, #4f6ef7 0%, #38bdf8 34%, #ffd092 68%, #34d399 100%)",
            }}
          />

          {/* Scrollable Inner Deck */}
          <div
            data-lenis-prevent="true"
            className="tz-journal-scroll flex flex-col overflow-y-auto overscroll-contain p-4 sm:px-6 sm:py-5"
          >
            {/* Header + Color-Coded Filter Tabs */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div
                  className="mb-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em]"
                  style={{
                    background: "rgba(255, 208, 146, 0.14)",
                    border: "1px solid rgba(255, 208, 146, 0.4)",
                    color: "#ffd9a3",
                  }}
                >
                  <Sparkles size={10} />
                  Deliverables · {totalShowcase} Live Samples
                </div>
                <h2 className="text-[clamp(1.35rem,2.3vw,1.95rem)] font-semibold leading-tight tracking-[-0.025em] text-white">
                  Pages{" "}
                  <span
                    style={{
                      background:
                        "linear-gradient(90deg, #ffd092 0%, #bae6fd 55%, #a7f3d0 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    &amp; Case Studies
                  </span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(Array.isArray(SHOWCASE_TABS) ? SHOWCASE_TABS : []).map((tab) => {
                  const active = activeTab === tab.id;
                  const t = getShowcaseTheme(tab.id);
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className="rounded-full px-2.5 py-1 font-mono text-[10px] font-medium transition-all hover:brightness-110"
                      style={{
                        background: active
                          ? t.tabActiveBg
                          : "rgba(255, 255, 255, 0.06)",
                        border: `1px solid ${
                          active
                            ? t.tabActiveBorder
                            : "rgba(255, 255, 255, 0.16)"
                        }`,
                        color: active ? t.tabActiveText : "rgba(226, 232, 240, 0.8)",
                      }}
                    >
                      {tab.label}
                      <span className="ml-1.5 opacity-65">{tab.count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sweeping Multi-Color Divider */}
            <div
              aria-hidden="true"
              className="mt-3.5 mb-4 h-px w-full origin-left"
              style={{
                background:
                  "linear-gradient(90deg, rgba(79,110,247,0.75) 0%, rgba(56,189,248,0.55) 40%, rgba(255,208,146,0.45) 75%, transparent 100%)",
                transform: pagesEntered ? "scaleX(1)" : "scaleX(0)",
                transition: "transform 0.75s cubic-bezier(0.16, 1, 0.3, 1) 120ms",
              }}
            />

            {/* Compact High-Contrast Cards Grid (fits 2 full rows cleanly!) */}
            <div
              key={activeTab}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredPages.map((item, idx) => {
                const isRtl = item.dir === "rtl";
                const t = getShowcaseTheme(item.category);
                return (
                  <button
                    key={item.id || item.slug}
                    type="button"
                    dir={isRtl ? "rtl" : "ltr"}
                    lang={item.lang || (isRtl ? "ar" : "en")}
                    onMouseMove={handleCardSpotlight}
                    onClick={() => onOpenPage?.(item)}
                    style={{
                      "--card-bg": t.cardBg,
                      "--card-border": t.border,
                      "--hover-border": t.hoverBorder,
                      "--spot": t.spot,
                      "--arrow-hover": t.arrowHover,
                      animationDelay: `${Math.min(idx * 45, 320)}ms`,
                    }}
                    className={`tz-showcase-card flex h-full flex-col justify-between rounded-2xl p-3.5 ${
                      pagesEntered ? "tz-showcase-card-in" : "opacity-0"
                    } ${isRtl ? "text-right" : "text-left"}`}
                  >
                    {/* Top Category Color Ribbon */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: "2px",
                        background: t.accentBar,
                      }}
                    />

                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-wider">
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium"
                          style={{
                            background: t.badgeBg,
                            border: `1px solid ${t.badgeBorder}`,
                            color: t.badgeText,
                          }}
                        >
                          {isRtl ? <Globe size={10} /> : <Layers size={10} />}
                          {item.badge || item.category}
                        </span>
                        <span
                          className="tz-showcase-arrow flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/70 transition-all duration-200"
                          style={{
                            border: "1px solid rgba(255, 255, 255, 0.18)",
                            background: "rgba(255, 255, 255, 0.05)",
                          }}
                        >
                          <ArrowUpRight size={12} />
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-[14px] font-semibold leading-snug text-white">
                        {item.title}
                      </h3>

                      {item.excerpt && (
                        <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-[#cbd5e1]">
                          {item.excerpt}
                        </p>
                      )}
                    </div>

                    {Array.isArray(item.stats) && item.stats.length > 0 && (
                      <div
                        className="mt-3 flex flex-wrap gap-1.5 pt-2.5"
                        style={{
                          borderTop: "1px solid rgba(255, 255, 255, 0.09)",
                        }}
                      >
                        {item.stats.slice(0, 2).map((st, sIdx) => (
                          <span
                            key={`${st.label}-${sIdx}`}
                            className="max-w-full truncate rounded-full px-2 py-0.5 font-mono text-[9.5px] font-medium"
                            style={{
                              background: t.statBg,
                              border: `1px solid ${t.statBorder}`,
                              color: t.statText,
                            }}
                          >
                            {st.value} {st.label}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Subtle Footer Hint */}
            <div
              className="mt-3.5 flex flex-wrap items-center justify-between gap-2 pt-3 font-mono text-[10px] text-[#94a3b8]"
              style={{ borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}
            >
              <span>
                Showing <strong className="text-white">{filteredPages.length}</strong> of{" "}
                {totalShowcase} deliverables · Tap any card for full preview
              </span>
              {filteredPages.length > 6 && (
                <span className="text-[#ffd092]">Scroll inside panel to view all ↓</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 06 CONTACT */}
      <section
        style={layerStyle(contactOp)}
        className="absolute inset-0 flex flex-col justify-between pt-24 pb-6 text-white"
      >
        <div className="my-auto flex flex-col items-center px-6 pb-4 text-center">
          <h2 className="max-w-3xl text-[clamp(2.2rem,5.2vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.04em] text-white drop-shadow-lg">
            {data.contact.headline}
          </h2>
          <p className="mt-4 max-w-xl text-[clamp(0.92rem,1.15vw,1.08rem)] text-white/85">
            {data.contact.subhead}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`mailto:${data.brand.email}`}
              className="text-[clamp(1.15rem,2.4vw,1.95rem)] font-medium text-[#ffd092] underline decoration-white/30 underline-offset-8 hover:text-white"
            >
              {data.brand.email}
            </a>
            <button
              type="button"
              onClick={() => copyText(data.brand.email, setCopiedEmail)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0e1522]/85 px-4 py-2 font-mono text-[11px] text-white backdrop-blur-md hover:border-[#ffc98a]"
            >
              {copiedEmail ? <Check size={13} className="text-[#ffc98a]" /> : <Copy size={13} />}
              {copiedEmail ? "Copied" : "Copy email"}
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {data.contact.socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0e1522]/85 px-4 py-2 font-mono text-[11px] text-white backdrop-blur-md hover:border-[#8fa6ff]"
              >
                {s.label} <ArrowUpRight size={12} />
              </a>
            ))}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0e1522]/85 px-4 py-2 font-mono text-[11px] text-white backdrop-blur-md hover:border-[#ffc98a]"
            >
              <Printer size={12} /> Save résumé
            </button>
          </div>

          {data.contact.coupon?.enabled && (
            <div className="mt-5 flex flex-col items-center md:fixed md:right-12 md:bottom-[43vh] md:z-30 md:mt-0 md:items-end">
              <div className="relative max-w-[235px] rounded-2xl border border-[#ffc98a]/40 bg-[#f6f5f1] p-3 text-left text-[#08090b] shadow-2xl">
                <p className="text-[11px] leading-snug">
                  {data.contact.coupon.message}{" "}
                  <strong className="rounded bg-[#ffe4bd] px-1.5 py-0.5 font-mono text-[#7c3e00]">
                    {data.contact.coupon.code}
                  </strong>{" "}
                  {data.contact.coupon.perk}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyText(data.contact.coupon.code, setCopiedCoupon)}
                    className="rounded-full border border-black/20 px-2.5 py-1 font-mono text-[10px] hover:bg-black/5"
                  >
                    {copiedCoupon ? "Copied!" : "Copy code"}
                  </button>
                  <a
                    href={`mailto:${data.brand.email}?subject=${encodeURIComponent(
                      `Free consultation — ${data.contact.coupon.code}`
                    )}`}
                    className="rounded-full bg-[#08090b] px-2.5 py-1 font-mono text-[10px] text-white hover:opacity-85"
                  >
                    Claim by email
                  </a>
                </div>
                <button
                  type="button"
                  onClick={onTickleMascot}
                  className="mt-2 block font-mono text-[9px] uppercase tracking-wider text-[#6e5225] underline decoration-dotted underline-offset-2 hover:text-[#08090b]"
                >
                  Tap Jerry to tickle!
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="site-shell flex w-full flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-white/65">
          <span>
            © {data.brand.year} {data.brand.name} · {data.brand.city}
          </span>
          <button
            type="button"
            onClick={() => onJumpTo("#home")}
            className="inline-flex items-center gap-1.5 text-white/85 hover:text-[#ffd092]"
          >
            Back to top <ArrowUp size={12} />
          </button>
        </div>
      </section>

      {/* Right Edge Vertical Scroll Gauge */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 rounded-full border border-white/15 bg-[#0a101b]/80 px-1.5 py-3 font-mono text-[10px] tracking-[0.12em] text-white/85 shadow-lg backdrop-blur-md md:flex"
        style={{ writingMode: "vertical-rl" }}
      >
        <span>
          {getZoneLabel(meters)}{" "}
          <strong className="text-white">{String(meters).padStart(3, "0")}</strong> / 208 m
        </span>
      </div>
    </div>
  );
}