import type { ComplianceCheckRequest, ComplianceCheckResponse, HsCodeSearchResponse } from "@/models/compliance";
import { baseApi } from "../shared/baseApi";

export const complianceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    searchHsCodes: builder.query<HsCodeSearchResponse, string>({
      query: (q) => ({ url: "/compliance/hs-codes/search", params: { q } }),
    }),

    checkCompliance: builder.mutation<ComplianceCheckResponse, ComplianceCheckRequest>({
      query: (body) => ({
        url: "/compliance/check",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const { useSearchHsCodesQuery, useLazySearchHsCodesQuery, useCheckComplianceMutation } = complianceApi;
