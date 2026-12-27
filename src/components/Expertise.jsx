import { AnimatePresence, motion } from "framer-motion";

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function Expertise({
  expertise,
  activePillarId,
  onSelectPillar,
  activeTech,
  onSelectTech,
}) {
  const current = expertise.find((p) => p.id === activePillarId) ?? expertise[0];

  const handleTechClick = (tech) => {
    onSelectTech(tech);
    document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="expertise" className="site-shell section-space border-t border-[var(--line)]">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <p className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">03 — Expertise</p>
        </div>

        <div className="lg:col-span-9">
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, ease: EASE_OUT }}
            className="text-[var(--step-3)] font-light leading-[1.08] tracking-[-0.03em] text-[var(--fg)]"
          >
            How I deliver results.
          </motion.h2>

          <div className="mt-10 flex flex-wrap gap-2 border-b border-[var(--line)] pb-4">
            {expertise.map((pillar) => {
              const isActive = pillar.id === current.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => onSelectPillar(pillar.id)}
                  className="relative rounded-full px-4 py-2 font-mono text-[var(--step--1)] transition-colors"
                  style={{ color: isActive ? "#ffffff" : "var(--fg-soft)" }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeExpertiseTab"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute inset-0 rounded-full"
                      style={{ background: "var(--blue)" }}
                    />
                  )}
                  <span className="relative z-10">{pillar.title}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className="surface-card mt-8 p-6 sm:p-9"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[var(--step-2)] font-light tracking-[-0.02em] text-[var(--fg)]">
                  {current.title}
                </h3>
                <span className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">
                  {current.technologies.length} technologies
                </span>
              </div>

              <p className="mt-3 max-w-2xl text-[var(--step-0)] text-[var(--fg-soft)]">
                {current.summary}
              </p>

              <div className="mt-7 flex flex-wrap gap-2.5">
                {current.technologies.map((tech) => {
                  const selected = activeTech === tech;
                  return (
                    <button
                      key={tech}
                      type="button"
                      data-cursor="Filter"
                      onClick={() => handleTechClick(tech)}
                      className="rounded-[var(--radius-s)] border px-3.5 py-2 font-mono text-[var(--step--1)] transition-all hover:-translate-y-0.5"
                      style={{
                        borderColor: selected ? "var(--blue)" : "var(--line)",
                        background: selected ? "var(--blue)" : "var(--surface-solid)",
                        color: selected ? "#ffffff" : "var(--fg)",
                      }}
                    >
                      {tech}
                    </button>
                  );
                })}
              </div>

              <p className="mt-6 font-mono text-[var(--step--1)] text-[var(--fg-faint)]">
                Select a technology to see the case studies it shipped in.
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}