import { Router } from "express";
import { AsyncHandlerUtil, ValidateUtil } from "../../../core/utils";
import { adminController } from "../../../core/model";
import { AuthMiddleware } from "../../../middleware/auth.middleware";
import {
  adminIdParamSchema,
  adminListQuerySchema,
  updateProductStatusSchema,
  updateUserStatusSchema,
} from "../schema/admin.schema";

export const adminRoutes = Router();

adminRoutes.use(AuthMiddleware.authenticate, AuthMiddleware.requireRole("ADMIN"));

adminRoutes.get(
  "/users",
  ValidateUtil.request({ query: adminListQuerySchema }),
  AsyncHandlerUtil.wrap(adminController.listUsers)
);

adminRoutes.get("/stats", AsyncHandlerUtil.wrap(adminController.getStats));

adminRoutes.get(
  "/products",
  ValidateUtil.request({ query: adminListQuerySchema }),
  AsyncHandlerUtil.wrap(adminController.listProducts)
);

adminRoutes.patch(
  "/users/:id/status",
  ValidateUtil.request({ params: adminIdParamSchema, body: updateUserStatusSchema }),
  AsyncHandlerUtil.wrap(adminController.updateUserStatus)
);

adminRoutes.patch(
  "/products/:id/status",
  ValidateUtil.request({ params: adminIdParamSchema, body: updateProductStatusSchema }),
  AsyncHandlerUtil.wrap(adminController.updateProductStatus)
);
