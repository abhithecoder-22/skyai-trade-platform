"use client";

import { useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { Header, Footer } from "@/components/layout";
import { useCart } from "@/hooks/useCart";
import {
  useCreateOrderMutation,
  useCreateCheckoutBatchMutation,
  useVerifyPaymentMutation,
  useGetMeQuery,
  getErrorMessage,
} from "@/services";
import { TokenUtil } from "@/utils";
import { Button, InputField } from "@/components/auth/shared";

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function CartPageContent() {
  const router = useRouter();
  const hasToken = typeof window !== "undefined" && TokenUtil.exists();
  const { data: meData } = useGetMeQuery(undefined, { skip: !hasToken });
  const user = meData?.data;
  const { items, updateQuantity, removeItem, clear } = useCart();
  const [createOrder] = useCreateOrderMutation();
  const [createCheckoutBatch] = useCreateCheckoutBatchMutation();
  const [verifyPayment] = useVerifyPaymentMutation();

  const [address, setAddress] = useState({ fullName: "", street: "", city: "", state: "", postalCode: "", country: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [placing, setPlacing] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const currency = items[0]?.currency ?? "USD";

  const setField = (key: keyof typeof address) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setAddress((a) => ({ ...a, [key]: e.target.value }));

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/auth/login");
      return;
    }
    setError("");
    setNotice("");
    setPlacing(true);

    const shippingAddress = {
      fullName: address.fullName,
      street: address.street,
      city: address.city,
      state: address.state || undefined,
      postalCode: address.postalCode,
      country: address.country.toUpperCase(),
    };

    try {
      const results = await Promise.all(
        items.map((item) =>
          createOrder({ productId: item.productId, quantity: item.quantity, shippingAddress }).unwrap()
        )
      );

      const payable = results.filter((r) => r.data.status === "PENDING");
      const held = results.filter((r) => r.data.status === "COMPLIANCE_HOLD");

      if (payable.length === 0) {
        setError(
          held.length > 0
            ? "All items in this order were placed on compliance hold. View your orders for details."
            : "No orders could be created."
        );
        clear();
        setPlacing(false);
        return;
      }

      if (held.length > 0) {
        setNotice(`${held.length} item(s) were placed on compliance hold and won't be included in payment.`);
      }

      const checkout = await createCheckoutBatch({ orderIds: payable.map((o) => o.data.id) }).unwrap();

      const razorpay = new window.Razorpay({
        key: checkout.data.razorpayKeyId,
        order_id: checkout.data.razorpayOrderId,
        amount: Math.round(checkout.data.amount * 100),
        currency: checkout.data.currency,
        name: "SKYAI",
        description: `${payable.length} item(s)`,
        prefill: { name: user.fullName, email: user.email },
        theme: { color: "#2563eb" },
        handler: async (response: RazorpaySuccessResponse) => {
          // Confirm directly from what Checkout just handed us — don't wait
          // on the webhook, which requires Razorpay's servers to reach our
          // API over the public internet (never true for `localhost`).
          try {
            await verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }).unwrap();
          } catch (err) {
            setError(getErrorMessage(err));
          }
          clear();
          router.push("/dashboard/buyer/orders");
        },
      });
      razorpay.open();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <Header solid />
      <Script src="https://checkout.razorpay.com/v1/checkout.js" onReady={() => setScriptReady(true)} />

      <div className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="mb-8 text-3xl font-bold">Your cart</h1>

        {items.length === 0 ? (
          <div className="rounded-xl border bg-white p-12 text-center">
            <p className="text-gray-500">Your cart is empty.</p>
            <Link href="/marketplace" className="mt-4 inline-block font-medium text-brand-600 hover:text-brand-700">
              Browse the marketplace →
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-3">
            <div className="space-y-4 md:col-span-2">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{item.title}</p>
                    <p className="text-sm text-slate-500">
                      {item.price} {item.currency} · from {item.originCountry}
                    </p>
                  </div>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}
                    className="h-9 w-16 rounded-lg border border-slate-200 px-2 text-center text-sm"
                  />
                  <p className="w-24 text-right font-medium text-slate-900">
                    {(item.price * item.quantity).toFixed(2)} {item.currency}
                  </p>
                  <button
                    onClick={() => removeItem(item.productId)}
                    className="text-sm font-medium text-red-600 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              ))}

              <form onSubmit={handleCheckout} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-slate-900">Shipping details</h2>
                {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                {notice && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">{notice}</p>}

                <InputField label="Full name" name="fullName" required value={address.fullName} onChange={setField("fullName")} />
                <InputField label="Street address" name="street" required value={address.street} onChange={setField("street")} />
                <div className="grid grid-cols-2 gap-3">
                  <InputField label="City" name="city" required value={address.city} onChange={setField("city")} />
                  <InputField label="State (optional)" name="state" value={address.state} onChange={setField("state")} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <InputField label="Postal code" name="postalCode" required value={address.postalCode} onChange={setField("postalCode")} />
                  <InputField
                    label="Country (ISO 2-letter)"
                    name="country"
                    required
                    maxLength={2}
                    value={address.country}
                    onChange={setField("country")}
                    placeholder="US"
                  />
                </div>

                <Button type="submit" loading={placing} disabled={!scriptReady} className="w-full">
                  Place order & pay
                </Button>
              </form>
            </div>

            <div className="h-fit rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Summary</h2>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-medium text-slate-900">
                  {subtotal.toFixed(2)} {currency}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-400">Shipping and compliance are calculated per item at checkout.</p>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
