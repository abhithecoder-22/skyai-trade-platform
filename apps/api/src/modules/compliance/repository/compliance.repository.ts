import { prisma } from "@skyai/database";
import { HsCodeModel, RestrictedCountryModel } from "../model/compliance.model";

export class ComplianceRepository {
  async searchHsCodes(query: string): Promise<HsCodeModel[]> {
    const rows = await prisma.hsCode.findMany({
      where: {
        OR: [
          { code: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
        ],
      },
      take: 20,
      orderBy: { code: "asc" },
    });
    return rows;
  }

  async findHsCode(code: string): Promise<HsCodeModel | null> {
    return prisma.hsCode.findUnique({ where: { code } });
  }

  async findRestrictedCountries(): Promise<RestrictedCountryModel[]> {
    const rows = await prisma.restrictedCountry.findMany({ where: { isActive: true } });
    return rows.map((r) => ({
      id: r.id,
      countryCode: r.countryCode,
      hsCodePattern: r.hsCodePattern ?? undefined,
      reason: r.reason,
      isActive: r.isActive,
    }));
  }

  async isCountryRestricted(countryCode: string, hsCode?: string): Promise<RestrictedCountryModel | null> {
    const row = await prisma.restrictedCountry.findFirst({
      where: {
        countryCode,
        isActive: true,
        OR: [
          { hsCodePattern: null },
          ...(hsCode ? [{ hsCodePattern: { equals: hsCode.slice(0, 2) } }] : []),
        ],
      },
    });
    if (!row) return null;
    return {
      id: row.id,
      countryCode: row.countryCode,
      hsCodePattern: row.hsCodePattern ?? undefined,
      reason: row.reason,
      isActive: row.isActive,
    };
  }
}
