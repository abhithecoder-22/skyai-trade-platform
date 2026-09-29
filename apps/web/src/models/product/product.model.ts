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
  /** Stable S3 object keys — send these back unchanged in a create/update
   *  request to keep an existing image. */
  images: string[];
  /** Freshly signed, directly displayable URLs matching `images` 1:1 —
   *  ephemeral, resolved server-side on every fetch. Use these for <img src>. */
  imageUrls: string[];
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export type ProductSort = "newest" | "oldest" | "price_asc" | "price_desc" | "title_asc";

export interface ProductListQuery extends PaginationQuery {
  search?: string;
  category?: string;
  country?: string;
  currency?: string;
  hsCode?: string;
  minPrice?: number;
  maxPrice?: number;
  hasImages?: boolean;
  sort?: ProductSort;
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

export interface RequestImageUploadRequest {
  fileName: string;
  contentType: string;
}

export interface RequestImageUploadResponseData {
  uploadUrl: string;
  key: string;
}
