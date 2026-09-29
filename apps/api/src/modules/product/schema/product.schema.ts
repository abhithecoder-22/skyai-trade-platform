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
  // S3 object keys (e.g. "product-images/<uuid>.jpg"), not URLs — obtained
  // from POST /products/upload-image-url, then uploaded directly to S3.
  images: z.array(z.string().min(1)).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const productIdParamSchema = z.object({
  id: z.string().uuid("Invalid product ID"),
});

const ALLOWED_IMAGE_CONTENT_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const requestImageUploadSchema = z.object({
  fileName: z.string().min(1, "File name is required"),
  contentType: z.enum(ALLOWED_IMAGE_CONTENT_TYPES, {
    message: `Content type must be one of: ${ALLOWED_IMAGE_CONTENT_TYPES.join(", ")}`,
  }),
});

export const productListQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  country: z.string().optional(),
  currency: z.string().optional(),
  hsCode: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  hasImages: z.coerce.boolean().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  sort: z.enum(["newest", "oldest", "price_asc", "price_desc", "title_asc"]).optional(),
});

export type CreateProductSchema = z.infer<typeof createProductSchema>;
export type UpdateProductSchema = z.infer<typeof updateProductSchema>;
export type RequestImageUploadSchema = z.infer<typeof requestImageUploadSchema>;
