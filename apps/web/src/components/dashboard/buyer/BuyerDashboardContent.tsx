"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useGetOrdersQuery } from "@/services";
import { DashboardShell, StatusBadge, EmptyState, LoadingRows, StatCard } from "@/components/dashboard/shared";

export function BuyerDashboardContent() {
  const { user, isLoading: authLoading } = useAuth("BUYER");
  // Fetched for the stat tiles and a short recent-orders preview — the full,
  // paginated table lives on the dedicated Orders page.
  const { data, isLoading } = useGetOrdersQuery({ limit: 100 }, { skip: !user });

  if (authLoading || !user) return null;

  const orders = data?.data ?? [];
  const pendingPayment = orders.filter((o) => o.status === "PENDING").length;
  const inTransit = orders.filter((o) => o.status === "SHIPPED").length;
  const delivered = orders.filter((o) => o.status === "DELIVERED").length;
  const recentOrders = orders.slice(0, 5);

  return (
    <DashboardShell role="BUYER" userName={user.fullName} title="Buyer Overview">
      <div className="mb-6 flex items-center justify-between">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Orders placed" value={orders.length} />
          <StatCard label="Awaiting payment" value={pendingPayment} />
          <StatCard label="In transit" value={inTransit} />
          <StatCard label="Delivered" value={delivered} />
        </div>
      </div>

      <div className="mb-6 flex justify-end">
        <Link
          href="/marketplace"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Browse marketplace
        </Link>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Recent orders</h2>
          <Link href="/dashboard/buyer/orders" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View all orders →
          </Link>
        </div>
        {isLoading ? (
          <LoadingRows />
        ) : recentOrders.length === 0 ? (
          <EmptyState message="No orders yet — browse the marketplace to make your first purchase." />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-indigo-50/70">
                <tr>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Sr. No</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Order</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Total</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Status</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Placed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order, i) => (
                  <tr key={order.id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3.5 text-slate-400">{i + 1}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                      <Link href={`/orders/${order.id}`} className="hover:text-brand-600 hover:underline">
                        {order.id.slice(0, 8)}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {order.totalAmount} {order.currency}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
