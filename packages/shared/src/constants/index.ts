export const APP_NAME = "SKYAI";
export const API_VERSION = "v1";
export const DEFAULT_CURRENCY = "USD";
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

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

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
