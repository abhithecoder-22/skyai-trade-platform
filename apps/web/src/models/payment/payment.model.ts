import type { ApiSuccessResponse } from "../shared/api.model";

export interface CheckoutSession {
  razorpayOrderId: string;
  razorpayKeyId: string;
  amount: number;
  currency: string;
}

export type CheckoutSessionResponse = ApiSuccessResponse<CheckoutSession>;

/** What Razorpay Checkout hands the browser's `handler` callback on success —
 *  sent straight to our backend to confirm payment immediately, instead of
 *  waiting on the webhook (which can't reach `localhost` in local dev). */
export interface VerifyPaymentRequest {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface VerifyPaymentResult {
  verified: boolean;
  orderIds: string[];
}

export type VerifyPaymentResponse = ApiSuccessResponse<VerifyPaymentResult>;
