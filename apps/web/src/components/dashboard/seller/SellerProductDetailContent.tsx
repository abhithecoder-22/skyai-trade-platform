"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useGetProductByIdQuery, useDeactivateProductMutation } from "@/services";
import { DashboardShell, StatusBadge, LoadingRows } from "@/components/dashboard/shared";
import { Button } from "@/components/auth/shared";

export function SellerProductDetailContent({ productId }: { productId: string }) {
  const { user, isLoading: authLoading } = useAuth("SELLER");
  const { data, isLoading, isError } = useGetProductByIdQuery(productId, { skip: !user });
  const [deactivateProduct, { isLoading: deactivating }] = useDeactivateProductMutation();
  const [selectedImage, setSelectedImage] = useState(0);

  if (authLoading || !user) return null;

  const product = data?.data;
  const notOwner = product && product.sellerId !== user.id;

  const handleDeactivate = async () => {
    if (!product) return;
    if (!window.confirm(`Deactivate "${product.title}"? Buyers won't be able to find it anymore.`)) return;
    await deactivateProduct(product.id);
  };

  return (
    <DashboardShell role="SELLER" userName={user.fullName} title="Product details">
      <Link href="/dashboard/seller/products" className="mb-4 inline-block text-sm text-slate-500 hover:text-slate-700">
        ← Back to products
      </Link>

      {isLoading ? (
        <LoadingRows />
      ) : isError || !product || notOwner ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Product not found, or it doesn't belong to you.
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-3">
              <div className="flex h-72 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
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
                      className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                        i === selectedImage ? "border-brand-600" : "border-transparent hover:border-slate-300"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    {product.category}
                  </span>
                  <h1 className="mt-3 text-2xl font-bold text-slate-900">{product.title}</h1>
                </div>
                <StatusBadge status={product.status} />
              </div>

              <p className="text-slate-600">{product.description}</p>

              <p className="text-3xl font-bold text-brand-700">
                {product.price.toFixed(2)} {product.currency}
              </p>

              <dl className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-sm">
                <div>
                  <dt className="text-slate-400">Origin</dt>
                  <dd className="font-medium text-slate-800">{product.originCountry}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">HS code</dt>
                  <dd className="font-medium text-slate-800">{product.hsCode || "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Weight</dt>
                  <dd className="font-medium text-slate-800">
                    {product.weight ? `${product.weight} ${product.weightUnit}` : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Listed</dt>
                  <dd className="font-medium text-slate-800">
                    {new Date(product.createdAt).toLocaleDateString()}
                  </dd>
                </div>
              </dl>

              <div className="flex gap-3 pt-2">
                <Link href={`/dashboard/seller/products/${product.id}/edit`}>
                  <Button>Edit listing</Button>
                </Link>
                {product.status !== "INACTIVE" && (
                  <Button variant="secondary" loading={deactivating} onClick={handleDeactivate}>
                    Deactivate
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
