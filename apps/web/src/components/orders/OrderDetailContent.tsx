"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import { useGetOrderByIdQuery, useConfirmDeliveryMutation, getErrorMessage } from "@/services";
import { StatusBadge } from "@/components/dashboard/shared";
import { DashboardShell } from "@/components/dashboard/shared/DashboardShell";
import { Button } from "@/components/auth/shared";
import { ShipOrderForm } from "@/components/dashboard/seller/ShipOrderForm";
import { PayNowButton } from "./PayNowButton";
import { DocumentsList } from "./DocumentsList";
import { ShipmentProgress } from "./ShipmentProgress";
import { AdminAdvanceShipmentForm } from "./AdminAdvanceShipmentForm";
import { ComplianceReviewForm } from "./ComplianceReviewForm";
import { OrderStatusStepper } from "./OrderStatusStepper";
import type { OrderParty, UserRole } from "@/models";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function PartyCard({ label, party }: { label: string; party: OrderParty }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
        {initials(party.fullName)}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
        <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">{party.fullName}</p>
        {party.companyName && <p className="truncate text-xs text-slate-500">{party.companyName}</p>}
        <p className="mt-1 truncate text-xs text-slate-500">{party.email}</p>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function detailTitleFor(role: UserRole) {
  return role === "SELLER" ? "Sale details" : role === "ADMIN" ? "Order review" : "Order details";
}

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
    return (
      <DashboardShell role={user?.role ?? "BUYER"} userName={user?.fullName ?? ""} title="Order">
        <div className="px-1 py-12 text-sm text-slate-400">Loading order…</div>
      </DashboardShell>
    );
  }

  const order = data?.data;
  if (!order) {
    return (
      <DashboardShell role={user.role} userName={user.fullName} title="Order">
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">Order not found.</div>
      </DashboardShell>
    );
  }

  const isBuyer = user.id === order.buyerId;
  const isSeller = user.id === order.sellerId;
  const backHref = user.role === "SELLER" ? "/dashboard/seller/orders" : user.role === "ADMIN" ? "/dashboard/admin/orders" : "/dashboard/buyer/orders";

  const canPay = isBuyer && order.status === "PENDING" && order.complianceResult.allowed;
  const canShip = isSeller && order.status === "PAID";
  const canConfirmDelivery = isBuyer && order.status === "SHIPPED";
  const hasActions = canPay || canShip || canConfirmDelivery;

  return (
    <DashboardShell role={user.role} userName={user.fullName} title={detailTitleFor(user.role)}>
      <Link href={backHref} className="text-sm text-slate-500 transition hover:text-slate-700">
        ← Back to orders
      </Link>

      {/* Header card: product, order meta, status */}
      <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
            {order.product.imageUrl ? (
              <Image src={order.product.imageUrl} alt={order.product.title} fill className="object-cover" sizes="64px" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-lg text-slate-300">◈</div>
            )}
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Order {order.id.slice(0, 8)} · {order.product.category}
            </p>
            <h1 className="mt-0.5 text-lg font-bold text-slate-900">{order.product.title}</h1>
            <p className="mt-1 text-sm text-slate-500">
              Placed {new Date(order.createdAt).toLocaleDateString()} · {order.isInternational ? "International" : "Domestic"} shipment
            </p>
          </div>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Lifecycle stepper */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <OrderStatusStepper status={order.status} />
      </div>

      {order.status === "COMPLIANCE_HOLD" && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">Order on compliance hold</p>
          <p className="mt-1 text-sm text-red-700">{order.complianceResult.restrictedReason}</p>
        </div>
      )}

      {order.status === "COMPLIANCE_HOLD" && user.role === "ADMIN" && (
        <div className="mt-4">
          <ComplianceReviewForm orderId={order.id} reason={order.complianceResult.restrictedReason} />
        </div>
      )}

      {order.complianceReview && (
        <div
          className={`mt-6 rounded-xl border p-4 ${
            order.complianceReview.decision === "APPROVED"
              ? "border-emerald-200 bg-emerald-50"
              : "border-slate-200 bg-slate-50"
          }`}
        >
          <p
            className={`text-sm font-semibold ${
              order.complianceReview.decision === "APPROVED" ? "text-emerald-800" : "text-slate-700"
            }`}
          >
            Compliance review: {order.complianceReview.decision === "APPROVED" ? "Approved" : "Rejected"}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {order.complianceReview.decision === "APPROVED"
              ? "An admin reviewed and released this order — it can now proceed."
              : "An admin reviewed this order and it was cancelled."}
            {order.complianceReview.note && ` — ${order.complianceReview.note}`}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {new Date(order.complianceReview.reviewedAt).toLocaleString()}
          </p>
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

      {/* Main content (left) + summary/actions sidebar (right) — uses the
          full dashboard width instead of a narrow centered column, since
          there's enough detail here to justify two columns on desktop. */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3 lg:items-start">
        <div className="space-y-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <PartyCard label="Buyer" party={order.buyer} />
            <PartyCard label="Seller" party={order.seller} />
          </div>

          {order.shipment && (
            <Card title="Shipment tracking">
              <dl className="grid grid-cols-2 gap-3 text-sm">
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

              <div className="mt-5 border-t border-slate-100 pt-5">
                <ShipmentProgress shipment={order.shipment} />
              </div>

              {user.role === "ADMIN" && (
                <div className="mt-5 border-t border-slate-100 pt-5">
                  <AdminAdvanceShipmentForm orderId={order.id} shipment={order.shipment} />
                </div>
              )}
            </Card>
          )}

          <Card title="Trade documents">
            <DocumentsList orderId={order.id} />
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-6">
          <Card title="Order summary">
            <dl className="space-y-2 text-sm">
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
          </Card>

          <Card title="Shipping address">
            <address className="space-y-0.5 text-sm not-italic text-slate-700">
              <p>{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.street}</p>
              <p>
                {order.shippingAddress.city}
                {order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ""} {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
            </address>
          </Card>

          {hasActions && (
            <Card title="Actions">
              <div className="space-y-3">
                {canPay && (
                  <PayNowButton orderId={order.id} buyerName={user.fullName} buyerEmail={user.email} onPaid={refetch} />
                )}

                {canShip &&
                  (showShipForm ? (
                    <ShipOrderForm orderId={order.id} onDone={() => { setShowShipForm(false); refetch(); }} />
                  ) : (
                    <Button className="w-full" onClick={() => setShowShipForm(true)}>
                      Mark as shipped
                    </Button>
                  ))}

                {canConfirmDelivery && (
                  <div>
                    {order.shipment?.status === "DELIVERED" && (
                      <p className="mb-2 text-xs text-slate-500">
                        Tracking shows this as delivered — confirm below once you've received it.
                      </p>
                    )}
                    {deliveryError && <p className="mb-2 text-xs text-red-600">{deliveryError}</p>}
                    <Button
                      variant="secondary"
                      className="w-full"
                      loading={confirmingDelivery}
                      onClick={handleConfirmDelivery}
                    >
                      Confirm delivery
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
