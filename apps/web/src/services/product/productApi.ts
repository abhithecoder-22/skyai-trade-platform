import type {
  CreateProductRequest,
  ProductDetailResponse,
  ProductListQuery,
  ProductListResponse,
  RequestImageUploadRequest,
  RequestImageUploadResponseData,
  UpdateProductRequest,
} from "@/models/product";
import type { ApiSuccessResponse } from "@/models/shared";
import { baseApi } from "../shared/baseApi";

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<ProductListResponse, ProductListQuery | void>({
      query: (params) => ({
        url: "/products",
        params: params ?? {},
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({ type: "Product" as const, id })),
              { type: "Product", id: "LIST" },
            ]
          : [{ type: "Product", id: "LIST" }],
    }),

    getProductById: builder.query<ProductDetailResponse, string>({
      query: (id) => `/products/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Product", id }],
    }),

    getMyProducts: builder.query<ProductListResponse, ProductListQuery | void>({
      query: (params) => ({
        url: "/products/mine",
        params: params ?? {},
      }),
      providesTags: [{ type: "Product", id: "LIST" }],
    }),

    createProduct: builder.mutation<ProductDetailResponse, CreateProductRequest>({
      query: (body) => ({
        url: "/products",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Product", id: "LIST" }],
    }),

    updateProduct: builder.mutation<ProductDetailResponse, { id: string } & UpdateProductRequest>({
      query: ({ id, ...body }) => ({
        url: `/products/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Product", id }, { type: "Product", id: "LIST" }],
    }),

    requestProductImageUpload: builder.mutation<
      ApiSuccessResponse<RequestImageUploadResponseData>,
      RequestImageUploadRequest
    >({
      query: (body) => ({
        url: "/products/upload-image-url",
        method: "POST",
        body,
      }),
    }),

    deactivateProduct: builder.mutation<ApiSuccessResponse<unknown>, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: "DELETE",
        // The API returns 204 No Content — an empty body would break the default JSON parser.
        responseHandler: async (response) => (response.status === 204 ? { data: null } : response.json()),
      }),
      invalidatesTags: (_result, _error, id) => [{ type: "Product", id }, { type: "Product", id: "LIST" }],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useGetMyProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useRequestProductImageUploadMutation,
  useDeactivateProductMutation,
  useLazyGetProductsQuery,
} = productApi;
