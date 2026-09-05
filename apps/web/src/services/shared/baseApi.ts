import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { ApiErrorResponse } from "@/models/shared";
import { TokenUtil } from "@/utils/auth";
import { APP_CONFIG } from "@/utils/shared";

const baseQuery = fetchBaseQuery({
  baseUrl: `${APP_CONFIG.apiUrl}/api/${APP_CONFIG.apiVersion}`,
  prepareHeaders: (headers) => {
    const token = TokenUtil.get();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    headers.set("Content-Type", "application/json");
    return headers;
  },
});

export const baseApi = createApi({
  reducerPath: "skyaiApi",
  baseQuery,
  tagTypes: ["Auth", "Product", "Order", "Compliance", "Admin", "Document"],
  endpoints: () => ({}),
});

export function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = (error as { data?: ApiErrorResponse }).data;
    return data?.error?.message ?? "Something went wrong";
  }
  return "Something went wrong";
}
