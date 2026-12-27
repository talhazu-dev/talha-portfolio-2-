import { motion } from "framer-motion";

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function About({ about }) {
  return (
    <section id="about" className="site-shell section-space border-t border-[var(--line)]">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <p className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">02 — About</p>
        </div>

        <div className="lg:col-span-9">
          <motion.h2
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: EASE_OUT }}
            className="text-[var(--step-3)] font-light leading-[1.08] tracking-[-0.03em] text-[var(--fg)]"
          >
            {about.headline}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, delay: 0.08, ease: EASE_OUT }}
            className="mt-7 max-w-2xl text-[var(--step-1)] font-light text-[var(--fg-soft)]"
          >
            {about.bio}
          </motion.p>

          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {about.stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: i * 0.06, ease: EASE_OUT }}
                className="surface-card p-5"
              >
                <p className="text-[var(--step-2)] font-normal tracking-[-0.03em] text-[var(--fg)]">
                  {stat.value}
                </p>
                <p className="mt-2 font-mono text-[var(--step--1)] text-[var(--fg-soft)]">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>

          <div className="mt-14 border-t border-[var(--line)] pt-6">
            <p className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">Worked with</p>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
              {about.workedWith.map((client) => (
                <span
                  key={client}
                  className="text-[var(--step-0)] text-[var(--fg-soft)] transition-colors hover:text-[var(--fg)]"
                >
                  {client}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}