export const APP_CONFIG = {
  name: "SKYAI",
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
  apiVersion: "v1",
} as const;

export const PRODUCT_CATEGORIES = [
  "Food & Beverage",
  "Electronics",
  "Textiles & Apparel",
  "Machinery & Equipment",
  "Chemicals",
  "Agriculture",
  "Automotive",
  "Medical & Pharma",
  "Raw Materials",
  "Other",
] as const;
