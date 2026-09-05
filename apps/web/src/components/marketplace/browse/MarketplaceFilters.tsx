"use client";

import { PRODUCT_CATEGORIES } from "@/utils";

export interface MarketplaceFilterValues {
  search: string;
  category: string;
  country: string;
}

interface MarketplaceFiltersProps {
  value: MarketplaceFilterValues;
  onChange: (value: MarketplaceFilterValues) => void;
}

export function MarketplaceFilters({ value, onChange }: MarketplaceFiltersProps) {
  return (
    <div className="mb-6 flex flex-wrap gap-3">
      <input
        type="text"
        value={value.search}
        onChange={(e) => onChange({ ...value, search: e.target.value })}
        placeholder="Search products…"
        className="h-10 flex-1 min-w-[200px] rounded-lg border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
      />
      <select
        value={value.category}
        onChange={(e) => onChange({ ...value, category: e.target.value })}
        className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
      >
        <option value="">All categories</option>
        {PRODUCT_CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <input
        type="text"
        value={value.country}
        onChange={(e) => onChange({ ...value, country: e.target.value.toUpperCase() })}
        placeholder="Origin (e.g. US)"
        maxLength={2}
        className="h-10 w-32 rounded-lg border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
      />
    </div>
  );
}
