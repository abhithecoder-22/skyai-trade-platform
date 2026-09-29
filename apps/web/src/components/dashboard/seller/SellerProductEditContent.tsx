"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useGetProductByIdQuery } from "@/services";
import { DashboardShell, LoadingRows } from "@/components/dashboard/shared";
import { ProductForm } from "./ProductForm";

export function SellerProductEditContent({ productId }: { productId: string }) {
  const { user, isLoading: authLoading } = useAuth("SELLER");
  const router = useRouter();
  const { data, isLoading, isError } = useGetProductByIdQuery(productId, { skip: !user });

  if (authLoading || !user) return null;

  const product = data?.data;
  const notOwner = product && product.sellerId !== user.id;

  return (
    <DashboardShell role="SELLER" userName={user.fullName} title="Edit listing">
      {isLoading ? (
        <LoadingRows />
      ) : isError || !product || notOwner ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Product not found, or it doesn't belong to you.
        </div>
      ) : (
        <ProductForm product={product} onDone={() => router.push(`/dashboard/seller/products/${product.id}`)} />
      )}
    </DashboardShell>
  );
}
