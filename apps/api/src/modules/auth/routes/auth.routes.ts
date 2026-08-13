import { Router } from "express";
import { AsyncHandlerUtil, ValidateUtil } from "../../../core/utils";
import { authController } from "../../../core/model";
import { AuthMiddleware } from "../../../middleware/auth.middleware";
import { loginSchema, registerSchema } from "../schema/auth.schema";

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

authRoutes.get(
  "/me",
  AuthMiddleware.authenticate,
  AsyncHandlerUtil.wrap(authController.me)
);
