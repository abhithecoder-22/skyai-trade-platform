import type { CheckoutSessionResponse, VerifyPaymentRequest, VerifyPaymentResponse } from "@/models/payment";
import { baseApi } from "../shared/baseApi";

export const paymentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createCheckout: builder.mutation<CheckoutSessionResponse, { orderId: string }>({
      query: (body) => ({
        url: "/payments/checkout",
        method: "POST",
        body,
      }),
    }),

    createCheckoutBatch: builder.mutation<CheckoutSessionResponse, { orderIds: string[] }>({
      query: (body) => ({
        url: "/payments/checkout-batch",
        method: "POST",
        body,
      }),
    }),

    verifyPayment: builder.mutation<VerifyPaymentResponse, VerifyPaymentRequest>({
      query: (body) => ({
        url: "/payments/verify",
        method: "POST",
        body,
      }),
      invalidatesTags: (result) =>
        result ? [...result.data.orderIds.map((id) => ({ type: "Order" as const, id })), { type: "Order", id: "LIST" }] : [],
    }),
  }),
});

export const { useCreateCheckoutMutation, useCreateCheckoutBatchMutation, useVerifyPaymentMutation } = paymentApi;
