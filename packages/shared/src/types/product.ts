export enum ProductStatus {
  DRAFT = "DRAFT",
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  REJECTED = "REJECTED",
}

export interface Product {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  originCountry: string;
  hsCode?: string;
  weight?: number;
  weightUnit?: string;
  images: string[];
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
  title: string;
  description: string;
  price: number;
  currency?: string;
  category: string;
  originCountry: string;
  hsCode?: string;
  weight?: number;
  weightUnit?: string;
  images?: string[];
}

export interface ProductListQuery {
  search?: string;
  category?: string;
  country?: string;
  page?: number;
  limit?: number;
  sort?: string;
}
