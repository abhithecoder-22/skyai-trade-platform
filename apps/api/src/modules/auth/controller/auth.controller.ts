import { Response } from "express";
import { ResponseUtil } from "../../../core/utils/response.util";
import { AuthRequest } from "../../../middleware/auth.middleware";
import { AuthService } from "../service/auth.service";
import {
  ChangePasswordInputModel,
  ForgotPasswordInputModel,
  GoogleOAuthInputModel,
  LoginInputModel,
  RegisterInputModel,
  ResendVerificationInputModel,
  ResetPasswordInputModel,
  UpdateProfileInputModel,
  VerifyEmailInputModel,
} from "../model/auth.model";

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

  googleOAuth = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as GoogleOAuthInputModel;
    const result = await this.authService.loginWithGoogle(input);
    return ResponseUtil.success(res, result);
  };

  me = async (req: AuthRequest, res: Response): Promise<Response> => {
    const userId = req.user?.id ?? "placeholder";
    const user = await this.authService.getProfile(userId);
    return ResponseUtil.success(res, user);
  };

  updateProfile = async (req: AuthRequest, res: Response): Promise<Response> => {
    const userId = req.user?.id ?? "";
    const input = req.body as UpdateProfileInputModel;
    const user = await this.authService.updateProfile(userId, input);
    return ResponseUtil.success(res, user);
  };

  changePassword = async (req: AuthRequest, res: Response): Promise<Response> => {
    const userId = req.user?.id ?? "";
    const input = req.body as ChangePasswordInputModel;
    await this.authService.changePassword(userId, input);
    return ResponseUtil.success(res, { changed: true });
  };

  forgotPassword = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as ForgotPasswordInputModel;
    await this.authService.forgotPassword(input);
    return ResponseUtil.success(res, {
      message: "If that email is registered, a password reset link has been sent.",
    });
  };

  resetPassword = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as ResetPasswordInputModel;
    await this.authService.resetPassword(input);
    return ResponseUtil.success(res, { reset: true });
  };

  verifyEmail = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as VerifyEmailInputModel;
    await this.authService.verifyEmail(input);
    return ResponseUtil.success(res, { verified: true });
  };

  resendVerification = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as ResendVerificationInputModel;
    await this.authService.resendVerification(input);
    return ResponseUtil.success(res, {
      message: "If that email is registered and not yet verified, a new verification link has been sent.",
    });
  };
}
