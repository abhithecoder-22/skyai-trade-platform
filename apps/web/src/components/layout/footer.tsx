import Link from "next/link";

const links = {
  product: [
    { label: "Marketplace", href: "/marketplace" },
    { label: "Features", href: "/#features" },
    { label: "For Sellers", href: "/auth/register?role=seller" },
  ],
  company: [
    { label: "About", href: "/" },
    { label: "Contact", href: "/" },
  ],
  legal: [
    { label: "Privacy", href: "/" },
    { label: "Terms", href: "/" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link href="/" className="font-display text-2xl font-bold text-brand-700">
              SKY<span className="text-sky-600">AI</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">
              AI-powered global trade platform — compliance, logistics, payments, and documentation
              in one ecosystem.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Product</h4>
            <ul className="mt-4 space-y-3">
              {links.product.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-500 transition hover:text-brand-600"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Company</h4>
            <ul className="mt-4 space-y-3">
              {links.company.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-500 transition hover:text-brand-600"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Legal</h4>
            <ul className="mt-4 space-y-3">
              {links.legal.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-500 transition hover:text-brand-600"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 md:flex-row">
          <p className="text-sm text-slate-400">
            &copy; {new Date().getFullYear()} SKYAI. All rights reserved.
          </p>
          <p className="text-sm text-slate-400">Built for global commerce.</p>
        </div>
      </div>
    </footer>
  );
}
