import Link from "next/link";

const modules = [
  {
    name: "Marketplace",
    desc: "List products, reach buyers worldwide, and manage inventory from one dashboard.",
    icon: "🌐",
    color: "from-blue-500/10 to-blue-600/5",
  },
  {
    name: "Trade Compliance",
    desc: "HS codes, restricted country checks, and export rules built into every transaction.",
    icon: "✅",
    color: "from-emerald-500/10 to-emerald-600/5",
  },
  {
    name: "AI Assistant",
    desc: "Generate descriptions, suggest HS codes, and get compliance summaries instantly.",
    icon: "✨",
    color: "from-violet-500/10 to-violet-600/5",
  },
  {
    name: "Logistics",
    desc: "Shipping quotes, carrier integration, and real-time tracking for global deliveries.",
    icon: "📦",
    color: "from-amber-500/10 to-amber-600/5",
  },
  {
    name: "Payments",
    desc: "Secure Stripe checkout with multi-step order lifecycle and seller notifications.",
    icon: "💳",
    color: "from-rose-500/10 to-rose-600/5",
  },
  {
    name: "Trade Documents",
    desc: "Auto-generate invoices, packing lists, and certificates ready for customs.",
    icon: "📄",
    color: "from-cyan-500/10 to-cyan-600/5",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-brand-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-700">
            Platform Modules
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold text-slate-900 md:text-4xl">
            Everything you need to{" "}
            <span className="text-brand-600">trade globally</span>
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            One intelligent ecosystem — from product listing to payment, shipping, and documentation.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => (
            <div
              key={mod.name}
              className={`group relative h-full overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br ${mod.color} bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover`}
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm ring-1 ring-slate-200/80 transition group-hover:scale-110">
                {mod.icon}
              </div>
              <h3 className="text-lg font-semibold text-slate-900">{mod.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{mod.desc}</p>
              <div className="mt-4 h-0.5 w-0 bg-brand-600 transition-all duration-300 group-hover:w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const steps = [
    {
      step: "01",
      title: "List or discover products",
      desc: "Sellers publish globally; buyers search, filter, and compare with full product details.",
    },
    {
      step: "02",
      title: "Compliance check runs automatically",
      desc: "HS codes, origin/destination rules, and restricted flags are verified before checkout.",
    },
    {
      step: "03",
      title: "Pay, ship, and document",
      desc: "Stripe payment, logistics tracking, and trade PDFs generated — all in one flow.",
    },
  ];

  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-sky-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-sky-600">
            How it works
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold text-slate-900 md:text-4xl">
            From listing to delivery in three steps
          </h2>
        </div>

        <div className="relative mt-16">
          <div className="absolute left-0 right-0 top-8 hidden h-0.5 bg-gradient-to-r from-transparent via-brand-300 to-transparent md:block" />
          <div className="grid gap-10 md:grid-cols-3">
            {steps.map((item) => (
              <div key={item.step} className="relative text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 font-display text-xl font-bold text-white shadow-glow-sm">
                  {item.step}
                </div>
                <h3 className="mt-6 text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CtaSection() {
  return (
    <section
      className="relative overflow-hidden py-24"
      style={{
        background: "linear-gradient(135deg, #0f1a5c 0%, #1530be 50%, #172d95 100%)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-hero-glow opacity-60" />
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:48px_48px] opacity-20" />

      <div className="relative mx-auto max-w-4xl px-6 text-center">
        <h2 className="font-display text-3xl font-bold text-white md:text-5xl">
          Ready to trade without borders?
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-blue-100">
          Join sellers and buyers building the future of compliant global commerce on SKYAI.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/auth/register?role=seller"
            className="group inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 font-semibold text-brand-800 shadow-lg transition hover:scale-105"
          >
            Start selling free
            <span className="transition group-hover:translate-x-1">→</span>
          </Link>
          <Link
            href="/auth/login"
            className="inline-flex items-center rounded-xl border border-white/40 px-8 py-4 font-semibold text-white transition hover:bg-white/10"
          >
            Sign in to your account
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden pt-24 pb-16"
      style={{
        background: "linear-gradient(180deg, #0f1a5c 0%, #172d95 55%, #1a4bff 100%)",
        minHeight: "calc(100vh - 0px)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-hero-glow" />
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:64px_64px] opacity-30" />
      <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 top-40 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl" />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center px-6 py-12 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm text-blue-100 backdrop-blur-sm">
          <span className="inline-flex h-2 w-2 rounded-full bg-cyan-400" />
          AI-powered global trade platform
        </span>

        <h1 className="mt-8 max-w-4xl font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
          Global trade,{" "}
          <span className="text-cyan-300">simplified by AI</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-blue-100 sm:text-lg md:text-xl">
          Marketplace, compliance, logistics, payments, and trade documentation — unified in one
          intelligent platform built for modern importers and exporters.
        </p>

        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
          <Link
            href="/auth/register?role=seller"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 font-semibold text-brand-800 shadow-lg transition hover:scale-105"
          >
            Start selling →
          </Link>
          <Link
            href="/marketplace"
            className="inline-flex items-center rounded-xl border border-white/30 px-8 py-4 font-semibold text-white transition hover:bg-white/10"
          >
            Browse marketplace
          </Link>
        </div>

        <div className="mt-16 w-full max-w-3xl">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-1 shadow-2xl backdrop-blur-xl">
            <div className="rounded-xl bg-slate-900/90 p-4 md:p-6">
              <div className="flex items-center gap-2 border-b border-white/10 pb-4">
                <div className="h-3 w-3 rounded-full bg-red-400" />
                <div className="h-3 w-3 rounded-full bg-amber-400" />
                <div className="h-3 w-3 rounded-full bg-emerald-400" />
                <span className="ml-2 text-xs text-slate-400">SKYAI Dashboard</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 md:gap-4">
                {[
                  { label: "Orders", value: "248", trend: "+12%" },
                  { label: "Revenue", value: "$84K", trend: "+8%" },
                  { label: "Compliance", value: "100%", trend: "✓" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-white/10 bg-white/5 p-3 text-left md:p-4"
                  >
                    <p className="text-xs text-slate-400">{item.label}</p>
                    <p className="mt-1 font-display text-lg font-bold text-white md:text-xl">
                      {item.value}
                    </p>
                    <p className="mt-1 text-xs text-emerald-400">{item.trend}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ModulesSection() {
  return <FeaturesSection />;
}
