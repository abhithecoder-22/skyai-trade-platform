"use client";

import { useGetProductsQuery } from "@/services";
import { Pagination } from "@/components/dashboard/shared";
import { ProductCard } from "./ProductCard";
import type { MarketplaceFilterValues } from "./MarketplaceFilters";

const PAGE_SIZE = 12;

interface ProductGridProps {
  filters: MarketplaceFilterValues;
  page: number;
  onPageChange: (page: number) => void;
}

export function ProductGrid({ filters, page, onPageChange }: ProductGridProps) {
  const { data, isLoading, isError } = useGetProductsQuery({
    page,
    limit: PAGE_SIZE,
    search: filters.search || undefined,
    category: filters.category || undefined,
    country: filters.country || undefined,
  });

  if (isLoading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-72 animate-pulse rounded-xl bg-gray-100" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
        Failed to load products. Please try again later.
      </div>
    );
  }

  const products = data?.data ?? [];

  if (products.length === 0) {
    return (
      <div className="rounded-xl border bg-white p-12 text-center">
        <p className="text-gray-500">No products match your filters. Try broadening your search.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      {(data?.meta.total ?? 0) > PAGE_SIZE && (
        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <Pagination page={page} limit={PAGE_SIZE} total={data?.meta.total ?? 0} onPageChange={onPageChange} />
        </div>
      )}
    </>
  );
}
