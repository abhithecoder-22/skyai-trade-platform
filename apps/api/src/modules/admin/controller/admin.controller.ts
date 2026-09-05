import { Response } from "express";
import { ResponseUtil } from "../../../core/utils/response.util";
import { AuthRequest } from "../../../middleware/auth.middleware";
import { AdminService } from "../service/admin.service";
import {
  AdminListQueryModel,
  CreateHsCodeInputModel,
  CreateRestrictedCountryInputModel,
  UpdateHsCodeInputModel,
  UpdateProductStatusInputModel,
  UpdateRestrictedCountryInputModel,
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

  listHsCodes = async (req: AuthRequest, res: Response): Promise<Response> => {
    const query = req.query as unknown as AdminListQueryModel;
    const { items, meta } = await this.adminService.listHsCodes(query);
    return ResponseUtil.paginated(res, items, meta);
  };

  createHsCode = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as CreateHsCodeInputModel;
    const hsCode = await this.adminService.createHsCode(input);
    return ResponseUtil.created(res, hsCode);
  };

  updateHsCode = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as UpdateHsCodeInputModel;
    const hsCode = await this.adminService.updateHsCode(req.params.id, input);
    return ResponseUtil.success(res, hsCode);
  };

  deleteHsCode = async (req: AuthRequest, res: Response): Promise<Response> => {
    await this.adminService.deleteHsCode(req.params.id);
    return ResponseUtil.noContent(res);
  };

  listRestrictedCountries = async (req: AuthRequest, res: Response): Promise<Response> => {
    const query = req.query as unknown as AdminListQueryModel;
    const { items, meta } = await this.adminService.listRestrictedCountries(query);
    return ResponseUtil.paginated(res, items, meta);
  };

  createRestrictedCountry = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as CreateRestrictedCountryInputModel;
    const country = await this.adminService.createRestrictedCountry(input);
    return ResponseUtil.created(res, country);
  };

  updateRestrictedCountry = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as UpdateRestrictedCountryInputModel;
    const country = await this.adminService.updateRestrictedCountry(req.params.id, input);
    return ResponseUtil.success(res, country);
  };

  deleteRestrictedCountry = async (req: AuthRequest, res: Response): Promise<Response> => {
    await this.adminService.deleteRestrictedCountry(req.params.id);
    return ResponseUtil.noContent(res);
  };
}
