import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, Check, Copy, Printer } from "lucide-react";

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function ContactFooter({ brand, contact }) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  const copyText = async (text, setter) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 1800);
    } catch {
      setter(false);
    }
  };

  return (
    <footer id="contact" className="no-print site-shell border-t border-[var(--line)] pt-28 pb-12">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <p className="font-mono text-[var(--step--1)] text-[var(--fg-faint)]">06 — Contact</p>
        </div>

        <div className="lg:col-span-9">
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, ease: EASE_OUT }}
            className="text-[var(--step-4)] font-light leading-[0.98] tracking-[-0.04em] text-[var(--fg)]"
          >
            {contact.headline}
          </motion.h2>

          <p className="mt-6 max-w-xl text-[var(--step-1)] font-light text-[var(--fg-soft)]">
            {contact.subhead}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${brand.email}`}
              data-cursor="Email"
              className="text-[var(--step-2)] font-light text-[var(--fg)] underline decoration-[var(--line-strong)] underline-offset-8 transition-colors hover:text-[var(--accent-ink)]"
            >
              {brand.email}
            </a>
            <button
              type="button"
              data-cursor="Copy"
              onClick={() => copyText(brand.email, setCopiedEmail)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2 font-mono text-[var(--step--1)] text-[var(--fg-soft)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
            >
              {copiedEmail ? (
                <>
                  <Check size={13} style={{ color: "var(--blue)" }} /> Copied
                </>
              ) : (
                <>
                  <Copy size={13} /> Copy email
                </>
              )}
            </button>
          </div>

          <div className="mt-12 grid gap-3 border-t border-[var(--line)] pt-8 sm:grid-cols-2">
            {contact.socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="surface-card group flex items-center justify-between px-5 py-4"
              >
                <span className="font-mono text-[var(--step--1)] text-[var(--fg-soft)]">
                  {s.label}
                </span>
                <span className="flex items-center gap-2 font-mono text-[var(--step--1)] text-[var(--fg)] group-hover:text-[var(--accent-ink)]">
                  {s.handle} <ArrowUpRight size={13} />
                </span>
              </a>
            ))}

            <button
              type="button"
              data-cursor="PDF"
              onClick={() => window.print()}
              className="surface-card group flex items-center justify-between px-5 py-4 text-left"
            >
              <span className="flex items-center gap-2 font-mono text-[var(--step--1)] text-[var(--fg-soft)]">
                <Printer size={13} /> Save résumé
              </span>
              <span className="font-mono text-[var(--step--1)] text-[var(--fg)] group-hover:text-[var(--accent-ink)]">
                Print or save as PDF
              </span>
            </button>
          </div>

          {contact.coupon?.enabled && (
            <div className="plate-card mt-10 flex flex-wrap items-center justify-between gap-4 p-6">
              <p className="text-[var(--step-0)]" style={{ color: "var(--plate-soft)" }}>
                {contact.coupon.message}{" "}
                <strong className="font-mono" style={{ color: "var(--warm)" }}>
                  {contact.coupon.code}
                </strong>{" "}
                {contact.coupon.perk}
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => copyText(contact.coupon.code, setCopiedCoupon)}
                  className="rounded-full border px-3.5 py-1.5 font-mono text-[var(--step--1)]"
                  style={{ borderColor: "var(--plate-line)", color: "var(--plate-fg)" }}
                >
                  {copiedCoupon ? "Copied!" : "Copy code"}
                </button>
                <a
                  href={`mailto:${brand.email}?subject=${encodeURIComponent(
                    `Free consultation — ${contact.coupon.code}`
                  )}`}
                  className="rounded-full px-4 py-1.5 font-mono text-[var(--step--1)] text-white hover:opacity-90"
                  style={{ background: "var(--blue)" }}
                >
                  Claim it by email
                </a>
              </div>
            </div>
          )}

          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-6 font-mono text-[var(--step--1)] text-[var(--fg-faint)]">
            <span>
              © {brand.year} {brand.name} · {brand.city}
            </span>
            <a
              href="#home"
              className="inline-flex items-center gap-1.5 text-[var(--fg-soft)] hover:text-[var(--fg)]"
            >
              Back to top <ArrowUp size={13} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}