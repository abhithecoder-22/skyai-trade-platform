import { z } from "zod";

export const generateDescriptionSchema = z.object({
  title: z.string().min(1, "Title is required"),
  category: z.string().min(1, "Category is required"),
  keywords: z.array(z.string()).optional(),
});

export const suggestHsCodeSchema = z.object({
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
});

export type GenerateDescriptionSchema = z.infer<typeof generateDescriptionSchema>;
export type SuggestHsCodeSchema = z.infer<typeof suggestHsCodeSchema>;
