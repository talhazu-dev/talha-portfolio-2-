export default function PrintableResume({ data }) {
  const allProjects = [...data.work.featured, ...data.work.more];

  return (
    <div className="print-only hidden bg-white p-2 text-black">
      <h1 className="text-2xl font-bold">{data.brand.name}</h1>
      <p className="text-sm text-neutral-700">
        {data.hero.role} · {data.brand.city}
      </p>
      <p className="mt-1 text-xs text-neutral-600">{data.brand.email}</p>

      <section className="mt-6">
        <h2 className="border-b border-neutral-300 pb-1 text-xs font-bold uppercase tracking-wider">
          Profile
        </h2>
        <p className="mt-2 text-xs leading-relaxed">{data.about.bio}</p>
      </section>

      <section className="mt-5">
        <h2 className="border-b border-neutral-300 pb-1 text-xs font-bold uppercase tracking-wider">
          Experience
        </h2>
        <div className="mt-2 space-y-2">
          {[...data.experience.now, ...data.experience.before].map((item) => (
            <div key={item.title} className="text-xs">
              <strong>{item.title}</strong> — {item.role}
              <p className="text-neutral-700">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="border-b border-neutral-300 pb-1 text-xs font-bold uppercase tracking-wider">
          Selected Work
        </h2>
        <div className="mt-2 space-y-2.5">
          {allProjects.map((p) => (
            <div key={p.slug} className="text-xs">
              <strong>{p.title}</strong> — {p.role}
              <p className="text-neutral-700">{p.summary}</p>
              <p className="text-[10px] text-neutral-500">{p.stack?.join(", ")}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="border-b border-neutral-300 pb-1 text-xs font-bold uppercase tracking-wider">
          Technology &amp; Skills
        </h2>
        <div className="mt-2 space-y-1 text-xs">
          {data.expertise.map((e) => (
            <p key={e.id}>
              <strong>{e.title}:</strong> {e.technologies.join(", ")}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}