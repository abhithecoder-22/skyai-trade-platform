const stats = [
  { value: "120+", label: "Countries supported" },
  { value: "99.9%", label: "Compliance accuracy" },
  { value: "< 5 min", label: "Average checkout" },
  { value: "24/7", label: "AI trade assistant" },
];

export function StatsSection() {
  return (
    <section className="relative border-y border-slate-200/80 bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-slate-200/80 md:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="group px-6 py-10 text-center transition hover:bg-brand-50/50 md:py-12"
          >
            <p className="font-display text-3xl font-bold text-brand-700 md:text-4xl">{stat.value}</p>
            <p className="mt-2 text-sm text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
