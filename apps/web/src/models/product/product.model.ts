import type { ApiPaginatedResponse, ApiSuccessResponse, PaginationQuery } from "../shared/api.model";

export type ProductStatus = "DRAFT" | "ACTIVE" | "INACTIVE" | "REJECTED";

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

export interface ProductListQuery extends PaginationQuery {
  search?: string;
  category?: string;
  country?: string;
  sort?: string;
}

export type ProductListResponse = ApiPaginatedResponse<Product>;
export type ProductDetailResponse = ApiSuccessResponse<Product>;

export interface CreateProductRequest {
  title: string;
  description: string;
  price: number;
  currency?: string;
  category: string;
  originCountry: string;
  hsCode?: string;
  weight?: number;
  weightUnit?: "KG" | "LB";
  images?: string[];
}

export type UpdateProductRequest = Partial<CreateProductRequest>;
