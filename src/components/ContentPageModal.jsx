import { useEffect } from "react";
import { Check, Globe, Layers, Sparkles, X } from "lucide-react";

function getBadgeClasses(category) {
  if (category === "arabic") {
    return "border-[#38bdf8]/40 bg-[#38bdf8]/15 text-[#9ee6ff]";
  }
  if (category === "hire") {
    return "border-[#ffd092]/40 bg-[#ffd092]/15 text-[#ffd092]";
  }
  if (category === "case-studies") {
    return "border-emerald-400/40 bg-emerald-400/15 text-emerald-200";
  }
  return "border-[#4f6ef7]/40 bg-[#4f6ef7]/15 text-[#b4c6ff]";
}

function getAccentBarClasses(category) {
  if (category === "arabic") return "from-[#38bdf8] via-[#4f6ef7] to-[#ffd092]";
  if (category === "hire") return "from-[#ffd092] via-[#4f6ef7] to-[#38bdf8]";
  if (category === "case-studies") return "from-emerald-400 via-[#38bdf8] to-[#4f6ef7]";
  return "from-[#4f6ef7] via-[#38bdf8] to-[#ffd092]";
}

export default function ContentPageModal({ page, onClose }) {
  useEffect(() => {
    if (!page) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [page]);

  if (!page) return null;

  const isRtl = page.dir === "rtl";
  const stats = Array.isArray(page.stats) ? page.stats : [];
  const tags = Array.isArray(page.tags) ? page.tags : [];
  const sections = Array.isArray(page.sections) ? page.sections : [];
  const faqs = Array.isArray(page.faqs) ? page.faqs : [];

  return (
    <div
      className="no-print fixed inset-0 z-[70] flex items-center justify-center bg-[#040811]/85 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="content-page-modal-title"
    >
      <div
        dir={isRtl ? "rtl" : "ltr"}
        lang={page.lang || (isRtl ? "ar" : "en")}
        onClick={(e) => e.stopPropagation()}
        className={`relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0b1322]/95 text-white shadow-[0_30px_90px_rgba(0,0,0,0.65)] ${
          isRtl ? "text-right" : "text-left"
        }`}
      >
        {/* Pinned Top Accent Strip */}
        <div
          aria-hidden="true"
          className={`h-1 w-full shrink-0 bg-gradient-to-r ${getAccentBarClasses(
            page.category
          )}`}
        />

        {/* Scrollable Body */}
        <div
          data-lenis-prevent="true"
          className="tz-journal-scroll overflow-y-auto overscroll-contain p-5 sm:p-8"
        >
          {/* Header Row */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
              {page.badge && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${getBadgeClasses(
                    page.category
                  )}`}
                >
                  {isRtl ? <Globe size={11} /> : <Layers size={11} />}
                  {page.badge}
                </span>
              )}
              {page.client && (
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-white/70">
                  {page.client}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={isRtl ? "إغلاق" : "Close modal"}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:border-[#ffd092]/60 hover:bg-[#ffd092]/15 hover:text-[#ffd092]"
            >
              <X size={16} />
            </button>
          </div>

          {/* Title & Excerpt */}
          <h2
            id="content-page-modal-title"
            className="mt-4 text-[clamp(1.55rem,3.2vw,2.35rem)] font-semibold leading-tight tracking-[-0.025em] text-white"
          >
            {page.title}
          </h2>

          {page.excerpt && (
            <p className="mt-3 max-w-3xl text-[14.5px] leading-relaxed text-white/80">
              {page.excerpt}
            </p>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {tags.map((tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-white/75"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Stats Row */}
          {stats.length > 0 && (
            <div className="mt-6 grid grid-cols-2 gap-3 border-y border-white/10 py-5 sm:grid-cols-4">
              {stats.map((stat, idx) => (
                <div
                  key={`${stat.label}-${idx}`}
                  className="rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3"
                >
                  <p className="text-[20px] font-semibold tracking-tight text-[#ffd092]">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-white/60">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Sections: grid | steps | list */}
          {sections.length > 0 && (
            <div className="mt-7 space-y-7">
              {sections.map((section, sIdx) => {
                const items = Array.isArray(section.items) ? section.items : [];
                if (items.length === 0) return null;

                return (
                  <section key={`${section.heading}-${sIdx}`}>
                    <div className="mb-3.5 flex items-center gap-2.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4f6ef7]" />
                      <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-white">
                        {section.heading}
                      </h3>
                    </div>

                    {/* GRID */}
                    {section.type === "grid" && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {items.map((item, iIdx) => (
                          <div
                            key={`${item.title || iIdx}-${iIdx}`}
                            className="rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-[#4f6ef7]/50 hover:bg-white/10"
                          >
                            {typeof item === "string" ? (
                              <p className="text-[13.5px] leading-relaxed text-white/80">
                                {item}
                              </p>
                            ) : (
                              <>
                                <h4 className="text-[14.5px] font-semibold text-white">
                                  {item.title}
                                </h4>
                                {item.body && (
                                  <p className="mt-1.5 text-[13px] leading-relaxed text-white/70">
                                    {item.body}
                                  </p>
                                )}
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* STEPS */}
                    {section.type === "steps" && (
                      <ol className="space-y-2.5">
                        {items.map((item, iIdx) => (
                          <li
                            key={`${item.title || iIdx}-${iIdx}`}
                            className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4"
                          >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#ffd092]/40 bg-[#ffd092]/15 font-mono text-[11px] font-semibold text-[#ffd092]">
                              {String(iIdx + 1).padStart(2, "0")}
                            </span>
                            <div className="min-w-0">
                              {typeof item === "string" ? (
                                <p className="text-[13.5px] leading-relaxed text-white/80">
                                  {item}
                                </p>
                              ) : (
                                <>
                                  <h4 className="text-[14.5px] font-semibold text-white">
                                    {item.title}
                                  </h4>
                                  {item.body && (
                                    <p className="mt-1 text-[13px] leading-relaxed text-white/70">
                                      {item.body}
                                    </p>
                                  )}
                                </>
                              )}
                            </div>
                          </li>
                        ))}
                      </ol>
                    )}

                    {/* LIST */}
                    {section.type !== "grid" && section.type !== "steps" && (
                      <ul className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5">
                        {items.map((item, iIdx) => (
                          <li
                            key={`li-${sIdx}-${iIdx}`}
                            className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-white/80"
                          >
                            <Check
                              size={15}
                              className="mt-1 shrink-0 text-[#38bdf8]"
                            />
                            <span>
                              {typeof item === "string"
                                ? item
                                : `${item.title || ""}${
                                    item.body ? ` — ${item.body}` : ""
                                  }`}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                );
              })}
            </div>
          )}

          {/* FAQs */}
          {faqs.length > 0 && (
            <div className="mt-8 border-t border-white/10 pt-6">
              <div className="mb-3.5 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#93adff]">
                <Sparkles size={12} className="text-[#ffd092]" />
                {isRtl ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
              </div>
              <div className="space-y-2.5">
                {faqs.map((faq, idx) => (
                  <div
                    key={`faq-${idx}`}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <h4 className="text-[14.5px] font-semibold text-white">
                      {faq.q}
                    </h4>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-white/75">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/45">
              {isRtl
                ? `معاينة الصفحة · ${page.client || "InvoZone"}`
                : `Deliverable preview · ${page.client || "Portfolio"}`}
            </span>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/20 bg-white/5 px-4 py-2 font-mono text-[11px] text-white/85 transition hover:border-[#ffd092]/60 hover:text-[#ffd092]"
            >
              {isRtl ? "إغلاق" : "Close"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}