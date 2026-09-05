import type { ApiSuccessResponse } from "../shared/api.model";

export interface HsCode {
  code: string;
  description: string;
  chapter: string;
  requiresLicense: boolean;
}

export interface ComplianceCheckResult {
  allowed: boolean;
  warnings: string[];
  requiresLicense: boolean;
  restrictedReason: string | null;
}

export interface ComplianceCheckRequest {
  hsCode?: string;
  originCountry: string;
  destinationCountry: string;
}

export type HsCodeSearchResponse = ApiSuccessResponse<HsCode[]>;
export type ComplianceCheckResponse = ApiSuccessResponse<ComplianceCheckResult>;
