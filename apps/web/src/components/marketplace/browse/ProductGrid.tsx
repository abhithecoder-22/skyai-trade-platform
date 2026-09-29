"use client";

import { useGetProductsQuery } from "@/services";
import { Pagination } from "@/components/dashboard/shared";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProductCard } from "./ProductCard";
import { PRICE_MIN, PRICE_MAX, type MarketplaceFilterValues } from "./MarketplaceFilters";
import type { ProductSort } from "@/models";

const PAGE_SIZE = 12;

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "title_asc", label: "Title: A to Z" },
];

interface ProductGridProps {
  filters: MarketplaceFilterValues;
  onFiltersChange: (value: MarketplaceFilterValues) => void;
  page: number;
  onPageChange: (page: number) => void;
}

export function ProductGrid({ filters, onFiltersChange, page, onPageChange }: ProductGridProps) {
  const { data, isLoading, isError } = useGetProductsQuery({
    page,
    limit: PAGE_SIZE,
    search: filters.search || undefined,
    category: filters.categories.length ? filters.categories.join(",") : undefined,
    currency: filters.currencies.length ? filters.currencies.join(",") : undefined,
    country: filters.country || undefined,
    hsCode: filters.hsCode || undefined,
    minPrice: filters.priceRange[0] > PRICE_MIN ? filters.priceRange[0] : undefined,
    maxPrice: filters.priceRange[1] < PRICE_MAX ? filters.priceRange[1] : undefined,
    hasImages: filters.hasImages || undefined,
    sort: filters.sort,
  });

  const total = data?.meta.total ?? 0;
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {isLoading ? "Loading…" : total === 0 ? "No results" : `Showing ${rangeStart}–${rangeEnd} of ${total}`}
        </p>
        <Select value={filters.sort} onValueChange={(sort) => onFiltersChange({ ...filters, sort: sort as ProductSort })}>
          <SelectTrigger className="h-9 w-auto min-w-[170px] bg-white text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          Failed to load products. Please try again later.
        </div>
      ) : (data?.data.length ?? 0) === 0 ? (
        <div className="rounded-xl border bg-white p-12 text-center">
          <p className="text-gray-500">No products match your filters. Try broadening your search.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(data?.data ?? []).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {total > PAGE_SIZE && (
            <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <Pagination page={page} limit={PAGE_SIZE} total={total} onPageChange={onPageChange} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
