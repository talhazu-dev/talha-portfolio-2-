import { motion } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { useLocalClock } from "../hooks/useLocalClock";

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function Hero({ brand, hero, ready, onSelectPillar }) {
  const { hour, minute, colonVisible } = useLocalClock(brand.timezone);

  return (
    <section
      id="home"
      className="site-shell relative flex min-h-screen flex-col justify-between pt-28 pb-10 md:pt-32"
    >
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={ready ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: EASE_OUT }}
        className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5 font-mono text-[var(--step--1)] text-[var(--fg-faint)]"
      >
        <span>{brand.ambientLabel}</span>
        <div className="flex flex-wrap items-center gap-4">
          <a href={`mailto:${brand.email}`} data-cursor="Email" className="hover:text-[var(--fg)]">
            {brand.email}
          </a>
          <span>{brand.city}</span>
        </div>
      </motion.div>

      <div className="my-auto py-14">
        <div className="space-y-1">
          {[hero.headlineLine1, hero.headlineLine2, hero.headlineLine3].map((line, i) => (
            <div key={line} className="overflow-hidden">
              <motion.h1
                initial={{ y: "108%" }}
                animate={ready ? { y: 0 } : {}}
                transition={{ duration: 0.9, delay: 0.08 + i * 0.09, ease: EASE_OUT }}
                className="text-[var(--step-4)] font-light leading-[0.98] tracking-[-0.04em]"
                style={{ color: i === 2 ? "var(--fg-soft)" : "var(--fg)" }}
              >
                {line}
              </motion.h1>
            </div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.85, delay: 0.38, ease: EASE_OUT }}
          className="mt-10 grid gap-8 md:grid-cols-12 md:items-end"
        >
          <p className="max-w-xl text-[var(--step-1)] font-light leading-relaxed text-[var(--fg-soft)] md:col-span-6">
            {hero.subhead}
          </p>

          <div
            className="flex flex-col gap-1 border-l-2 pl-4 md:col-span-3"
            style={{ borderColor: "var(--blue)" }}
          >
            <span className="font-mono text-[var(--step--1)] text-[var(--fg)]">
              {hero.badgeTitle}
            </span>
            <span className="text-[var(--step--1)] text-[var(--fg-soft)]">{hero.badgeSub}</span>
          </div>

          <ul className="space-y-1.5 md:col-span-3">
            {hero.disciplines.map((d) => (
              <li key={d.label}>
                <a
                  href={d.href}
                  onClick={() => onSelectPillar?.(d.tabId)}
                  className="group flex items-center justify-between border-b border-[var(--line)] pb-1 font-mono text-[var(--step--1)] text-[var(--fg-soft)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
                >
                  <span>{d.label}</span>
                  <ArrowDownRight
                    size={13}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-[var(--accent-ink)]"
                  />
                </a>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 0.65, duration: 0.7 }}
        className="flex flex-wrap items-end justify-between gap-6 border-t border-[var(--line)] pt-6"
      >
        <div className="grid grid-cols-2 gap-x-10 gap-y-4 sm:grid-cols-3">
          <div>
            <p className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">Role</p>
            <p className="mt-1 text-[var(--step--1)] text-[var(--fg)]">{hero.role}</p>
          </div>
          <div>
            <p className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">Based in</p>
            <p className="mt-1 text-[var(--step--1)] text-[var(--fg)]">{brand.city}</p>
          </div>
          <div>
            <p className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">Local time</p>
            <p className="mt-1 font-mono text-[var(--step--1)] text-[var(--fg)]">
              {hour}
              <span className={colonVisible ? "opacity-100" : "opacity-25"}>:</span>
              {minute}
            </p>
          </div>
        </div>

        <a
          href="#about"
          data-cursor="Scroll"
          className="flex items-center gap-2 font-mono text-[var(--step--1)] text-[var(--fg-soft)] transition-colors hover:text-[var(--accent-ink)]"
        >
          <span>Scroll</span>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          >
            ↓
          </motion.span>
        </a>
      </motion.div>
    </section>
  );
}