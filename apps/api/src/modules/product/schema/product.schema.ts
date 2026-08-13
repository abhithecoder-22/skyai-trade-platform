import { z } from "zod";

export const createProductSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  price: z.coerce.number().positive("Price must be positive"),
  currency: z.string().default("USD"),
  category: z.string().min(1, "Category is required"),
  originCountry: z.string().length(2, "Origin country must be ISO 3166-1 alpha-2"),
  hsCode: z.string().optional(),
  weight: z.coerce.number().positive().optional(),
  weightUnit: z.enum(["KG", "LB"]).optional(),
  images: z.array(z.string().url()).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const productIdParamSchema = z.object({
  id: z.string().uuid("Invalid product ID"),
});

export const productListQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  country: z.string().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  sort: z.string().optional(),
});

export type CreateProductSchema = z.infer<typeof createProductSchema>;
export type UpdateProductSchema = z.infer<typeof updateProductSchema>;
