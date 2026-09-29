"use client";

import Link from "next/link";
import type { Product } from "@/models";
import { cn } from "@/utils";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      href={`/marketplace/${product.id}`}
      className="group block rounded-xl border bg-white p-4 shadow-sm transition hover:shadow-md"
    >
      <div className="mb-3 flex h-40 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
        {product.imageUrls[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.imageUrls[0]} alt={product.title} className="h-full w-full rounded-lg object-cover" />
        ) : (
          "No image"
        )}
      </div>
      <h3 className="font-semibold text-gray-900 group-hover:text-brand-600">{product.title}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-gray-500">{product.description}</p>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-lg font-bold text-brand-700">
          ${product.price.toFixed(2)} {product.currency}
        </span>
        <span className={cn("rounded-full px-2 py-0.5 text-xs", "bg-gray-100 text-gray-600")}>
          {product.originCountry}
        </span>
      </div>
    </Link>
  );
}
