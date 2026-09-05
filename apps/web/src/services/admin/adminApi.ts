import type {
  AdminHsCodeListResponse,
  AdminProductListResponse,
  AdminRestrictedCountryListResponse,
  AdminStatsResponse,
  AdminUserListResponse,
  CreateHsCodeRequest,
  CreateRestrictedCountryRequest,
  UpdateHsCodeRequest,
  UpdateRestrictedCountryRequest,
} from "@/models/admin";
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

    getAdminHsCodes: builder.query<AdminHsCodeListResponse, { page?: number; limit?: number } | void>({
      query: (params) => ({ url: "/admin/hs-codes", params: params ?? {} }),
      providesTags: ["Admin"],
    }),

    createHsCode: builder.mutation<ApiSuccessResponse<unknown>, CreateHsCodeRequest>({
      query: (body) => ({ url: "/admin/hs-codes", method: "POST", body }),
      invalidatesTags: ["Admin"],
    }),

    updateHsCode: builder.mutation<ApiSuccessResponse<unknown>, { id: string } & UpdateHsCodeRequest>({
      query: ({ id, ...body }) => ({ url: `/admin/hs-codes/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Admin"],
    }),

    deleteHsCode: builder.mutation<ApiSuccessResponse<unknown>, string>({
      query: (id) => ({
        url: `/admin/hs-codes/${id}`,
        method: "DELETE",
        responseHandler: async (response) => (response.status === 204 ? { data: null } : response.json()),
      }),
      invalidatesTags: ["Admin"],
    }),

    getAdminRestrictedCountries: builder.query<AdminRestrictedCountryListResponse, { page?: number; limit?: number } | void>({
      query: (params) => ({ url: "/admin/restricted-countries", params: params ?? {} }),
      providesTags: ["Admin"],
    }),

    createRestrictedCountry: builder.mutation<ApiSuccessResponse<unknown>, CreateRestrictedCountryRequest>({
      query: (body) => ({ url: "/admin/restricted-countries", method: "POST", body }),
      invalidatesTags: ["Admin"],
    }),

    updateRestrictedCountry: builder.mutation<ApiSuccessResponse<unknown>, { id: string } & UpdateRestrictedCountryRequest>({
      query: ({ id, ...body }) => ({ url: `/admin/restricted-countries/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Admin"],
    }),

    deleteRestrictedCountry: builder.mutation<ApiSuccessResponse<unknown>, string>({
      query: (id) => ({
        url: `/admin/restricted-countries/${id}`,
        method: "DELETE",
        responseHandler: async (response) => (response.status === 204 ? { data: null } : response.json()),
      }),
      invalidatesTags: ["Admin"],
    }),
  }),
});

export const {
  useGetAdminStatsQuery,
  useGetAdminUsersQuery,
  useGetAdminProductsQuery,
  useUpdateUserStatusMutation,
  useUpdateProductStatusMutation,
  useGetAdminHsCodesQuery,
  useCreateHsCodeMutation,
  useUpdateHsCodeMutation,
  useDeleteHsCodeMutation,
  useGetAdminRestrictedCountriesQuery,
  useCreateRestrictedCountryMutation,
  useUpdateRestrictedCountryMutation,
  useDeleteRestrictedCountryMutation,
} = adminApi;
