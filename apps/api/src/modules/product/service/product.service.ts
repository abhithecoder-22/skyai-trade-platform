import crypto from "crypto";
import { AppError } from "../../../middleware/error-handler";
import { PaginationUtil } from "../../../core/utils";
import { S3Utils } from "../../document/utils/s3.utils";
import { ProductRepository } from "../repository/product.repository";
import {
  CreateProductInputModel,
  ProductImageUploadInputModel,
  ProductImageUploadUrlModel,
  ProductListQueryModel,
  ProductModel,
  UpdateProductInputModel,
} from "../model/product.model";

// Signed image URLs live for an hour so a marketplace/dashboard page stays
// valid for a normal browsing session without re-fetching the product.
const IMAGE_URL_TTL_SECONDS = 3600;

const CONTENT_TYPE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export class ProductService {
  constructor(private readonly productRepository: ProductRepository) {}

  /** Resolves each stored S3 key in `images` to a fresh signed URL — signing
   *  is a local computation (no network call), so doing this per-request for
   *  every product in a list is cheap. */
  private async attachImageUrls(product: ProductModel): Promise<ProductModel> {
    const imageUrls = await Promise.all(
      product.images.map((key) => S3Utils.getSignedDownloadUrl(key, IMAGE_URL_TTL_SECONDS))
    );
    return { ...product, imageUrls };
  }

  private async attachImageUrlsMany(products: ProductModel[]): Promise<ProductModel[]> {
    return Promise.all(products.map((p) => this.attachImageUrls(p)));
  }

  async list(query: ProductListQueryModel) {
    const { page, limit } = PaginationUtil.parse(query);
    const { items, total } = await this.productRepository.findMany(query);
    return { items: await this.attachImageUrlsMany(items), meta: PaginationUtil.meta(page, limit, total) };
  }

  async listMine(sellerId: string, query: ProductListQueryModel) {
    const { page, limit } = PaginationUtil.parse(query);
    const { items, total } = await this.productRepository.findBySeller(sellerId, query);
    return { items: await this.attachImageUrlsMany(items), meta: PaginationUtil.meta(page, limit, total) };
  }

  async getById(id: string): Promise<ProductModel> {
    const product = await this.productRepository.findById(id);
    if (!product) throw new AppError("NOT_FOUND", `Product with id '${id}' not found`, 404);
    return this.attachImageUrls(product);
  }

  async create(sellerId: string, input: CreateProductInputModel): Promise<ProductModel> {
    const product = await this.productRepository.create(sellerId, input);
    return this.attachImageUrls(product);
  }

  /** Issues a presigned S3 PUT URL so the seller's browser can upload a
   *  product image directly to S3 — the file never passes through our API. */
  async createImageUploadUrl(
    sellerId: string,
    input: ProductImageUploadInputModel
  ): Promise<ProductImageUploadUrlModel> {
    const extension = CONTENT_TYPE_EXTENSIONS[input.contentType] ?? "bin";
    const key = `product-images/${sellerId}/${crypto.randomUUID()}.${extension}`;
    const uploadUrl = await S3Utils.getSignedUploadUrl(key, input.contentType);
    return { uploadUrl, key };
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
    return this.attachImageUrls(product);
  }

  async remove(id: string, sellerId: string): Promise<void> {
    await this.assertOwnership(id, sellerId);
    const success = await this.productRepository.deactivate(id);
    if (!success) throw new AppError("NOT_FOUND", `Product with id '${id}' not found`, 404);
  }
}
