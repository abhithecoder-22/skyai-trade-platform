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
  orderId?: string;
}
