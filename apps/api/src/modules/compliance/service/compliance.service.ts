import { ComplianceRepository } from "../repository/compliance.repository";
import {
  ComplianceCheckInputModel,
  ComplianceCheckResultModel,
  HsCodeModel,
  RestrictedCountryModel,
} from "../model/compliance.model";
import { ComplianceUtils } from "../utils/compliance.utils";

export class ComplianceService {
  constructor(private readonly complianceRepository: ComplianceRepository) {}

  async check(input: ComplianceCheckInputModel): Promise<ComplianceCheckResultModel> {
    const restriction = await this.complianceRepository.isCountryRestricted(
      input.destinationCountry,
      input.hsCode
    );

    if (restriction) {
      return ComplianceUtils.buildBlockedResult(restriction.reason);
    }

    return ComplianceUtils.buildAllowedResult(input);
  }

  async searchHsCodes(query: string): Promise<HsCodeModel[]> {
    return this.complianceRepository.searchHsCodes(query);
  }

  async listRestrictedCountries(): Promise<RestrictedCountryModel[]> {
    return this.complianceRepository.findRestrictedCountries();
  }
}
