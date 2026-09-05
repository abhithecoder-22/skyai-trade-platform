"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useGetOrderByIdQuery, useConfirmDeliveryMutation, getErrorMessage } from "@/services";
import { StatusBadge } from "@/components/dashboard/shared";
import { Button } from "@/components/auth/shared";
import { ShipOrderForm } from "@/components/dashboard/seller/ShipOrderForm";
import { PayNowButton } from "./PayNowButton";
import { DocumentsList } from "./DocumentsList";

export function OrderDetailContent({ orderId }: { orderId: string }) {
  const { user, isLoading: authLoading } = useAuth();
  const { data, isLoading, refetch } = useGetOrderByIdQuery(orderId, { skip: !user });
  const [showShipForm, setShowShipForm] = useState(false);
  const [confirmDelivery, { isLoading: confirmingDelivery }] = useConfirmDeliveryMutation();
  const [deliveryError, setDeliveryError] = useState("");

  const handleConfirmDelivery = async () => {
    setDeliveryError("");
    try {
      await confirmDelivery(orderId).unwrap();
    } catch (err) {
      setDeliveryError(getErrorMessage(err));
    }
  };

  if (authLoading || !user || isLoading) {
    return <div className="mx-auto max-w-3xl px-6 py-12 text-sm text-slate-400">Loading order…</div>;
  }

  const order = data?.data;
  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">Order not found.</div>
      </div>
    );
  }

  const isBuyer = user.id === order.buyerId;
  const isSeller = user.id === order.sellerId;
  const backHref = user.role === "SELLER" ? "/dashboard/seller" : user.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/buyer";

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Link href={backHref} className="text-sm text-slate-500 hover:text-slate-700">
        ← Back
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Order {order.id.slice(0, 8)}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Placed {new Date(order.createdAt).toLocaleString()} · {order.isInternational ? "International" : "Domestic"}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {!order.complianceResult.allowed && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">Order on compliance hold</p>
          <p className="mt-1 text-sm text-red-700">{order.complianceResult.restrictedReason}</p>
        </div>
      )}

      {order.complianceResult.allowed && order.complianceResult.warnings.length > 0 && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-800">Compliance notes</p>
          <ul className="mt-1 space-y-1 text-sm text-amber-700">
            {order.complianceResult.warnings.map((w) => (
              <li key={w}>• {w}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Order summary</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Quantity</dt>
              <dd className="text-slate-900">{order.quantity}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Unit price</dt>
              <dd className="text-slate-900">{order.unitPrice} {order.currency}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Shipping</dt>
              <dd className="text-slate-900">{order.shippingCost} {order.currency}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 font-semibold">
              <dt className="text-slate-900">Total</dt>
              <dd className="text-slate-900">{order.totalAmount} {order.currency}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Shipping address</h2>
          <address className="mt-3 space-y-0.5 text-sm not-italic text-slate-700">
            <p>{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.street}</p>
            <p>
              {order.shippingAddress.city}
              {order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ""} {order.shippingAddress.postalCode}
            </p>
            <p>{order.shippingAddress.country}</p>
          </address>
        </div>
      </div>

      {order.shipment && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Shipment tracking</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-slate-500">Carrier</dt>
              <dd className="font-medium text-slate-900">{order.shipment.carrier}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Tracking number</dt>
              <dd className="font-medium text-slate-900">{order.shipment.trackingNumber ?? "—"}</dd>
            </div>
            {order.shipment.shippedAt && (
              <div>
                <dt className="text-slate-500">Shipped</dt>
                <dd className="text-slate-900">{new Date(order.shipment.shippedAt).toLocaleDateString()}</dd>
              </div>
            )}
            {order.shipment.deliveredAt && (
              <div>
                <dt className="text-slate-500">Delivered</dt>
                <dd className="text-slate-900">{new Date(order.shipment.deliveredAt).toLocaleDateString()}</dd>
              </div>
            )}
          </dl>

          {isBuyer && order.status === "SHIPPED" && (
            <div className="mt-4">
              {deliveryError && <p className="mb-2 text-xs text-red-600">{deliveryError}</p>}
              <Button variant="secondary" className="h-9 px-3" loading={confirmingDelivery} onClick={handleConfirmDelivery}>
                Confirm delivery
              </Button>
            </div>
          )}
        </div>
      )}

      {isBuyer && order.status === "PENDING" && order.complianceResult.allowed && (
        <div className="mt-6 max-w-xs">
          <PayNowButton orderId={order.id} buyerName={user.fullName} buyerEmail={user.email} onPaid={refetch} />
        </div>
      )}

      {isSeller && order.status === "PAID" && (
        <div className="mt-6">
          {showShipForm ? (
            <ShipOrderForm orderId={order.id} onDone={() => { setShowShipForm(false); refetch(); }} />
          ) : (
            <Button onClick={() => setShowShipForm(true)}>Mark as shipped</Button>
          )}
        </div>
      )}

      <div className="mt-8">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">Trade documents</h2>
        <DocumentsList orderId={order.id} />
      </div>
    </div>
  );
}
