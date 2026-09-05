import type {
  CreateProductRequest,
  ProductDetailResponse,
  ProductListQuery,
  ProductListResponse,
} from "@/models/product";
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
  }),
});

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useGetMyProductsQuery,
  useCreateProductMutation,
  useLazyGetProductsQuery,
} = productApi;
