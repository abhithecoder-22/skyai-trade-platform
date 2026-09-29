import { z } from "zod";

export const shippingAddressSchema = z.object({
  fullName: z.string().min(1),
  street: z.string().min(1),
  city: z.string().min(1),
  state: z.string().optional(),
  postalCode: z.string().min(1),
  country: z.string().length(2),
});

export const createOrderSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  shippingAddress: shippingAddressSchema,
});

export const shipOrderSchema = z.object({
  trackingNumber: z.string().min(1),
  carrier: z.string().min(1),
});

export const orderIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const advanceShipmentSchema = z.object({
  status: z.enum([
    "LABEL_CREATED",
    "PICKED_UP",
    "IN_TRANSIT",
    "CUSTOMS",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "EXCEPTION",
  ]),
  location: z.string().min(1, "Location is required"),
  note: z.string().optional(),
});

export const reviewComplianceSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  note: z.string().optional(),
});

export const orderListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  status: z
    .enum(["PENDING", "COMPLIANCE_HOLD", "PAID", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"])
    .optional(),
});

export type CreateOrderSchema = z.infer<typeof createOrderSchema>;
export type ShipOrderSchema = z.infer<typeof shipOrderSchema>;
