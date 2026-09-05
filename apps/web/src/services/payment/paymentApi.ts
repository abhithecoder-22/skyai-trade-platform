import type { CheckoutSessionResponse } from "@/models/payment";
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
  }),
});

export const { useCreateCheckoutMutation, useCreateCheckoutBatchMutation } = paymentApi;
