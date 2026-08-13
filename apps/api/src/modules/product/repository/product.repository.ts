import { PaginationUtil } from "../../../core/utils";
import {
  CreateProductInputModel,
  ProductListQueryModel,
  ProductModel,
  UpdateProductInputModel,
} from "../model/product.model";

export class ProductRepository {
  async findMany(query: ProductListQueryModel): Promise<{ items: ProductModel[]; total: number }> {
    const { page, limit } = PaginationUtil.parse(query);
    void page;
    void limit;
    void query;
    return { items: [], total: 0 };
  }

  async findById(id: string): Promise<ProductModel | null> {
    void id;
    return null;
  }

  async create(sellerId: string, data: CreateProductInputModel): Promise<ProductModel> {
    return {
      id: crypto.randomUUID(),
      sellerId,
      title: data.title,
      description: data.description,
      price: data.price,
      currency: data.currency ?? "USD",
      category: data.category,
      originCountry: data.originCountry,
      hsCode: data.hsCode,
      weight: data.weight,
      weightUnit: data.weightUnit,
      images: data.images ?? [],
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  async update(id: string, data: UpdateProductInputModel): Promise<ProductModel | null> {
    const existing = await this.findById(id);
    if (!existing) return null;
    return { ...existing, ...data, updatedAt: new Date().toISOString() };
  }

  async deactivate(id: string): Promise<boolean> {
    const existing = await this.findById(id);
    if (!existing) return false;
    return true;
  }
}
