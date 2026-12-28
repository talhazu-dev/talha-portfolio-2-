import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { portfolioData } from "../data/portfolioData";

export default function ArticleModal({ article, onClose }) {
  const scrollRef = useRef(null);
  const [readProgress, setReadProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const allArticles = portfolioData?.writing || [];
  const currentIndex = useMemo(
    () => (article ? allArticles.findIndex((a) => a.slug === article.slug) : -1),
    [allArticles, article]
  );
  const prevArticle = currentIndex > 0 ? allArticles[currentIndex - 1] : null;
  const nextArticle =
    currentIndex >= 0 && currentIndex < allArticles.length - 1
      ? allArticles[currentIndex + 1]
      : null;

  // Normalize full structured blogs AND legacy 3-4 paragraph entries
  const normalizedSections = useMemo(() => {
    if (!article) return [];
    if (Array.isArray(article.sections) && article.sections.length > 0) {
      return article.sections.map((sec, i) => ({
        ...sec,
        id: sec.id || `section-${i + 1}`,
      }));
    }
    const rawParas = article.paragraphs || article.body || (article.excerpt ? [article.excerpt] : []);
    if (!rawParas.length) return [];
    return [
      {
        id: "overview",
        heading: "Key Insights & Architecture",
        paragraphs: rawParas,
      },
    ];
  }, [article]);

  useEffect(() => {
    if (!article) return;
    setReadProgress(0);
    setOpenFaq(0);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [article]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setReadProgress(Math.min(100, Math.max(0, (el.scrollTop / max) * 100)));
  };

  const jumpToSection = (id) => {
    const container = scrollRef.current;
    if (!container) return;
    const target = container.querySelector(`#${CSS.escape(id)}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const openArticleBySlug = (slug) => {
    window.location.hash = `#/writing/${slug}`;
  };

  return (
    <AnimatePresence>
      {article && (
        <motion.div
          key="article-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          data-lenis-prevent="true"
          className="fixed inset-0 z-[80] flex flex-col"
          style={{ background: "rgba(6, 10, 20, 0.94)", backdropFilter: "blur(18px)" }}
        >
          {/* Sticky Top Reader Bar */}
          <div
            className="sticky top-0 z-20 shrink-0 border-b px-4 py-3 sm:px-8"
            style={{
              background: "rgba(9, 13, 24, 0.9)",
              borderColor: "rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(16px)",
            }}
          >
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium text-slate-200 transition hover:bg-white/10"
                  style={{ borderColor: "rgba(255,255,255,0.16)" }}
                >
                  <ArrowLeft size={14} />
                  <span className="hidden sm:inline">Back to portfolio</span>
                </button>
                <p className="hidden truncate text-[13px] text-slate-400 md:block">
                  {article.title}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden font-mono text-[11px] text-slate-400 sm:inline">
                  {Math.round(readProgress)}% read
                </span>
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] text-slate-200 transition hover:bg-white/10"
                  style={{ borderColor: "rgba(255,255,255,0.16)" }}
                >
                  {copied ? <Check size={13} className="text-emerald-400" /> : <Share2 size={13} />}
                  <span>{copied ? "Copied" : "Share"}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close article"
                  className="flex h-8 w-8 items-center justify-center rounded-full border text-slate-200 transition hover:bg-white/10"
                  style={{ borderColor: "rgba(255,255,255,0.16)" }}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Reading Progress Line */}
            <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full transition-[width] duration-100"
                style={{
                  width: `${readProgress}%`,
                  background: "linear-gradient(90deg, #4f6ef7, #38bdf8, #f59e0b)",
                }}
              />
            </div>
          </div>

          {/* Scrollable Editorial Body */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            data-lenis-prevent="true"
            className="flex-1 overflow-y-auto px-4 pb-24 pt-10 sm:px-8 sm:pt-14"
          >
            <motion.article
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mx-auto max-w-6xl"
            >
              {/* Hero Cover Banner */}
              <header
                className="relative overflow-hidden rounded-3xl border p-7 sm:p-12"
                style={{
                  borderColor: "rgba(255,255,255,0.12)",
                  background:
                    article.coverGradient ||
                    "radial-gradient(circle at 85% 15%, rgba(79,110,247,0.38), transparent 46%), radial-gradient(circle at 12% 85%, rgba(245,158,11,0.22), transparent 44%), linear-gradient(145deg, #0d1527 0%, #070b14 100%)",
                }}
              >
                <div className="flex flex-wrap items-center gap-3 text-[12px] text-slate-300">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-blue-200"
                    style={{
                      background: "rgba(79,110,247,0.22)",
                      border: "1px solid rgba(147,197,253,0.3)",
                    }}
                  >
                    <BookOpen size={12} />
                    {article.category || "Content Engineering"}
                  </span>
                  {article.date && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                      <Calendar size={12} /> {article.date}
                    </span>
                  )}
                  {article.readTime && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                      <Clock size={12} /> {article.readTime}
                    </span>
                  )}
                </div>

                <h1 className="mt-6 max-w-4xl text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-white sm:text-[42px]">
                  {article.title}
                </h1>

                {(article.subtitle || article.excerpt) && (
                  <p className="mt-5 max-w-3xl text-[16px] leading-relaxed text-slate-300 sm:text-[18px]">
                    {article.subtitle || article.excerpt}
                  </p>
                )}

                <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-bold text-white"
                    style={{ background: "linear-gradient(135deg, #4f6ef7, #f59e0b)" }}
                  >
                    TZ
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-white">
                      {portfolioData?.brand?.name || "Talha Zubair"}
                    </p>
                    <p className="text-[12px] text-slate-400">
                      AI Systems, Full-Stack & Technical Content Engineer
                    </p>
                  </div>
                </div>
              </header>

              {/* Main Grid: Sticky TOC + Full Blog Body */}
              <div className="mt-12 grid gap-10 lg:grid-cols-12">
                {/* Sticky Table of Contents */}
                <aside className="lg:col-span-3">
                  <div className="lg:sticky lg:top-8">
                    {normalizedSections.length > 1 && (
                      <div
                        className="rounded-2xl border p-5"
                        style={{
                          background: "rgba(255,255,255,0.03)",
                          borderColor: "rgba(255,255,255,0.09)",
                        }}
                      >
                        <p className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
                          On this page
                        </p>
                        <nav className="mt-4 grid gap-2">
                          {normalizedSections.map((sec, idx) => (
                            <button
                              key={sec.id}
                              type="button"
                              onClick={() => jumpToSection(sec.id)}
                              className="text-left text-[13px] leading-snug text-slate-300 transition hover:text-white"
                            >
                              <span className="mr-2 font-mono text-[11px] text-blue-400">
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              {sec.heading}
                            </button>
                          ))}
                        </nav>
                      </div>
                    )}

                    {Array.isArray(article.tags) && article.tags.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {article.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border px-2.5 py-1 font-mono text-[11px] text-slate-300"
                            style={{ borderColor: "rgba(255,255,255,0.12)" }}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </aside>

                {/* Article Content Column */}
                <div className="min-w-0 lg:col-span-9">
                  {/* Key Takeaways Box */}
                  {Array.isArray(article.keyTakeaways) && article.keyTakeaways.length > 0 && (
                    <section
                      className="mb-10 rounded-2xl border p-6"
                      style={{
                        background: "rgba(79,110,247,0.09)",
                        borderColor: "rgba(129,140,248,0.3)",
                      }}
                    >
                      <p className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-wider text-blue-200">
                        <Sparkles size={14} /> Key Takeaways
                      </p>
                      <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-slate-200">
                        {article.keyTakeaways.map((point, idx) => (
                          <li key={idx} className="flex gap-3">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Sections */}
                  <div className="space-y-12">
                    {normalizedSections.map((sec, idx) => (
                      <section key={sec.id} id={sec.id} className="scroll-mt-24">
                        <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-white sm:text-[26px]">
                          <span className="mr-3 font-mono text-[14px] text-blue-400">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          {sec.heading}
                        </h2>

                        {Array.isArray(sec.paragraphs) && (
                          <div className="mt-4 space-y-4 text-[16px] leading-[1.82] text-slate-300">
                            {sec.paragraphs.map((p, pIdx) => (
                              <p key={pIdx}>{p}</p>
                            ))}
                          </div>
                        )}

                        {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                          <ul className="mt-5 space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.025] p-5 text-[15px] leading-relaxed text-slate-200">
                            {sec.bullets.map((b, bIdx) => (
                              <li key={bIdx} className="flex gap-3">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {sec.callout && (
                          <blockquote
                            className="mt-6 rounded-r-2xl border-l-4 p-5 text-[15px] leading-relaxed text-amber-100"
                            style={{
                              borderColor: "#f59e0b",
                              background: "rgba(245,158,11,0.08)",
                            }}
                          >
                            {sec.callout}
                          </blockquote>
                        )}

                        {sec.code && (
                          <pre
                            className="mt-6 overflow-x-auto rounded-2xl border p-5 font-mono text-[13px] leading-relaxed text-sky-200"
                            style={{
                              background: "#050811",
                              borderColor: "rgba(255,255,255,0.12)",
                            }}
                          >
                            <code>{sec.code}</code>
                          </pre>
                        )}

                        {sec.table && Array.isArray(sec.table.headers) && (
                          <div className="mt-6 overflow-x-auto rounded-2xl border border-white/12">
                            <table className="w-full text-left text-[14px]">
                              <thead className="bg-white/[0.06] text-slate-200">
                                <tr>
                                  {sec.table.headers.map((h, hIdx) => (
                                    <th key={hIdx} className="px-4 py-3 font-semibold">
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/10 text-slate-300">
                                {(sec.table.rows || []).map((row, rIdx) => (
                                  <tr key={rIdx}>
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx} className="px-4 py-3">
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </section>
                    ))}
                  </div>

                  {/* FAQs */}
                  {Array.isArray(article.faqs) && article.faqs.length > 0 && (
                    <section className="mt-14 border-t border-white/10 pt-10">
                      <h2 className="text-[22px] font-semibold text-white">
                        Frequently Asked Questions
                      </h2>
                      <div className="mt-5 space-y-3">
                        {article.faqs.map((faq, idx) => {
                          const isOpen = openFaq === idx;
                          return (
                            <div
                              key={idx}
                              className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
                            >
                              <button
                                type="button"
                                onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium text-white"
                              >
                                <span>{faq.q}</span>
                                <ChevronDown
                                  size={16}
                                  className={`shrink-0 transition-transform ${
                                    isOpen ? "rotate-180" : ""
                                  }`}
                                />
                              </button>
                              {isOpen && (
                                <p className="border-t border-white/10 px-5 py-4 text-[14px] leading-relaxed text-slate-300">
                                  {faq.a}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {/* Conclusion / CTA */}
                  <section
                    className="mt-14 rounded-3xl border p-7 sm:p-8"
                    style={{
                      background: "linear-gradient(135deg, rgba(79,110,247,0.14), rgba(245,158,11,0.08))",
                      borderColor: "rgba(255,255,255,0.14)",
                    }}
                  >
                    <h3 className="text-[20px] font-semibold text-white">
                      {article.conclusionTitle || "Want this architecture built for your team?"}
                    </h3>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-slate-300">
                      {article.conclusion ||
                        "I help B2B SaaS, FinTech, and AI teams design production RAG pipelines, programmatic SEO engines, and full-stack web applications that compound over time."}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <a
                        href={`mailto:${portfolioData?.brand?.email || "zubairtalha212@gmail.com"}`}
                        className="rounded-full bg-white px-5 py-2.5 text-[13px] font-semibold text-slate-950 transition hover:opacity-90"
                      >
                        Start a conversation
                      </a>
                      <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full border border-white/20 px-5 py-2.5 text-[13px] font-medium text-white transition hover:bg-white/10"
                      >
                        Return to 3D corridor
                      </button>
                    </div>
                  </section>

                  {/* Previous / Next Navigation */}
                  {(prevArticle || nextArticle) && (
                    <nav className="mt-10 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
                      {prevArticle ? (
                        <button
                          type="button"
                          onClick={() => openArticleBySlug(prevArticle.slug)}
                          className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left transition hover:border-white/25"
                        >
                          <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-slate-400">
                            <ArrowLeft size={12} /> Previous article
                          </span>
                          <p className="mt-2 text-[15px] font-medium text-white group-hover:text-blue-300">
                            {prevArticle.title}
                          </p>
                        </button>
                      ) : (
                        <div />
                      )}

                      {nextArticle && (
                        <button
                          type="button"
                          onClick={() => openArticleBySlug(nextArticle.slug)}
                          className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-right transition hover:border-white/25"
                        >
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-slate-400">
                            Next article <ArrowRight size={12} />
                          </span>
                          <p className="mt-2 text-[15px] font-medium text-white group-hover:text-blue-300">
                            {nextArticle.title}
                          </p>
                        </button>
                      )}
                    </nav>
                  )}
                </div>
              </div>
            </motion.article>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}