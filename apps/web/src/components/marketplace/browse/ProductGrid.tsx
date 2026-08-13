"use client";

import { useGetProductsQuery } from "@/services";
import { ProductCard } from "./ProductCard";

export function ProductGrid() {
  const { data, isLoading, isError } = useGetProductsQuery({ page: 1, limit: 20 });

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
        <p className="text-gray-500">No products listed yet. Check back soon.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
