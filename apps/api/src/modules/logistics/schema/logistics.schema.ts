import { z } from "zod";

export const shippingQuoteSchema = z.object({
  originCountry: z.string().length(2),
  destinationCountry: z.string().length(2),
  weight: z.number().positive(),
  weightUnit: z.enum(["KG", "LB"]).default("KG"),
});

export type ShippingQuoteSchema = z.infer<typeof shippingQuoteSchema>;
