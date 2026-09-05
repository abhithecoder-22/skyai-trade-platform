import { AppError } from "../../../middleware/error-handler";
import { PaginationUtil } from "../../../core/utils";
import { ProductRepository } from "../repository/product.repository";
import {
  CreateProductInputModel,
  ProductListQueryModel,
  ProductModel,
  UpdateProductInputModel,
} from "../model/product.model";

export class ProductService {
  constructor(private readonly productRepository: ProductRepository) {}

  async list(query: ProductListQueryModel) {
    const { page, limit } = PaginationUtil.parse(query);
    const { items, total } = await this.productRepository.findMany(query);
    return { items, meta: PaginationUtil.meta(page, limit, total) };
  }

  async listMine(sellerId: string, query: ProductListQueryModel) {
    const { page, limit } = PaginationUtil.parse(query);
    const { items, total } = await this.productRepository.findBySeller(sellerId, query);
    return { items, meta: PaginationUtil.meta(page, limit, total) };
  }

  async getById(id: string): Promise<ProductModel> {
    const product = await this.productRepository.findById(id);
    if (!product) throw new AppError("NOT_FOUND", `Product with id '${id}' not found`, 404);
    return product;
  }

  async create(sellerId: string, input: CreateProductInputModel): Promise<ProductModel> {
    return this.productRepository.create(sellerId, input);
  }

  private async assertOwnership(id: string, sellerId: string): Promise<void> {
    const product = await this.productRepository.findById(id);
    if (!product) throw new AppError("NOT_FOUND", `Product with id '${id}' not found`, 404);
    if (product.sellerId !== sellerId) {
      throw new AppError("FORBIDDEN", "You do not own this product", 403);
    }
  }

  async update(id: string, sellerId: string, input: UpdateProductInputModel): Promise<ProductModel> {
    await this.assertOwnership(id, sellerId);
    const product = await this.productRepository.update(id, input);
    if (!product) throw new AppError("NOT_FOUND", `Product with id '${id}' not found`, 404);
    return product;
  }

  async remove(id: string, sellerId: string): Promise<void> {
    await this.assertOwnership(id, sellerId);
    const success = await this.productRepository.deactivate(id);
    if (!success) throw new AppError("NOT_FOUND", `Product with id '${id}' not found`, 404);
  }
}
