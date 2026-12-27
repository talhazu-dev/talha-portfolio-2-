import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function Experience({ experience }) {
  const renderGroup = (label, items) => (
    <div>
      <p
        className="mb-4 font-mono text-[var(--step--1)] uppercase tracking-wider"
        style={{ color: "var(--accent-ink)" }}
      >
        {label}
      </p>
      <div className="space-y-4">
        {items.map((item, idx) => (
          <motion.article
            key={item.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: idx * 0.08, ease: EASE_OUT }}
            className="surface-card p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">
                {item.tag}
              </span>
              <span className="font-mono text-[var(--step--1)] text-[var(--fg-soft)]">
                {item.role}
              </span>
            </div>
            <h3 className="mt-2 text-[var(--step-1)] font-normal tracking-[-0.02em] text-[var(--fg)]">
              {item.title}
            </h3>
            <p className="mt-2 text-[var(--step-0)] text-[var(--fg-soft)]">{item.description}</p>
            {item.linkUrl && (
              <a
                href={item.linkUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="Visit"
                className="mt-4 inline-flex items-center gap-1 font-mono text-[var(--step--1)] text-[var(--accent-ink)] underline-offset-4 hover:underline"
              >
                {item.linkLabel} <ArrowUpRight size={13} />
              </a>
            )}
          </motion.article>
        ))}
      </div>
    </div>
  );

  return (
    <section id="experience" className="site-shell section-space border-t border-[var(--line)]">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <p className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">04 — Experience</p>
        </div>

        <div className="lg:col-span-9">
          <h2 className="text-[var(--step-3)] font-light leading-[1.08] tracking-[-0.03em] text-[var(--fg)]">
            Experience.
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {renderGroup("Now", experience.now)}
            {renderGroup("Before", experience.before)}
          </div>

          {experience.featuredIn?.length > 0 && (
            <div className="mt-14 border-t border-[var(--line)] pt-6">
              <p className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">Featured in</p>
              <div className="mt-4 flex flex-wrap gap-6">
                {experience.featuredIn.map((press) => (
                  <a
                    key={press.name}
                    href={press.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[var(--step--1)] text-[var(--fg-soft)] hover:text-[var(--fg)]"
                  >
                    {press.name} <ArrowUpRight size={12} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}