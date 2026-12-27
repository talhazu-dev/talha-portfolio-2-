import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function CaseStudyModal({ project, onClose }) {
  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="no-print fixed inset-0 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          style={{ zIndex: "var(--z-overlay)" }}
        >
          <motion.div
            data-lenis-prevent
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.42, ease: EASE_OUT }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[var(--line-strong)] p-7 sm:p-10"
            style={{
              background: "var(--surface-solid)",
              color: "var(--fg)",
              borderRadius: "var(--radius-l)",
              boxShadow: "var(--shadow)",
            }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] pb-5">
              <div>
                <p
                  className="font-mono text-[var(--step--1)]"
                  style={{ color: "var(--accent-ink)" }}
                >
                  {project.domain}
                </p>
                <h3 className="mt-2 text-[var(--step-2)] font-light tracking-[-0.025em]">
                  {project.title}
                </h3>
                <p className="mt-1 font-mono text-[var(--step--1)] text-[var(--fg-soft)]">
                  {project.role}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-full border border-[var(--line)] p-2.5 text-[var(--fg-soft)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-6 space-y-6 text-[var(--step-0)] text-[var(--fg-soft)]">
              <p className="text-[var(--fg)]">{project.summary}</p>
              {project.challenge && (
                <div>
                  <h4 className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">
                    Challenge
                  </h4>
                  <p className="mt-2">{project.challenge}</p>
                </div>
              )}
              {project.solution && (
                <div>
                  <h4 className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">
                    Approach &amp; Architecture
                  </h4>
                  <p className="mt-2">{project.solution}</p>
                </div>
              )}
              {project.impact?.length > 0 && (
                <div>
                  <h4 className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">
                    Outcomes
                  </h4>
                  <ul className="mt-2 space-y-1.5">
                    {project.impact.map((m) => (
                      <li
                        key={m}
                        className="font-mono text-[var(--step--1)]"
                        style={{ color: "var(--accent-ink)" }}
                      >
                        — {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <h4 className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">Stack</h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {project.stack?.map((s) => (
                    <span
                      key={s}
                      className="rounded-[var(--radius-s)] border border-[var(--line)] px-3 py-1 font-mono text-[var(--step--1)] text-[var(--fg)]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {project.liveUrl && (
              <div className="mt-8 border-t border-[var(--line)] pt-5">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-[var(--step--1)] text-white hover:opacity-90"
                  style={{ background: "var(--blue)" }}
                >
                  Visit live project <ArrowUpRight size={14} />
                </a>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}