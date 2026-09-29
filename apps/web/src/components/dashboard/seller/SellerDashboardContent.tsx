"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useGetMyProductsQuery, useGetOrdersQuery } from "@/services";
import { DashboardShell, StatusBadge, EmptyState, LoadingRows, StatCard } from "@/components/dashboard/shared";
import { SellerOrderCharts } from "./SellerOrderCharts";

export function SellerDashboardContent() {
  const { user, isLoading: authLoading } = useAuth("SELLER");

  // Only fetched here for the listings-count stat tile — the full products
  // table lives on the dedicated Products page now.
  const { data: productsData } = useGetMyProductsQuery({ page: 1, limit: 1 }, { skip: !user });
  // Fetched for stats/charts and a short recent-orders preview — the full,
  // paginated table (and the ship action) lives on the dedicated Orders page.
  const { data: ordersData, isLoading: ordersLoading } = useGetOrdersQuery({ limit: 100 }, { skip: !user });

  if (authLoading || !user) return null;

  const productsTotal = productsData?.meta.total ?? 0;
  const orders = ordersData?.data ?? [];
  const pendingShipments = orders.filter((o) => o.status === "PAID").length;
  const recentOrders = orders.slice(0, 5);

  return (
    <DashboardShell role="SELLER" userName={user.fullName} title="Seller Overview">
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Listings" value={productsTotal} />
        <StatCard label="Orders received" value={orders.length} />
        <StatCard label="Awaiting shipment" value={pendingShipments} />
      </div>

      <SellerOrderCharts orders={orders} />

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Recent orders</h2>
          <Link href="/dashboard/seller/orders" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View all orders →
          </Link>
        </div>
        {ordersLoading ? (
          <LoadingRows />
        ) : recentOrders.length === 0 ? (
          <EmptyState message="No orders yet." />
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
