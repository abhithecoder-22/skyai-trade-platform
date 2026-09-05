"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useGetOrdersQuery } from "@/services";
import { DashboardShell, StatusBadge, EmptyState, LoadingRows, Pagination } from "@/components/dashboard/shared";

const PAGE_SIZE = 10;

export function BuyerDashboardContent() {
  const { user, isLoading: authLoading } = useAuth("BUYER");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetOrdersQuery({ page, limit: PAGE_SIZE }, { skip: !user });

  if (authLoading || !user) return null;

  const orders = data?.data ?? [];

  return (
    <DashboardShell role="BUYER" userName={user.fullName} title="My Orders">
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-slate-500">Track your purchases and download trade documents.</p>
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
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Placed</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{order.id.slice(0, 8)}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {order.isInternational ? "International" : "Domestic"}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {order.totalAmount} {order.currency}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/orders/${order.id}`} className="font-medium text-brand-600 hover:text-brand-700">
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={page} limit={PAGE_SIZE} total={data?.meta.total ?? 0} onPageChange={setPage} />
        </div>
      )}
    </DashboardShell>
  );
}
