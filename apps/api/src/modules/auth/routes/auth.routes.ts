import { Router } from "express";
import { AsyncHandlerUtil, ValidateUtil } from "../../../core/utils";
import { authController } from "../../../core/model";
import { AuthMiddleware } from "../../../middleware/auth.middleware";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  googleOAuthSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  updateProfileSchema,
  verifyEmailSchema,
} from "../schema/auth.schema";

export const authRoutes = Router();

authRoutes.post(
  "/register",
  ValidateUtil.request({ body: registerSchema }),
  AsyncHandlerUtil.wrap(authController.register)
);

authRoutes.post(
  "/login",
  ValidateUtil.request({ body: loginSchema }),
  AsyncHandlerUtil.wrap(authController.login)
);

authRoutes.post(
  "/oauth/google",
  ValidateUtil.request({ body: googleOAuthSchema }),
  AsyncHandlerUtil.wrap(authController.googleOAuth)
);

authRoutes.get(
  "/me",
  AuthMiddleware.authenticate,
  AsyncHandlerUtil.wrap(authController.me)
);

authRoutes.patch(
  "/me",
  AuthMiddleware.authenticate,
  ValidateUtil.request({ body: updateProfileSchema }),
  AsyncHandlerUtil.wrap(authController.updateProfile)
);

authRoutes.post(
  "/change-password",
  AuthMiddleware.authenticate,
  ValidateUtil.request({ body: changePasswordSchema }),
  AsyncHandlerUtil.wrap(authController.changePassword)
);

authRoutes.post(
  "/forgot-password",
  ValidateUtil.request({ body: forgotPasswordSchema }),
  AsyncHandlerUtil.wrap(authController.forgotPassword)
);

authRoutes.post(
  "/reset-password",
  ValidateUtil.request({ body: resetPasswordSchema }),
  AsyncHandlerUtil.wrap(authController.resetPassword)
);

authRoutes.post(
  "/verify-email",
  ValidateUtil.request({ body: verifyEmailSchema }),
  AsyncHandlerUtil.wrap(authController.verifyEmail)
);

authRoutes.post(
  "/resend-verification",
  ValidateUtil.request({ body: resendVerificationSchema }),
  AsyncHandlerUtil.wrap(authController.resendVerification)
);
