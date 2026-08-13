import Link from "next/link";

export function AuthBrand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold ${
          light ? "bg-white text-brand-700" : "bg-brand-600 text-white"
        }`}
      >
        S
      </span>
      <span
        className={`font-display text-xl font-bold tracking-tight ${
          light ? "text-white" : "text-slate-900"
        }`}
      >
        SKY<span className={light ? "text-cyan-300" : "text-brand-600"}>AI</span>
      </span>
    </Link>
  );
}
