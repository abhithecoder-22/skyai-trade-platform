import type { ApiSuccessResponse } from "../shared/api.model";

export interface GenerateDescriptionRequest {
  title: string;
  category: string;
  keywords?: string[];
}

export interface HsCodeSuggestion {
  hsCode: string;
  description: string;
  confidence: number;
}

export interface SuggestHsCodeRequest {
  description: string;
  category: string;
}

export type GenerateDescriptionResponse = ApiSuccessResponse<{ description: string }>;
export type SuggestHsCodeResponse = ApiSuccessResponse<{ suggestions: HsCodeSuggestion[] }>;
