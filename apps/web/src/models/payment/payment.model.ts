import type { ApiSuccessResponse } from "../shared/api.model";

export interface CheckoutSession {
  razorpayOrderId: string;
  razorpayKeyId: string;
  amount: number;
  currency: string;
}

export type CheckoutSessionResponse = ApiSuccessResponse<CheckoutSession>;
