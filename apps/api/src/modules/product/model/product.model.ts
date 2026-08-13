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
  images: string[];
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

export interface ProductListQueryModel {
  search?: string;
  category?: string;
  country?: string;
  page?: number;
  limit?: number;
  sort?: string;
}
