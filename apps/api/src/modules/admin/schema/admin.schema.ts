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

export type UpdateUserStatusSchema = z.infer<typeof updateUserStatusSchema>;
export type UpdateProductStatusSchema = z.infer<typeof updateProductStatusSchema>;
