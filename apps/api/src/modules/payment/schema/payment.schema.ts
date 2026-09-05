import { z } from "zod";

export const createCheckoutSchema = z.object({
  orderId: z.string().uuid("Invalid order ID"),
});

export const createCheckoutBatchSchema = z.object({
  orderIds: z.array(z.string().uuid("Invalid order ID")).min(1, "At least one order is required"),
});

export type CreateCheckoutSchema = z.infer<typeof createCheckoutSchema>;
export type CreateCheckoutBatchSchema = z.infer<typeof createCheckoutBatchSchema>;
