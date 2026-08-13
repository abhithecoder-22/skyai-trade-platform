import { Response } from "express";
import { ResponseUtil } from "../../../core/utils/response.util";
import { AuthRequest } from "../../../middleware/auth.middleware";
import { AuthService } from "../service/auth.service";
import { LoginInputModel, RegisterInputModel } from "../model/auth.model";

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as RegisterInputModel;
    const user = await this.authService.register(input);
    return ResponseUtil.created(res, user);
  };

  login = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as LoginInputModel;
    const result = await this.authService.login(input);
    return ResponseUtil.success(res, result);
  };

  me = async (req: AuthRequest, res: Response): Promise<Response> => {
    const userId = req.user?.id ?? "placeholder";
    const user = await this.authService.getProfile(userId);
    return ResponseUtil.success(res, user);
  };
}
