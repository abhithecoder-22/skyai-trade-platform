"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useGetOrdersQuery } from "@/services";
import { DashboardShell, StatusBadge, EmptyState, LoadingRows, Pagination } from "@/components/dashboard/shared";

const PAGE_SIZE = 10;

export function AdminOrdersContent() {
  const { user, isLoading: authLoading } = useAuth("ADMIN");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetOrdersQuery({ page, limit: PAGE_SIZE }, { skip: !user });

  if (authLoading || !user) return null;

  const orders = data?.data ?? [];
  const holdCount = orders.filter((o) => o.status === "COMPLIANCE_HOLD").length;

  return (
    <DashboardShell role="ADMIN" userName={user.fullName} title="Orders">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">Every order across the platform — step in on compliance holds and shipment moves.</p>
        {holdCount > 0 && (
          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
            {holdCount} awaiting compliance review
          </span>
        )}
      </div>

      {isLoading ? (
        <LoadingRows />
      ) : orders.length === 0 ? (
        <EmptyState message="No orders have been placed yet." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-indigo-50/70">
                <tr>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Sr. No</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Order</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Product</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Buyer</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Seller</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Total</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Status</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Placed</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order, i) => (
                  <tr
                    key={order.id}
                    className={`transition ${order.status === "COMPLIANCE_HOLD" ? "bg-red-50/40 hover:bg-red-50" : "hover:bg-slate-50"}`}
                  >
                    <td className="px-4 py-3.5 text-slate-400">{(page - 1) * PAGE_SIZE + i + 1}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">{order.id.slice(0, 8)}</td>
                    <td className="px-4 py-3.5 text-slate-700">{order.product.title}</td>
                    <td className="px-4 py-3.5 text-slate-600">{order.buyer.fullName}</td>
                    <td className="px-4 py-3.5 text-slate-600">{order.seller.fullName}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {order.totalAmount} {order.currency}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3.5 text-right">
                      <Link href={`/orders/${order.id}`} className="font-medium text-brand-600 hover:text-brand-700">
                        {order.status === "COMPLIANCE_HOLD" ? "Review →" : "View →"}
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
