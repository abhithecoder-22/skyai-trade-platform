import type {
  AdvanceShipmentRequest,
  CreateOrderRequest,
  Order,
  OrderDetailResponse,
  OrderListResponse,
  ReviewComplianceRequest,
  ShipOrderRequest,
} from "@/models/order";
import { baseApi } from "../shared/baseApi";

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOrders: builder.query<
      OrderListResponse,
      { page?: number; limit?: number; status?: string } | void
    >({
      query: (params) => ({
        url: "/orders",
        params: params ?? {},
      }),
      providesTags: (result) =>
        result
          ? [...result.data.map(({ id }) => ({ type: "Order" as const, id })), { type: "Order", id: "LIST" }]
          : [{ type: "Order", id: "LIST" }],
    }),

    getOrderById: builder.query<OrderDetailResponse, string>({
      query: (id) => `/orders/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Order", id }],
    }),

    createOrder: builder.mutation<OrderDetailResponse, CreateOrderRequest>({
      query: (body) => ({
        url: "/orders",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Order", id: "LIST" }],
    }),

    shipOrder: builder.mutation<OrderDetailResponse, { id: string } & ShipOrderRequest>({
      query: ({ id, ...body }) => ({
        url: `/orders/${id}/ship`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Order", id },
        { type: "Order", id: "LIST" },
      ],
    }),

    confirmDelivery: builder.mutation<OrderDetailResponse, string>({
      query: (id) => ({
        url: `/orders/${id}/deliver`,
        method: "PATCH",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Order", id },
        { type: "Order", id: "LIST" },
      ],
    }),

    advanceShipment: builder.mutation<OrderDetailResponse, { id: string } & AdvanceShipmentRequest>({
      query: ({ id, ...body }) => ({
        url: `/orders/${id}/shipment/advance`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Order", id },
        { type: "Order", id: "LIST" },
      ],
    }),

    reviewCompliance: builder.mutation<OrderDetailResponse, { id: string } & ReviewComplianceRequest>({
      query: ({ id, ...body }) => ({
        url: `/orders/${id}/compliance-review`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Order", id },
        { type: "Order", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
  useShipOrderMutation,
  useConfirmDeliveryMutation,
  useAdvanceShipmentMutation,
  useReviewComplianceMutation,
} = orderApi;

export type { Order };
