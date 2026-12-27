import { AnimatePresence, motion } from "framer-motion";
import { Clock, X } from "lucide-react";

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function ArticleModal({ article, onClose }) {
  return (
    <AnimatePresence>
      {article && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="no-print fixed inset-0 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          style={{ zIndex: "var(--z-overlay)" }}
        >
          <motion.article
            data-lenis-prevent
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[var(--line-strong)] p-7 sm:p-10"
            style={{
              background: "var(--surface-solid)",
              color: "var(--fg)",
              borderRadius: "var(--radius-l)",
              boxShadow: "var(--shadow)",
            }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] pb-5">
              <div>
                <p className="flex items-center gap-2 font-mono text-[var(--step--1)] text-[var(--fg-faint)]">
                  <Clock size={12} /> {article.date} · {article.readTime}
                </p>
                <h3 className="mt-2 text-[var(--step-2)] font-light tracking-[-0.02em]">
                  {article.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close article"
                className="rounded-full border border-[var(--line)] p-2.5 text-[var(--fg-soft)] hover:text-[var(--fg)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-6 space-y-4 text-[var(--step-0)] leading-relaxed text-[var(--fg-soft)]">
              {article.body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}