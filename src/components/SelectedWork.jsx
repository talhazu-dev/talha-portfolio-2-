import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function SelectedWork({
  work,
  writing,
  activeTech,
  onClearTech,
  onOpenCase,
  onOpenArticle,
}) {
  const matchesFilter = (project) => {
    if (!activeTech) return true;
    return project.stack?.some((s) => s.toLowerCase().includes(activeTech.toLowerCase()));
  };

  const featuredList = work.featured.filter(matchesFilter);
  const moreList = work.more.filter(matchesFilter);

  return (
    <section id="work" className="site-shell section-space border-t border-[var(--line)]">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <p className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">
            05 — Selected work
          </p>
        </div>

        <div className="lg:col-span-9">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[var(--step-3)] font-light leading-[1.08] tracking-[-0.03em] text-[var(--fg)]">
              Selected work.
            </h2>

            <AnimatePresence>
              {activeTech && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  onClick={onClearTech}
                  className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-[var(--step--1)] text-white"
                  style={{ background: "var(--blue)" }}
                >
                  {activeTech} <X size={13} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {featuredList.map((project, idx) => (
              <motion.article
                key={project.slug}
                layout
                data-cursor="Open"
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.7, delay: idx * 0.06, ease: EASE_OUT }}
                whileHover={{ y: -5 }}
                onClick={() => onOpenCase(project)}
                className="plate-card group flex cursor-pointer flex-col justify-between p-7 sm:p-8"
              >
                <div>
                  <span
                    className="font-mono text-[var(--step--1)]"
                    style={{ color: "var(--plate-soft)" }}
                  >
                    {project.domain}
                  </span>
                  <h3 className="mt-3 text-[var(--step-2)] font-light leading-tight tracking-[-0.025em] transition-colors group-hover:text-[#8fa6ff]">
                    {project.title}
                  </h3>
                  <p
                    className="mt-1.5 font-mono text-[var(--step--1)]"
                    style={{ color: "var(--plate-soft)" }}
                  >
                    {project.role}
                  </p>
                  <p className="mt-4 text-[var(--step-0)]" style={{ color: "var(--plate-soft)" }}>
                    {project.summary}
                  </p>
                </div>

                <div className="mt-8">
                  <div className="flex flex-wrap gap-2">
                    {project.stack.slice(0, 5).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border px-2.5 py-1 font-mono text-[11px]"
                        style={{
                          borderColor: "var(--plate-line)",
                          color: "var(--plate-fg)",
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div
                    className="mt-6 flex items-center justify-between border-t pt-4 font-mono text-[var(--step--1)]"
                    style={{ borderColor: "var(--plate-line)" }}
                  >
                    <span>Open case study</span>
                    <ArrowUpRight
                      size={15}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#8fa6ff]"
                    />
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          {featuredList.length === 0 && moreList.length === 0 && (
            <p className="surface-card mt-8 p-6 font-mono text-[var(--step--1)] text-[var(--fg-soft)]">
              No case studies tagged with &ldquo;{activeTech}&rdquo; yet.{" "}
              <button
                type="button"
                onClick={onClearTech}
                className="underline"
                style={{ color: "var(--accent-ink)" }}
              >
                Clear filter
              </button>
            </p>
          )}

          {moreList.length > 0 && (
            <div className="mt-16">
              <h3 className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">
                More case studies
              </h3>
              <ul className="mt-4 divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {moreList.map((project) => (
                  <li key={project.slug}>
                    <button
                      type="button"
                      data-cursor="View"
                      onClick={() => onOpenCase(project)}
                      className="group flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[var(--accent-ink)]"
                    >
                      <span className="text-[var(--step-1)] font-light text-[var(--fg)] group-hover:text-[var(--accent-ink)]">
                        {project.title}
                      </span>
                      <span className="flex shrink-0 items-center gap-3 font-mono text-[var(--step--1)] text-[var(--fg-soft)]">
                        <span className="hidden sm:inline">{project.domain}</span>
                        <ArrowUpRight size={14} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {writing?.length > 0 && (
            <div id="writing" className="mt-20">
              <h3 className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">
                From the trenches
              </h3>
              <div className="mt-5 divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {writing.map((article) => (
                  <button
                    key={article.slug}
                    type="button"
                    data-cursor="Read"
                    onClick={() => onOpenArticle(article)}
                    className="group block w-full py-6 text-left"
                  >
                    <p className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">
                      {article.date} · {article.readTime}
                    </p>
                    <div className="mt-2 flex items-start justify-between gap-4">
                      <h4 className="text-[var(--step-1)] font-normal text-[var(--fg)] transition-colors group-hover:text-[var(--accent-ink)]">
                        {article.title}
                      </h4>
                      <ArrowUpRight size={16} className="mt-1 shrink-0 text-[var(--fg-faint)]" />
                    </div>
                    <p className="mt-2 max-w-2xl text-[var(--step-0)] text-[var(--fg-soft)]">
                      {article.excerpt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}