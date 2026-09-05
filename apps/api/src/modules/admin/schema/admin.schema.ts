import { z } from "zod";

export const adminListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  role: z.enum(["BUYER", "SELLER", "ADMIN"]).optional(),
});

export const updateUserStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]),
});

export const updateProductStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE", "REJECTED"]),
});

export const adminIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const createHsCodeSchema = z.object({
  code: z.string().min(1, "Code is required"),
  description: z.string().min(1, "Description is required"),
  chapter: z.string().min(1, "Chapter is required"),
  requiresLicense: z.boolean().optional(),
});

export const updateHsCodeSchema = createHsCodeSchema.partial();

export const createRestrictedCountrySchema = z.object({
  countryCode: z.string().length(2, "Country code must be ISO 3166-1 alpha-2"),
  hsCodePattern: z.string().optional(),
  reason: z.string().min(1, "Reason is required"),
  isActive: z.boolean().optional(),
});

export const updateRestrictedCountrySchema = createRestrictedCountrySchema.partial();

export type UpdateUserStatusSchema = z.infer<typeof updateUserStatusSchema>;
export type UpdateProductStatusSchema = z.infer<typeof updateProductStatusSchema>;
export type CreateHsCodeSchema = z.infer<typeof createHsCodeSchema>;
export type UpdateHsCodeSchema = z.infer<typeof updateHsCodeSchema>;
export type CreateRestrictedCountrySchema = z.infer<typeof createRestrictedCountrySchema>;
export type UpdateRestrictedCountrySchema = z.infer<typeof updateRestrictedCountrySchema>;
