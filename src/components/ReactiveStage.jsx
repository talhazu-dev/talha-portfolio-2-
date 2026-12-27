export default function ReactiveStage() {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 overflow-hidden"
      style={{ zIndex: "var(--z-stage)" }}
    >
      <div className="stage-grid absolute inset-0 opacity-60" />
      <div className="stage-orb-blue absolute -top-[18vh] right-[6vw] h-[64vh] w-[64vh] rounded-full blur-3xl" />
      <div className="stage-orb-warm absolute bottom-[5vh] -left-[10vw] h-[58vh] w-[58vh] rounded-full blur-3xl" />
    </div>
  );
}