import { useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy, Printer, Star } from "lucide-react";
import { useLocalClock } from "../hooks/useLocalClock";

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
  if (meters < 180) return "Gallery";
  if (meters < 195) return "Journal";
  return "End";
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
  onTickleMascot,
}) {
  const { hour, minute, colonVisible } = useLocalClock(data.brand.timezone);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState(false);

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

  // Hero fades out smoothly right as the double doors swing open!
  const heroOp = ready ? zoneOpacity(progress, 0.0, 0.0, 0.042, 0.068) : 0;
  const aboutOp = zoneOpacity(progress, 0.088, 0.115, 0.155, 0.18);
  const expPillarsOp = zoneOpacity(progress, 0.19, 0.215, 0.32, 0.345);
  const nowOp = zoneOpacity(progress, 0.355, 0.378, 0.415, 0.438);
  const beforeOp = zoneOpacity(progress, 0.445, 0.468, 0.495, 0.515);

  const workWindows = [
    [0.525, 0.545, 0.578, 0.595],
    [0.602, 0.62, 0.652, 0.67],
    [0.676, 0.695, 0.725, 0.742],
    [0.748, 0.766, 0.796, 0.812],
  ];

  const moreOp = zoneOpacity(progress, 0.818, 0.836, 0.862, 0.878);
  const writingOp = zoneOpacity(progress, 0.884, 0.9, 0.922, 0.936);
  const contactOp = zoneOpacity(progress, 0.942, 0.962, 1.0, 1.05);

  const layerStyle = (op) => ({
    opacity: op,
    visibility: op > 0.02 ? "visible" : "hidden",
    pointerEvents: op > 0.35 ? "auto" : "none",
    transition: "opacity 0.16s linear",
  });

  return (
    <div className="no-print pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {/* 01 HOME — Compact Headline & Sublines cleanly ABOVE TAL [DOOR] HA in open sky */}
      <section
        style={layerStyle(heroOp)}
        className="absolute inset-0 flex flex-col justify-between pt-[4.25rem] pb-5 text-white md:pt-[4.5rem]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[40%]"
          style={{
            background:
              "linear-gradient(to bottom, rgba(35,48,66,0.72) 0%, rgba(56,70,88,0.28) 68%, rgba(56,70,88,0) 100%)",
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
          <div className="max-w-xl">
            <h1 className="text-[clamp(1.42rem,2.6vw,2.5rem)] font-medium leading-[1.03] tracking-[-0.032em] drop-shadow-sm">
              <span className="block text-white">{data.hero.headlineLine1}</span>
              <span className="block text-white/85">{data.hero.headlineLine2}</span>
              <span className="block text-white">{data.hero.headlineLine3}</span>
            </h1>
            <p className="mt-1.5 max-w-md text-[clamp(0.76rem,0.88vw,0.88rem)] leading-snug text-white/90 drop-shadow-sm">
              {data.hero.subhead}
            </p>
          </div>

          <div className="flex flex-col items-start gap-1 lg:mt-1 lg:items-end lg:text-right">
            <Star size={14} className="text-white/80" />
            <p className="text-[12.5px] font-medium text-white">{data.hero.badgeTitle}</p>
            <p className="max-w-[230px] text-[11px] leading-snug text-white/85">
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
      <section style={layerStyle(aboutOp)} className="absolute inset-0 flex items-center pt-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[62%]"
          style={{
            background:
              "linear-gradient(to left, rgba(238,242,246,0.9) 0%, rgba(238,242,246,0.6) 65%, rgba(238,242,246,0) 100%)",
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
      <section style={layerStyle(expPillarsOp)} className="absolute inset-0 flex items-center pt-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[30%]"
          style={{
            background:
              "linear-gradient(to right, rgba(238,242,246,0.88) 0%, rgba(238,242,246,0.4) 60%, rgba(238,242,246,0) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[32%]"
          style={{
            background:
              "linear-gradient(to left, rgba(238,242,246,0.9) 0%, rgba(238,242,246,0.42) 60%, rgba(238,242,246,0) 100%)",
          }}
        />
        <div className="site-shell relative z-10 flex w-full flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-[260px] text-[#08090b]">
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
                        : "border border-black/20 bg-white/75 text-[#1b2433] hover:bg-white"
                    }`}
                  >
                    {pillar.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="max-w-[300px] text-[#08090b] lg:text-right">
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
      <section style={layerStyle(nowOp)} className="absolute inset-0 flex items-center pt-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[45%]"
          style={{
            background:
              "linear-gradient(to right, rgba(238,242,246,0.92) 0%, rgba(238,242,246,0.62) 60%, rgba(238,242,246,0) 100%)",
          }}
        />
        <div className="site-shell relative z-10 w-full">
          <div className="max-w-sm text-[#08090b]">
            <h2 className="text-[clamp(2.3rem,4vw,3.4rem)] font-medium tracking-[-0.03em]">
              Now
            </h2>
            <div className="mt-5 space-y-5">
              {data.experience.now.map((item) => (
                <div key={item.title} className="border-t border-black/15 pt-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#3a5fe0]">
                    {item.tag}
                  </p>
                  <h3 className="mt-1 text-[21px] font-medium">{item.title}</h3>
                  <p className="font-mono text-[11px] text-[#4b5563]">{item.role}</p>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#253042]">
                    {item.description}
                  </p>
                  {item.linkUrl && (
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-black/25 bg-white/85 px-3.5 py-1 font-mono text-[11px] text-[#08090b] hover:border-[#3a5fe0]"
                    >
                      {item.linkLabel} <ArrowUpRight size={12} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 04 EXPERIENCE — BEFORE */}
      <section style={layerStyle(beforeOp)} className="absolute inset-0 flex items-center pt-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[45%]"
          style={{
            background:
              "linear-gradient(to left, rgba(238,242,246,0.92) 0%, rgba(238,242,246,0.62) 60%, rgba(238,242,246,0) 100%)",
          }}
        />
        <div className="site-shell relative z-10 flex w-full justify-end">
          <div className="max-w-sm text-[#08090b]">
            <h2 className="text-[clamp(2.3rem,4vw,3.4rem)] font-medium tracking-[-0.03em]">
              Before
            </h2>
            <div className="mt-5 space-y-5">
              {data.experience.before.map((item) => (
                <div key={item.title} className="border-t border-black/15 pt-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#3a5fe0]">
                    {item.tag}
                  </p>
                  <h3 className="mt-1 text-[21px] font-medium">{item.title}</h3>
                  <p className="font-mono text-[11px] text-[#4b5563]">{item.role}</p>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#253042]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-black/15 pt-4">
              {data.experience.featuredIn.map((p) => (
                <a
                  key={p.name}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-black/20 bg-white/85 px-3 py-1 font-mono text-[10px] text-[#08090b]"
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
            className="absolute inset-0 flex items-center pt-14 text-white"
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 w-[44%] ${alignLeft ? "left-0" : "right-0"}`}
              style={{
                background: alignLeft
                  ? "linear-gradient(to right, rgba(6,11,20,0.9) 0%, rgba(6,11,20,0.55) 60%, rgba(6,11,20,0) 100%)"
                  : "linear-gradient(to left, rgba(6,11,20,0.9) 0%, rgba(6,11,20,0.55) 60%, rgba(6,11,20,0) 100%)",
              }}
            />
            <div className={`site-shell relative z-10 flex w-full ${alignLeft ? "justify-start" : "justify-end"}`}>
              <div className="max-w-sm">
                {idx === 0 && (
                  <p className="mb-3 text-[clamp(2rem,3.4vw,3rem)] font-medium leading-none tracking-[-0.03em] text-white">
                    Selected work.
                  </p>
                )}
                <p className="font-mono text-[11px] text-[#8fa6ff]">
                  #{idx + 1} / {project.domain}
                </p>
                <h3 className="mt-2 text-[clamp(1.65rem,2.8vw,2.45rem)] font-medium leading-tight tracking-[-0.025em]">
                  {project.title}
                </h3>
                <p className="mt-1 font-mono text-[11px] text-white/65">{project.role}</p>
                <p className="mt-3 text-[14px] leading-relaxed text-white/85">{project.summary}</p>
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
      <section style={layerStyle(moreOp)} className="absolute inset-0 flex items-center pt-14 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[46%]"
          style={{
            background:
              "linear-gradient(to right, rgba(6,11,20,0.92) 0%, rgba(6,11,20,0.55) 60%, rgba(6,11,20,0) 100%)",
          }}
        />
        <div className="site-shell relative z-10 w-full">
          <div className="max-w-md">
            <h2 className="text-[clamp(2rem,3.4vw,2.9rem)] font-medium tracking-[-0.03em]">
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
                    <ArrowUpRight size={15} className="shrink-0 text-white/60 group-hover:text-[#ffd092]" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FROM THE TRENCHES */}
      <section style={layerStyle(writingOp)} className="absolute inset-0 flex items-center pt-16 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(6,11,20,0.35) 0%, rgba(6,11,20,0.65) 50%, rgba(6,11,20,0.82) 100%)",
          }}
        />
        <div className="site-shell relative z-10 flex w-full justify-center">
          <div className="max-h-[76vh] w-full max-w-2xl overflow-y-auto px-2">
            <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] font-medium leading-none tracking-[-0.035em]">
              From the trenches
            </h2>
            <div className="mt-5 divide-y divide-white/15">
              {data.writing.map((article) => (
                <button
                  key={article.slug}
                  type="button"
                  onClick={() => onOpenArticle(article)}
                  className="group block w-full py-4 text-left"
                >
                  <p className="font-mono text-[10px] text-white/55">
                    {article.date} · {article.readTime}
                  </p>
                  <div className="mt-1 flex items-start justify-between gap-3">
                    <h3 className="text-[17px] font-medium text-white group-hover:text-[#ffd092]">
                      {article.title}
                    </h3>
                    <ArrowUpRight size={14} className="mt-1 shrink-0 text-white/55" />
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-white/75">{article.excerpt}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 06 CONTACT — Jerry waves right beneath the floating coupon card */}
      <section
        style={layerStyle(contactOp)}
        className="absolute inset-0 flex flex-col justify-between pt-20 pb-6 text-white"
      >
        <div className="my-auto flex flex-col items-center px-6 pb-8 text-center">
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
        </div>

        {data.contact.coupon?.enabled && (
          <div className="fixed right-10 bottom-[42vh] z-30 flex flex-col items-end gap-2 sm:right-12">
            <div className="relative max-w-[230px] rounded-2xl border border-[#ffc98a]/40 bg-[#f6f5f1] p-3 text-left text-[#08090b] shadow-2xl">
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