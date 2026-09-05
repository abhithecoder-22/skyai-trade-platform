import { ComplianceCheckResultModel } from "../model/compliance.model";

export class ComplianceUtils {
  static buildBlockedResult(reason: string): ComplianceCheckResultModel {
    return {
      allowed: false,
      warnings: ["Destination country is restricted for this product"],
      requiresLicense: false,
      restrictedReason: reason,
    };
  }

  static buildAllowedResult(opts: {
    requiresLicense: boolean;
    hsCodeOnFile: boolean;
  }): ComplianceCheckResultModel {
    const warnings: string[] = [];
    if (!opts.hsCodeOnFile) {
      warnings.push("No HS code on file for this product — compliance assessment may be incomplete");
    }
    if (opts.requiresLicense) {
      warnings.push("This product's HS code requires an export license");
    }
    return {
      allowed: true,
      warnings,
      requiresLicense: opts.requiresLicense,
      restrictedReason: null,
    };
  }
}
