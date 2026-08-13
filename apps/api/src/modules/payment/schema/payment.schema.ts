import { z } from "zod";

export const createCheckoutSchema = z.object({
  orderId: z.string().uuid("Invalid order ID"),
});

export type CreateCheckoutSchema = z.infer<typeof createCheckoutSchema>;
