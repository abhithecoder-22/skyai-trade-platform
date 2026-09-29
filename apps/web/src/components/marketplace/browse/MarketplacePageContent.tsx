"use client";

import { useState } from "react";
import { ProductGrid } from "./ProductGrid";
import { MarketplaceFilters, DEFAULT_MARKETPLACE_FILTERS, type MarketplaceFilterValues } from "./MarketplaceFilters";

export function MarketplacePageContent() {
  const [filters, setFilters] = useState<MarketplaceFilterValues>(DEFAULT_MARKETPLACE_FILTERS);
  const [page, setPage] = useState(1);

  const handleFiltersChange = (next: MarketplaceFilterValues) => {
    setFilters(next);
    setPage(1); // reset to page 1 whenever the filter set changes
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Marketplace</h1>
        <p className="mt-2 text-gray-600">Discover products from global sellers</p>
      </div>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <MarketplaceFilters value={filters} onChange={handleFiltersChange} />
        <div className="min-w-0 flex-1">
          <ProductGrid filters={filters} onFiltersChange={handleFiltersChange} page={page} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
}
