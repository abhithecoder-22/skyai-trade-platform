import type { AdminProductListResponse, AdminStatsResponse, AdminUserListResponse } from "@/models/admin";
import type { ApiSuccessResponse } from "@/models/shared";
import { baseApi } from "../shared/baseApi";

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminStats: builder.query<AdminStatsResponse, void>({
      query: () => "/admin/stats",
      providesTags: ["Admin"],
    }),

    getAdminUsers: builder.query<
      AdminUserListResponse,
      { page?: number; limit?: number; role?: "BUYER" | "SELLER" | "ADMIN" } | void
    >({
      query: (params) => ({ url: "/admin/users", params: params ?? {} }),
      providesTags: ["Admin"],
    }),

    getAdminProducts: builder.query<AdminProductListResponse, { page?: number; limit?: number } | void>({
      query: (params) => ({ url: "/admin/products", params: params ?? {} }),
      providesTags: ["Admin"],
    }),

    updateUserStatus: builder.mutation<
      ApiSuccessResponse<unknown>,
      { id: string; status: "ACTIVE" | "INACTIVE" | "SUSPENDED" }
    >({
      query: ({ id, status }) => ({
        url: `/admin/users/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Admin"],
    }),

    updateProductStatus: builder.mutation<
      ApiSuccessResponse<unknown>,
      { id: string; status: "ACTIVE" | "INACTIVE" | "REJECTED" }
    >({
      query: ({ id, status }) => ({
        url: `/admin/products/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Admin", { type: "Product", id: "LIST" }],
    }),
  }),
});

export const {
  useGetAdminStatsQuery,
  useGetAdminUsersQuery,
  useGetAdminProductsQuery,
  useUpdateUserStatusMutation,
  useUpdateProductStatusMutation,
} = adminApi;
