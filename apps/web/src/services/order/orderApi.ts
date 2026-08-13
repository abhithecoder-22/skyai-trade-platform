import type { ApiPaginatedResponse } from "@/models/shared";
import type { CreateOrderRequest, Order } from "@/models/order";
import { baseApi } from "../shared/baseApi";

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOrders: builder.query<
      ApiPaginatedResponse<Order>,
      { page?: number; limit?: number; status?: string } | void
    >({
      query: (params) => ({
        url: "/orders",
        params: params ?? {},
      }),
      providesTags: ["Order"],
    }),

    createOrder: builder.mutation<{ data: Order }, CreateOrderRequest>({
      query: (body) => ({
        url: "/orders",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Order"],
    }),
  }),
});

export const { useGetOrdersQuery, useCreateOrderMutation } = orderApi;
