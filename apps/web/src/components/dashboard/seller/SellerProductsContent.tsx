"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useGetMyProductsQuery, useDeactivateProductMutation } from "@/services";
import { DashboardShell, StatusBadge, EmptyState, LoadingRows, Pagination } from "@/components/dashboard/shared";
import { Button } from "@/components/auth/shared";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Product } from "@/models";

const PAGE_SIZE = 10;

export function SellerProductsContent() {
  const { user, isLoading: authLoading } = useAuth("SELLER");
  const [productsPage, setProductsPage] = useState(1);

  const { data: productsData, isLoading: productsLoading } = useGetMyProductsQuery(
    { page: productsPage, limit: PAGE_SIZE },
    { skip: !user }
  );
  const [deactivateProduct] = useDeactivateProductMutation();

  if (authLoading || !user) return null;

  const products = productsData?.data ?? [];
  const productsTotal = productsData?.meta.total ?? 0;

  const handleDeactivate = async (product: Product) => {
    if (!window.confirm(`Deactivate "${product.title}"? Buyers won't be able to find it anymore.`)) return;
    await deactivateProduct(product.id);
  };

  return (
    <DashboardShell role="SELLER" userName={user.fullName} title="Products">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">My listings</h2>
        <Link href="/dashboard/seller/products/new">
          <Button className="h-9 px-3">+ Add product</Button>
        </Link>
      </div>

      {productsLoading ? (
        <LoadingRows />
      ) : products.length === 0 ? (
        <EmptyState message="You haven't listed anything yet. Click “Add product” to publish your first listing." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-indigo-50/70">
                <tr>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Sr. No</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Product</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Price</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Origin</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Status</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p, i) => (
                  <tr key={p.id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3.5 text-slate-400">{(productsPage - 1) * PAGE_SIZE + i + 1}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      <Link href={`/dashboard/seller/products/${p.id}`} className="hover:text-brand-600 hover:underline">
                        {p.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {p.price} {p.currency}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{p.originCountry}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            aria-label="Row actions"
                            className="rounded-md px-2 py-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                          >
                            ⋯
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/seller/products/${p.id}`}>View</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/seller/products/${p.id}/edit`}>Edit</Link>
                          </DropdownMenuItem>
                          {p.status !== "INACTIVE" && (
                            <DropdownMenuItem destructive onClick={() => handleDeactivate(p)}>
                              Deactivate
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={productsPage} limit={PAGE_SIZE} total={productsTotal} onPageChange={setProductsPage} />
        </div>
      )}
    </DashboardShell>
  );
}
