import { HsCodeModel, RestrictedCountryModel } from "../model/compliance.model";

export class ComplianceRepository {
  async searchHsCodes(query: string): Promise<HsCodeModel[]> {
    void query;
    return [];
  }

  async findRestrictedCountries(): Promise<RestrictedCountryModel[]> {
    return [];
  }

  async isCountryRestricted(countryCode: string, hsCode?: string): Promise<RestrictedCountryModel | null> {
    void hsCode;
    void countryCode;
    return null;
  }
}
