"use client";

import { useState } from "react";
import Script from "next/script";
import { useCreateCheckoutMutation, useVerifyPaymentMutation, getErrorMessage } from "@/services";
import { Button } from "@/components/auth/shared";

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

export function PayNowButton({
  orderId,
  buyerName,
  buyerEmail,
  onPaid,
}: {
  orderId: string;
  buyerName: string;
  buyerEmail: string;
  onPaid: () => void;
}) {
  const [createCheckout, { isLoading }] = useCreateCheckoutMutation();
  const [verifyPayment, { isLoading: verifying }] = useVerifyPaymentMutation();
  const [scriptReady, setScriptReady] = useState(false);
  const [error, setError] = useState("");

  const handlePay = async () => {
    setError("");
    try {
      const { data } = await createCheckout({ orderId }).unwrap();
      const razorpay = new window.Razorpay({
        key: data.razorpayKeyId,
        order_id: data.razorpayOrderId,
        amount: Math.round(data.amount * 100),
        currency: data.currency,
        name: "SKYAI",
        description: `Order ${orderId.slice(0, 8)}`,
        prefill: { name: buyerName, email: buyerEmail },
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
          onPaid();
        },
      });
      razorpay.open();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-2">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" onReady={() => setScriptReady(true)} />
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <Button onClick={handlePay} loading={isLoading || verifying} disabled={!scriptReady} className="w-full">
        Pay now
      </Button>
    </div>
  );
}
