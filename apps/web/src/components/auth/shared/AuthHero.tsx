import Link from "next/link";
import { AuthBrand } from "./AuthBrand";

const copy = {
  login: {
    title: "Trade globally with confidence",
    subtitle:
      "Access your dashboard to manage orders, track shipments, and grow your international business.",
    bullets: [
      "Real-time order & shipment tracking",
      "Built-in trade compliance checks",
      "Secure payments & documentation",
    ],
  },
  register: {
    title: "Start your global trade journey",
    subtitle:
      "Create an account in minutes. Buy or sell internationally with AI-powered compliance built in.",
    bullets: [
      "Reach buyers in 120+ countries",
      "AI-assisted product listings",
      "Automated trade documents",
    ],
  },
};

interface AuthHeroProps {
  variant: "login" | "register";
}

export function AuthHero({ variant }: AuthHeroProps) {
  const content = copy[variant];

  return (
    <div
      className="relative flex min-h-full flex-col justify-between px-10 py-12 xl:px-14 xl:py-16"
      style={{ background: "#0f1a5c" }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(51,102,255,0.25)_0%,_transparent_60%)]" />

      <div className="relative">
        <AuthBrand light />
      </div>

      <div className="relative max-w-md space-y-6">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-cyan-400/90">
            Global trade platform
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold leading-snug text-white xl:text-4xl">
            {content.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300">{content.subtitle}</p>
        </div>

        <ul className="space-y-3">
          {content.bullets.map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm text-slate-300">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs text-cyan-300">
                ✓
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative">
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} SKYAI · Trusted by global traders
        </p>
      </div>
    </div>
  );
}
