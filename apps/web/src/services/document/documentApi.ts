import type { DocumentDownloadResponse, DocumentListResponse } from "@/models/document";
import { baseApi } from "../shared/baseApi";

export const documentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDocumentsByOrder: builder.query<DocumentListResponse, string>({
      query: (orderId) => `/orders/${orderId}/documents`,
      providesTags: (_result, _error, orderId) => [{ type: "Document" as const, id: orderId }],
    }),

    getDocumentDownloadUrl: builder.mutation<DocumentDownloadResponse, { orderId: string; documentId: string }>({
      query: ({ orderId, documentId }) => `/orders/${orderId}/documents/${documentId}/download`,
    }),
  }),
});

export const { useGetDocumentsByOrderQuery, useGetDocumentDownloadUrlMutation } = documentApi;
