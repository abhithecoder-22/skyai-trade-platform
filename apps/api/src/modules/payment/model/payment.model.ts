export type PaymentStatusModel = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";

export interface PaymentModel {
  id: string;
  orderId: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  amount: number;
  currency: string;
  status: PaymentStatusModel;
  paidAt?: string;
  createdAt: string;
}

export interface CreateCheckoutInputModel {
  orderId: string;
}

/** All orders must belong to the same buyer and the same seller — checkout
 *  is scoped to a single-seller cart, matching the MVP's single-seller-per-
 *  checkout constraint. */
export interface CreateCheckoutBatchInputModel {
  orderIds: string[];
}

/** Razorpay Checkout is a client-side widget, not a redirect URL — the
 *  frontend uses these fields to open it directly. */
export interface CheckoutSessionModel {
  razorpayOrderId: string;
  razorpayKeyId: string;
  amount: number;
  currency: string;
}

export interface WebhookResultModel {
  received: boolean;
  event: string;
  orderIds?: string[];
}

/** What Razorpay Checkout hands back to the browser's `handler` callback on
 *  success — used to confirm payment immediately, without depending on the
 *  webhook reaching us (it can't, in local dev). */
export interface VerifyPaymentInputModel {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface VerifyPaymentResultModel {
  verified: boolean;
  orderIds: string[];
}
