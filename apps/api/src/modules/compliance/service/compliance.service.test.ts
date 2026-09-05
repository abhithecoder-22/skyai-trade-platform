import { describe, it, expect, vi } from "vitest";
import { ComplianceService } from "./compliance.service";
import { ComplianceRepository } from "../repository/compliance.repository";

function makeRepo(overrides: Partial<ComplianceRepository> = {}): ComplianceRepository {
  return {
    isCountryRestricted: vi.fn().mockResolvedValue(null),
    findHsCode: vi.fn().mockResolvedValue(null),
    searchHsCodes: vi.fn().mockResolvedValue([]),
    findRestrictedCountries: vi.fn().mockResolvedValue([]),
    ...overrides,
  } as unknown as ComplianceRepository;
}

describe("ComplianceService.check", () => {
  it("blocks when the destination country is restricted", async () => {
    const repo = makeRepo({
      isCountryRestricted: vi.fn().mockResolvedValue({
        id: "r1",
        countryCode: "KP",
        reason: "Comprehensive trade sanctions",
        isActive: true,
      }),
    });
    const service = new ComplianceService(repo);

    const result = await service.check({ hsCode: "0901.11", originCountry: "US", destinationCountry: "KP" });

    expect(result.allowed).toBe(false);
    expect(result.restrictedReason).toBe("Comprehensive trade sanctions");
    // Should short-circuit — no need to look up the HS code once blocked.
    expect(repo.findHsCode).not.toHaveBeenCalled();
  });

  it("allows and flags a license requirement when the HS code needs one", async () => {
    const repo = makeRepo({
      findHsCode: vi.fn().mockResolvedValue({
        code: "3004.90",
        description: "Medicaments",
        chapter: "30",
        requiresLicense: true,
      }),
    });
    const service = new ComplianceService(repo);

    const result = await service.check({ hsCode: "3004.90", originCountry: "US", destinationCountry: "DE" });

    expect(result.allowed).toBe(true);
    expect(result.requiresLicense).toBe(true);
  });

  it("allows cleanly for an unrestricted destination and a non-licensed HS code", async () => {
    const repo = makeRepo({
      findHsCode: vi.fn().mockResolvedValue({
        code: "0901.11",
        description: "Coffee",
        chapter: "09",
        requiresLicense: false,
      }),
    });
    const service = new ComplianceService(repo);

    const result = await service.check({ hsCode: "0901.11", originCountry: "US", destinationCountry: "DE" });

    expect(result.allowed).toBe(true);
    expect(result.requiresLicense).toBe(false);
    expect(result.warnings).toEqual([]);
  });

  it("allows domestic orders (same origin/destination) the same way as international", async () => {
    const repo = makeRepo();
    const service = new ComplianceService(repo);

    const result = await service.check({ hsCode: undefined, originCountry: "US", destinationCountry: "US" });

    expect(result.allowed).toBe(true);
    expect(result.warnings.some((w) => w.toLowerCase().includes("no hs code"))).toBe(true);
  });
});
