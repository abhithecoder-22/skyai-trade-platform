"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useGetAdminProductsQuery, useUpdateProductStatusMutation } from "@/services";
import { DashboardShell, StatusBadge, EmptyState, LoadingRows, Pagination } from "@/components/dashboard/shared";

const PAGE_SIZE = 10;

export function AdminProductsContent() {
  const { user, isLoading: authLoading } = useAuth("ADMIN");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetAdminProductsQuery({ page, limit: PAGE_SIZE }, { skip: !user });
  const [updateProductStatus] = useUpdateProductStatusMutation();

  if (authLoading || !user) return null;

  const products = data?.data ?? [];

  return (
    <DashboardShell role="ADMIN" userName={user.fullName} title="Products">
      <p className="mb-6 text-sm text-slate-500">Every listing across the platform — approve or reject what's pending.</p>

      {isLoading ? (
        <LoadingRows />
      ) : products.length === 0 ? (
        <EmptyState message="No products listed yet." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-indigo-50/70">
                <tr>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Sr. No</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Title</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Price</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Origin</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Status</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p, i) => (
                  <tr key={p.id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3.5 text-slate-400">{(page - 1) * PAGE_SIZE + i + 1}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">{p.title}</td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {p.price} {p.currency}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{p.originCountry}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {p.status === "ACTIVE" ? (
                        <button
                          onClick={() => updateProductStatus({ id: p.id, status: "REJECTED" })}
                          className="text-xs font-medium text-red-600 hover:text-red-700"
                        >
                          Reject
                        </button>
                      ) : (
                        <button
                          onClick={() => updateProductStatus({ id: p.id, status: "ACTIVE" })}
                          className="text-xs font-medium text-emerald-600 hover:text-emerald-700"
                        >
                          Approve
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} limit={PAGE_SIZE} total={data?.meta.total ?? 0} onPageChange={setPage} />
        </div>
      )}
    </DashboardShell>
  );
}
