export interface ComplianceCheckInputModel {
  hsCode?: string;
  originCountry: string;
  destinationCountry: string;
}

export interface ComplianceCheckResultModel {
  allowed: boolean;
  warnings: string[];
  requiresLicense: boolean;
  restrictedReason: string | null;
}

export interface HsCodeModel {
  code: string;
  description: string;
  chapter: string;
  requiresLicense: boolean;
}

export interface RestrictedCountryModel {
  id: string;
  countryCode: string;
  hsCodePattern?: string;
  reason: string;
  isActive: boolean;
}
