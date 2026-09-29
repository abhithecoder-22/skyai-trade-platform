"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useGetOrdersQuery } from "@/services";
import { DashboardShell, StatusBadge, EmptyState, LoadingRows, Pagination } from "@/components/dashboard/shared";
import { Button } from "@/components/auth/shared";
import { ShipOrderForm } from "./ShipOrderForm";

const PAGE_SIZE = 10;

export function SellerOrdersContent() {
  const { user, isLoading: authLoading } = useAuth("SELLER");
  const [page, setPage] = useState(1);
  const [shippingOrderId, setShippingOrderId] = useState<string | null>(null);
  const { data, isLoading } = useGetOrdersQuery({ page, limit: PAGE_SIZE }, { skip: !user });

  if (authLoading || !user) return null;

  const orders = data?.data ?? [];

  return (
    <DashboardShell role="SELLER" userName={user.fullName} title="Orders">
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-slate-500">Orders placed against your listings — ship what's paid, track the rest.</p>
      </div>

      {isLoading ? (
        <LoadingRows />
      ) : orders.length === 0 ? (
        <EmptyState message="No orders yet — they'll show up here once a buyer purchases one of your listings." />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Link href={`/orders/${order.id}`} className="font-mono text-xs text-brand-600 hover:underline">
                    {order.id.slice(0, 8)} →
                  </Link>
                  <p className="mt-1 text-sm text-slate-700">
                    Qty {order.quantity} · {order.totalAmount} {order.currency} ·{" "}
                    {order.isInternational ? "International" : "Domestic"} ·{" "}
                    {new Date(order.createdAt).toLocaleDateString()}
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
                  On hold: {order.complianceResult.restrictedReason} — an admin must review this before it can be paid.
                </p>
              )}

              {order.shipment && (order.status === "SHIPPED" || order.status === "DELIVERED") && (
                <p className="mt-3 text-xs text-slate-500">
                  {order.shipment.carrier} · {order.shipment.trackingNumber} · currently{" "}
                  {order.shipment.currentLocation ?? order.shipment.status}
                </p>
              )}
            </div>
          ))}
          <Pagination page={page} limit={PAGE_SIZE} total={data?.meta.total ?? 0} onPageChange={setPage} />
        </div>
      )}
    </DashboardShell>
  );
}
