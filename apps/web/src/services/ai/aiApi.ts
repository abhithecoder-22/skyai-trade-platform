import type {
  GenerateDescriptionRequest,
  GenerateDescriptionResponse,
  SuggestHsCodeRequest,
  SuggestHsCodeResponse,
} from "@/models/ai";
import { baseApi } from "../shared/baseApi";

export const aiApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    generateDescription: builder.mutation<GenerateDescriptionResponse, GenerateDescriptionRequest>({
      query: (body) => ({ url: "/ai/generate-description", method: "POST", body }),
    }),

    suggestHsCode: builder.mutation<SuggestHsCodeResponse, SuggestHsCodeRequest>({
      query: (body) => ({ url: "/ai/suggest-hs-code", method: "POST", body }),
    }),
  }),
});

export const { useGenerateDescriptionMutation, useSuggestHsCodeMutation } = aiApi;
