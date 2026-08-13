export interface ComplianceCheckInput {
  hsCode: string;
  originCountry: string;
  destinationCountry: string;
}

export interface ComplianceCheckResult {
  allowed: boolean;
  warnings: string[];
  requiresLicense: boolean;
  restrictedReason?: string | null;
}

export interface HsCodeSuggestion {
  hsCode: string;
  description: string;
  confidence: number;
}

export interface RestrictedCountry {
  id: string;
  countryCode: string;
  hsCodePattern?: string;
  reason: string;
  isActive: boolean;
}
