import { Response } from "express";
import { ResponseUtil } from "../../../core/utils/response.util";
import { AuthRequest } from "../../../middleware/auth.middleware";
import { AdminService } from "../service/admin.service";
import {
  AdminListQueryModel,
  UpdateProductStatusInputModel,
  UpdateUserStatusInputModel,
} from "../model/admin.model";

export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  listUsers = async (req: AuthRequest, res: Response): Promise<Response> => {
    const query = req.query as unknown as AdminListQueryModel;
    const { items, meta } = await this.adminService.listUsers(query);
    return ResponseUtil.paginated(res, items, meta);
  };

  listProducts = async (req: AuthRequest, res: Response): Promise<Response> => {
    const query = req.query as unknown as AdminListQueryModel;
    const { items, meta } = await this.adminService.listProducts(query);
    return ResponseUtil.paginated(res, items, meta);
  };

  getStats = async (_req: AuthRequest, res: Response): Promise<Response> => {
    const stats = await this.adminService.getStats();
    return ResponseUtil.success(res, stats);
  };

  updateUserStatus = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as UpdateUserStatusInputModel;
    const user = await this.adminService.updateUserStatus(req.params.id, input);
    return ResponseUtil.success(res, user);
  };

  updateProductStatus = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as UpdateProductStatusInputModel;
    const result = await this.adminService.updateProductStatus(req.params.id, input);
    return ResponseUtil.success(res, result);
  };
}
