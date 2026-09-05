"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useGetMyProductsQuery, useGetOrdersQuery } from "@/services";
import { DashboardShell, StatusBadge, EmptyState, LoadingRows, StatCard } from "@/components/dashboard/shared";
import { Button } from "@/components/auth/shared";
import { CreateProductForm } from "./CreateProductForm";
import { ShipOrderForm } from "./ShipOrderForm";

export function SellerDashboardContent() {
  const { user, isLoading: authLoading } = useAuth("SELLER");
  const [showForm, setShowForm] = useState(false);
  const [shippingOrderId, setShippingOrderId] = useState<string | null>(null);

  const { data: productsData, isLoading: productsLoading } = useGetMyProductsQuery(undefined, { skip: !user });
  const { data: ordersData, isLoading: ordersLoading } = useGetOrdersQuery(undefined, { skip: !user });

  if (authLoading || !user) return null;

  const products = productsData?.data ?? [];
  const orders = ordersData?.data ?? [];
  const activeListings = products.filter((p) => p.status === "ACTIVE").length;
  const pendingShipments = orders.filter((o) => o.status === "PAID").length;

  return (
    <DashboardShell role="SELLER" userName={user.fullName} title="Seller Overview">
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Listings" value={products.length} />
        <StatCard label="Active listings" value={activeListings} />
        <StatCard label="Orders received" value={orders.length} />
        <StatCard label="Awaiting shipment" value={pendingShipments} />
      </div>

      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">My listings</h2>
          {!showForm && (
            <Button onClick={() => setShowForm(true)} className="h-9 px-3">
              + Add product
            </Button>
          )}
        </div>

        {showForm && (
          <div className="mb-4">
            <CreateProductForm onDone={() => setShowForm(false)} />
          </div>
        )}

        {productsLoading ? (
          <LoadingRows />
        ) : products.length === 0 ? (
          <EmptyState message="You haven't listed anything yet. Click “Add product” to publish your first listing." />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Origin</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{p.title}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {p.price} {p.currency}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{p.originCountry}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-base font-semibold text-slate-900">Orders to fulfil</h2>
        {ordersLoading ? (
          <LoadingRows />
        ) : orders.length === 0 ? (
          <EmptyState message="No orders yet." />
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-slate-500">{order.id.slice(0, 8)}</p>
                    <p className="mt-1 text-sm text-slate-700">
                      Qty {order.quantity} · {order.totalAmount} {order.currency} ·{" "}
                      {order.isInternational ? "International" : "Domestic"}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                {order.status === "PAID" && (
                  <div className="mt-3">
                    {shippingOrderId === order.id ? (
                      <ShipOrderForm orderId={order.id} onDone={() => setShippingOrderId(null)} />
                    ) : (
                      <Button variant="secondary" className="h-9 px-3" onClick={() => setShippingOrderId(order.id)}>
                        Mark as shipped
                      </Button>
                    )}
                  </div>
                )}

                {order.status === "COMPLIANCE_HOLD" && (
                  <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                    On hold: {order.complianceResult.restrictedReason}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
