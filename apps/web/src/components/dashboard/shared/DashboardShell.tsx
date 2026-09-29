"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/utils";
import { logout } from "@/hooks/useAuth";
import type { UserRole } from "@/models";

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  BUYER: [
    { label: "Overview", href: "/dashboard/buyer", icon: "◻" },
    { label: "Orders", href: "/dashboard/buyer/orders", icon: "▥" },
    { label: "Marketplace", href: "/marketplace", icon: "◈" },
    { label: "Cart", href: "/cart", icon: "◧" },
    { label: "Profile", href: "/profile", icon: "◐" },
  ],
  SELLER: [
    { label: "Overview", href: "/dashboard/seller", icon: "◻" },
    { label: "Products", href: "/dashboard/seller/products", icon: "▤" },
    { label: "Orders", href: "/dashboard/seller/orders", icon: "▥" },
    { label: "Marketplace", href: "/marketplace", icon: "◈" },
    { label: "Profile", href: "/profile", icon: "◐" },
  ],
  ADMIN: [
    { label: "Overview", href: "/dashboard/admin", icon: "◻" },
    { label: "Orders", href: "/dashboard/admin/orders", icon: "▥" },
    { label: "Users", href: "/dashboard/admin/users", icon: "◐" },
    { label: "Products", href: "/dashboard/admin/products", icon: "▤" },
    { label: "HS Codes", href: "/dashboard/admin/hs-codes", icon: "◈" },
    { label: "Countries", href: "/dashboard/admin/countries", icon: "⛶" },
    { label: "Marketplace", href: "/marketplace", icon: "◈" },
    { label: "Profile", href: "/profile", icon: "◐" },
  ],
};

interface DashboardShellProps {
  role: UserRole;
  userName: string;
  title: string;
  children: React.ReactNode;
}

export function DashboardShell({ role, userName, title, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const navItems = NAV_BY_ROLE[role];

  return (
    <div className="fixed inset-0 flex overflow-hidden bg-slate-50">
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="flex h-16 items-center gap-2 border-b border-slate-100 px-6">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
            S
          </span>
          <span className="font-display text-lg font-bold text-slate-900">
            SKY<span className="text-brand-600">AI</span>
          </span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-6">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                  active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                <span className="text-base leading-none">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <button
            onClick={() => logout(router)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:bg-slate-50 hover:text-red-600"
          >
            <span className="text-base leading-none">⏻</span>
            Log out
          </button>
        </div>
      </aside>

      <div className="flex h-screen flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-600 text-xs font-bold text-white">
              S
            </span>
            <span className="font-display text-base font-bold text-slate-900">SKYAI</span>
          </div>
          <h1 className="hidden text-lg font-semibold text-slate-900 lg:block">{title}</h1>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:inline">{userName}</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
              {role}
            </span>
            <button
              onClick={() => logout(router)}
              className="rounded-lg px-2 py-1 text-sm text-slate-400 hover:text-red-600 lg:hidden"
            >
              ⏻
            </button>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 lg:px-8 lg:py-8">
          <h1 className="mb-6 text-xl font-semibold text-slate-900 lg:hidden">{title}</h1>
          {children}
        </main>
      </div>
    </div>
  );
}
