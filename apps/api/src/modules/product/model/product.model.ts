export type ProductStatusModel = "DRAFT" | "ACTIVE" | "INACTIVE" | "REJECTED";

export interface ProductModel {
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
  /** Stable S3 object keys — what's actually stored in the DB and what a
   *  create/update request sends back to keep an existing image. */
  images: string[];
  /** Freshly signed, directly displayable URLs for each entry in `images`,
   *  resolved at request time (the bucket has no public-read access — see
   *  S3Utils.getSignedDownloadUrl). Ephemeral; never persisted. */
  imageUrls: string[];
  status: ProductStatusModel;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInputModel {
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

export interface UpdateProductInputModel extends Partial<CreateProductInputModel> {}

export type ProductSortModel = "newest" | "oldest" | "price_asc" | "price_desc" | "title_asc";

export interface ProductListQueryModel {
  search?: string;
  category?: string;
  country?: string;
  currency?: string;
  hsCode?: string;
  minPrice?: number;
  maxPrice?: number;
  hasImages?: boolean;
  page?: number;
  limit?: number;
  sort?: ProductSortModel;
}

export interface ProductImageUploadInputModel {
  fileName: string;
  contentType: string;
}

export interface ProductImageUploadUrlModel {
  /** Presigned S3 PUT URL — PUT the file here directly with the same
   *  Content-Type, then send `key` back as part of the product's `images`. */
  uploadUrl: string;
  key: string;
}
