import { Response } from "express";
import { ResponseUtil } from "../../../core/utils/response.util";
import { AuthRequest } from "../../../middleware/auth.middleware";
import { ProductService } from "../service/product.service";
import {
  CreateProductInputModel,
  ProductImageUploadInputModel,
  ProductListQueryModel,
  UpdateProductInputModel,
} from "../model/product.model";

export class ProductController {
  constructor(private readonly productService: ProductService) {}

  list = async (req: AuthRequest, res: Response): Promise<Response> => {
    const query = req.query as unknown as ProductListQueryModel;
    const { items, meta } = await this.productService.list(query);
    return ResponseUtil.paginated(res, items, meta);
  };

  listMine = async (req: AuthRequest, res: Response): Promise<Response> => {
    const sellerId = req.user?.id ?? "";
    const query = req.query as unknown as ProductListQueryModel;
    const { items, meta } = await this.productService.listMine(sellerId, query);
    return ResponseUtil.paginated(res, items, meta);
  };

  getById = async (req: AuthRequest, res: Response): Promise<Response> => {
    const product = await this.productService.getById(req.params.id);
    return ResponseUtil.success(res, product);
  };

  requestImageUpload = async (req: AuthRequest, res: Response): Promise<Response> => {
    const sellerId = req.user?.id ?? "";
    const input = req.body as ProductImageUploadInputModel;
    const result = await this.productService.createImageUploadUrl(sellerId, input);
    return ResponseUtil.success(res, result);
  };

  create = async (req: AuthRequest, res: Response): Promise<Response> => {
    const sellerId = req.user?.id ?? "placeholder";
    const input = req.body as CreateProductInputModel;
    const product = await this.productService.create(sellerId, input);
    return ResponseUtil.created(res, product);
  };

  update = async (req: AuthRequest, res: Response): Promise<Response> => {
    const sellerId = req.user?.id ?? "";
    const input = req.body as UpdateProductInputModel;
    const product = await this.productService.update(req.params.id, sellerId, input);
    return ResponseUtil.success(res, product);
  };

  remove = async (req: AuthRequest, res: Response): Promise<Response> => {
    const sellerId = req.user?.id ?? "";
    await this.productService.remove(req.params.id, sellerId);
    return ResponseUtil.noContent(res);
  };
}
