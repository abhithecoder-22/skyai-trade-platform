import { ComplianceCheckInputModel, ComplianceCheckResultModel } from "../model/compliance.model";

export class ComplianceUtils {
  static buildBlockedResult(reason: string): ComplianceCheckResultModel {
    return {
      allowed: false,
      warnings: ["Destination country is restricted for this product"],
      requiresLicense: false,
      restrictedReason: reason,
    };
  }

  static buildAllowedResult(input: ComplianceCheckInputModel): ComplianceCheckResultModel {
    return {
      allowed: true,
      warnings: [],
      requiresLicense: false,
      restrictedReason: null,
    };
  }
}
