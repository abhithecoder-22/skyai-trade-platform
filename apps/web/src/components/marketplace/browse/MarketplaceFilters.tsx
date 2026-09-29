"use client";

import { PRODUCT_CATEGORIES } from "@/utils";
import { PriceRangeSlider } from "./PriceRangeSlider";
import type { ProductSort } from "@/models";

const COMMON_CURRENCIES = ["USD", "EUR", "GBP", "INR", "AUD", "CAD", "JPY", "CNY"];

export const PRICE_MIN = 0;
export const PRICE_MAX = 100_000;
const PRICE_STEP = 100;

export interface MarketplaceFilterValues {
  search: string;
  categories: string[];
  currencies: string[];
  country: string;
  hsCode: string;
  priceRange: [number, number];
  hasImages: boolean;
  sort: ProductSort;
}

export const DEFAULT_MARKETPLACE_FILTERS: MarketplaceFilterValues = {
  search: "",
  categories: [],
  currencies: [],
  country: "",
  hsCode: "",
  priceRange: [PRICE_MIN, PRICE_MAX],
  hasImages: false,
  sort: "newest",
};

interface MarketplaceFiltersProps {
  value: MarketplaceFilterValues;
  onChange: (value: MarketplaceFilterValues) => void;
}

function toggle(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

function CheckboxRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-slate-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 shrink-0 rounded border-slate-300 text-brand-600 focus:ring-brand-500/20"
      />
      {label}
    </label>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-3 text-sm font-semibold text-slate-900">{children}</h3>;
}

export function MarketplaceFilters({ value, onChange }: MarketplaceFiltersProps) {
  const set = <K extends keyof MarketplaceFilterValues>(key: K, val: MarketplaceFilterValues[K]) =>
    onChange({ ...value, [key]: val });

  const activeCount =
    value.categories.length +
    value.currencies.length +
    (value.country ? 1 : 0) +
    (value.hsCode ? 1 : 0) +
    (value.hasImages ? 1 : 0) +
    (value.priceRange[0] !== PRICE_MIN || value.priceRange[1] !== PRICE_MAX ? 1 : 0);

  return (
    <aside className="w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white sm:w-72">
      <div className="flex items-center justify-between bg-slate-900 px-5 py-4">
        <h2 className="text-base font-semibold text-white">Filters</h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => onChange(DEFAULT_MARKETPLACE_FILTERS)}
            className="text-xs font-medium text-slate-300 hover:text-white"
          >
            Clear ({activeCount})
          </button>
        )}
      </div>

      <div className="p-5">
        <input
          type="text"
          value={value.search}
          onChange={(e) => set("search", e.target.value)}
          placeholder="Search products…"
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      <div className="border-t border-slate-100 px-5 py-5">
        <SectionHeading>Price</SectionHeading>
        <PriceRangeSlider
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={PRICE_STEP}
          value={value.priceRange}
          onChange={(priceRange) => set("priceRange", priceRange)}
          currencyLabel="$"
        />
      </div>

      <div className="border-t border-slate-100 px-5 py-5">
        <SectionHeading>Category</SectionHeading>
        <div className="scrollbar-thin max-h-64 space-y-0.5 overflow-y-auto pr-1">
          {PRODUCT_CATEGORIES.map((c) => (
            <CheckboxRow
              key={c}
              label={c}
              checked={value.categories.includes(c)}
              onChange={() => set("categories", toggle(value.categories, c))}
            />
          ))}
        </div>
      </div>

      <div className="border-t border-slate-100 px-5 py-5">
        <SectionHeading>Currency</SectionHeading>
        <div className="grid grid-cols-2 gap-x-2">
          {COMMON_CURRENCIES.map((c) => (
            <CheckboxRow
              key={c}
              label={c}
              checked={value.currencies.includes(c)}
              onChange={() => set("currencies", toggle(value.currencies, c))}
            />
          ))}
        </div>
      </div>

      <div className="border-t border-slate-100 px-5 py-5">
        <SectionHeading>Origin country</SectionHeading>
        <input
          type="text"
          value={value.country}
          onChange={(e) => set("country", e.target.value.toUpperCase())}
          placeholder="ISO code, e.g. US"
          maxLength={2}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      <div className="border-t border-slate-100 px-5 py-5">
        <SectionHeading>HS code</SectionHeading>
        <input
          type="text"
          value={value.hsCode}
          onChange={(e) => set("hsCode", e.target.value)}
          placeholder="e.g. 0901"
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      <div className="border-t border-slate-100 px-5 py-5">
        <CheckboxRow label="Has photos only" checked={value.hasImages} onChange={() => set("hasImages", !value.hasImages)} />
      </div>
    </aside>
  );
}
