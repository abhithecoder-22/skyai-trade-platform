"use client";

import { useState } from "react";
import { useGetProductByIdQuery } from "@/services";
import { cn } from "@/utils";
import { BuyNowForm } from "./BuyNowForm";
import { AddToCartButton } from "./AddToCartButton";

export function ProductDetailContent({ productId }: { productId: string }) {
  const { data, isLoading, isError } = useGetProductByIdQuery(productId);
  const [selectedImage, setSelectedImage] = useState(0);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="h-80 animate-pulse rounded-xl bg-gray-100" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-gray-100" />
            <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          Product not found, or it's no longer available.
        </div>
      </div>
    );
  }

  const product = data.data;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="space-y-3">
          <div className="flex h-80 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
            {product.imageUrls[selectedImage] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.imageUrls[selectedImage]}
                alt={product.title}
                className="h-full w-full rounded-xl object-cover"
              />
            ) : (
              "No image"
            )}
          </div>
          {product.imageUrls.length > 1 && (
            <div className="flex gap-2">
              {product.imageUrls.map((url, i) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={cn(
                    "h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition",
                    i === selectedImage ? "border-brand-600" : "border-transparent hover:border-slate-300"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div>
            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
              {product.category}
            </span>
            <h1 className="mt-3 text-2xl font-bold text-slate-900">{product.title}</h1>
            <p className="mt-2 text-slate-600">{product.description}</p>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-brand-700">
              {product.price.toFixed(2)} {product.currency}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
            <div>
              <dt className="text-slate-500">Ships from</dt>
              <dd className="font-medium text-slate-900">{product.originCountry}</dd>
            </div>
            {product.hsCode && (
              <div>
                <dt className="text-slate-500">HS code</dt>
                <dd className="font-medium text-slate-900">{product.hsCode}</dd>
              </div>
            )}
            {product.weight && (
              <div>
                <dt className="text-slate-500">Weight</dt>
                <dd className="font-medium text-slate-900">
                  {product.weight} {product.weightUnit}
                </dd>
              </div>
            )}
          </dl>

          <BuyNowForm productId={product.id} originCountry={product.originCountry} hsCode={product.hsCode} />
          <AddToCartButton product={product} />
        </div>
      </div>
    </div>
  );
}
