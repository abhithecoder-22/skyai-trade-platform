"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useGetOrdersQuery } from "@/services";
import { DashboardShell, StatusBadge, EmptyState, LoadingRows, Pagination } from "@/components/dashboard/shared";

const PAGE_SIZE = 10;

export function BuyerOrdersContent() {
  const { user, isLoading: authLoading } = useAuth("BUYER");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetOrdersQuery({ page, limit: PAGE_SIZE }, { skip: !user });

  if (authLoading || !user) return null;

  const orders = data?.data ?? [];

  return (
    <DashboardShell role="BUYER" userName={user.fullName} title="Orders">
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-slate-500">Every purchase, its status, and its trade documents.</p>
        <Link
          href="/marketplace"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Browse marketplace
        </Link>
      </div>

      {isLoading ? (
        <LoadingRows />
      ) : orders.length === 0 ? (
        <EmptyState message="No orders yet — browse the marketplace to make your first purchase." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-indigo-50/70">
                <tr>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Sr. No</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Order</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Type</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Total</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Status</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Placed</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order, i) => (
                  <tr key={order.id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3.5 text-slate-400">{(page - 1) * PAGE_SIZE + i + 1}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">{order.id.slice(0, 8)}</td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {order.isInternational ? "International" : "Domestic"}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {order.totalAmount} {order.currency}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link href={`/orders/${order.id}`} className="font-medium text-brand-600 hover:text-brand-700">
                        View →
                      </Link>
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
