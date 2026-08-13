import { z } from "zod";

export const complianceCheckSchema = z.object({
  hsCode: z.string().min(1, "HS code is required"),
  originCountry: z.string().length(2, "Origin country must be ISO 3166-1 alpha-2"),
  destinationCountry: z.string().length(2, "Destination country must be ISO 3166-1 alpha-2"),
});

export const hsCodeSearchQuerySchema = z.object({
  q: z.string().min(1, "Search query is required"),
});

export type ComplianceCheckSchema = z.infer<typeof complianceCheckSchema>;
