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

  async getById(id: string): Promise<ProductModel> {
    const product = await this.productRepository.findById(id);
    if (!product) throw new AppError("NOT_FOUND", `Product with id '${id}' not found`, 404);
    return product;
  }

  async create(sellerId: string, input: CreateProductInputModel): Promise<ProductModel> {
    return this.productRepository.create(sellerId, input);
  }

  async update(id: string, input: UpdateProductInputModel): Promise<ProductModel> {
    const product = await this.productRepository.update(id, input);
    if (!product) throw new AppError("NOT_FOUND", `Product with id '${id}' not found`, 404);
    return product;
  }

  async remove(id: string): Promise<void> {
    const success = await this.productRepository.deactivate(id);
    if (!success) throw new AppError("NOT_FOUND", `Product with id '${id}' not found`, 404);
  }
}
