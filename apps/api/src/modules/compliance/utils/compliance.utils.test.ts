import { describe, it, expect } from "vitest";
import { ComplianceUtils } from "./compliance.utils";

describe("ComplianceUtils", () => {
  it("builds a blocked result carrying the restriction reason", () => {
    const result = ComplianceUtils.buildBlockedResult("Comprehensive trade sanctions");
    expect(result.allowed).toBe(false);
    expect(result.restrictedReason).toBe("Comprehensive trade sanctions");
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it("builds a clean allowed result when there's no HS code and no license requirement", () => {
    const result = ComplianceUtils.buildAllowedResult({ requiresLicense: false, hsCodeOnFile: true });
    expect(result.allowed).toBe(true);
    expect(result.requiresLicense).toBe(false);
    expect(result.restrictedReason).toBeNull();
    expect(result.warnings).toEqual([]);
  });

  it("warns when there's no HS code on file", () => {
    const result = ComplianceUtils.buildAllowedResult({ requiresLicense: false, hsCodeOnFile: false });
    expect(result.allowed).toBe(true);
    expect(result.warnings.some((w) => w.toLowerCase().includes("no hs code"))).toBe(true);
  });

  it("warns when the HS code requires an export license", () => {
    const result = ComplianceUtils.buildAllowedResult({ requiresLicense: true, hsCodeOnFile: true });
    expect(result.allowed).toBe(true);
    expect(result.requiresLicense).toBe(true);
    expect(result.warnings.some((w) => w.toLowerCase().includes("license"))).toBe(true);
  });
});
