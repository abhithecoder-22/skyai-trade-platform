export type PaymentStatusModel = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";

export interface PaymentModel {
  id: string;
  orderId: string;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  amount: number;
  currency: string;
  status: PaymentStatusModel;
  paidAt?: string;
  createdAt: string;
}

export interface CreateCheckoutInputModel {
  orderId: string;
}

export interface CheckoutSessionModel {
  checkoutUrl: string;
  sessionId: string;
}

export interface WebhookResultModel {
  received: boolean;
  event: string;
  orderId?: string;
}
