"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/utils";
import { useCart } from "@/hooks/useCart";

export function Header({ solid = false }: { solid?: boolean } = {}) {
  const [scrolledPast, setScrolledPast] = useState(false);
  const { items } = useCart();
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    if (solid) return;
    const onScroll = () => setScrolledPast(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [solid]);

  // `solid` is for pages with a plain light background (no dark hero behind the
  // header) — the transparent/white-text style is only legible over a dark hero.
  const scrolled = solid || scrolledPast;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-xl"
          : "bg-transparent"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className={cn(
            "font-display text-2xl font-bold tracking-tight transition",
            scrolled ? "text-brand-700" : "text-white"
          )}
        >
          SKY<span className={scrolled ? "text-sky-600" : "text-sky-300"}>AI</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/marketplace"
            className={cn(
              "text-sm font-medium transition hover:opacity-80",
              scrolled ? "text-slate-600 hover:text-brand-600" : "text-white/90 hover:text-white"
            )}
          >
            Marketplace
          </Link>
          <Link
            href="/#features"
            className={cn(
              "text-sm font-medium transition hover:opacity-80",
              scrolled ? "text-slate-600 hover:text-brand-600" : "text-white/90 hover:text-white"
            )}
          >
            Features
          </Link>
          <Link
            href="/cart"
            className={cn(
              "relative text-sm font-medium transition hover:opacity-80",
              scrolled ? "text-slate-600 hover:text-brand-600" : "text-white/90 hover:text-white"
            )}
          >
            Cart
            {cartCount > 0 && (
              <span className="absolute -right-3 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          <Link
            href="/auth/login"
            className={cn(
              "text-sm font-medium transition hover:opacity-80",
              scrolled ? "text-slate-600 hover:text-brand-600" : "text-white/90 hover:text-white"
            )}
          >
            Login
          </Link>
          <Link
            href="/auth/register"
            className={cn(
              "rounded-xl px-5 py-2.5 text-sm font-semibold transition hover:scale-105",
              scrolled
                ? "bg-brand-600 text-white shadow-sm hover:bg-brand-700"
                : "bg-white text-brand-800 shadow-glow-sm hover:bg-blue-50"
            )}
          >
            Get Started
          </Link>
        </nav>

        <Link
          href="/auth/register"
          className={cn(
            "rounded-xl px-4 py-2 text-sm font-semibold md:hidden",
            scrolled ? "bg-brand-600 text-white" : "bg-white text-brand-800"
          )}
        >
          Get Started
        </Link>
      </div>
    </header>
  );
}
