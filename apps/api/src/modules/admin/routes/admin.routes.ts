import { Router } from "express";
import { AsyncHandlerUtil, ValidateUtil } from "../../../core/utils";
import { adminController } from "../../../core/model";
import { AuthMiddleware } from "../../../middleware/auth.middleware";
import {
  adminIdParamSchema,
  adminListQuerySchema,
  createHsCodeSchema,
  createRestrictedCountrySchema,
  updateHsCodeSchema,
  updateProductStatusSchema,
  updateRestrictedCountrySchema,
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

adminRoutes.get(
  "/hs-codes",
  ValidateUtil.request({ query: adminListQuerySchema }),
  AsyncHandlerUtil.wrap(adminController.listHsCodes)
);

adminRoutes.post(
  "/hs-codes",
  ValidateUtil.request({ body: createHsCodeSchema }),
  AsyncHandlerUtil.wrap(adminController.createHsCode)
);

adminRoutes.patch(
  "/hs-codes/:id",
  ValidateUtil.request({ params: adminIdParamSchema, body: updateHsCodeSchema }),
  AsyncHandlerUtil.wrap(adminController.updateHsCode)
);

adminRoutes.delete(
  "/hs-codes/:id",
  ValidateUtil.request({ params: adminIdParamSchema }),
  AsyncHandlerUtil.wrap(adminController.deleteHsCode)
);

adminRoutes.get(
  "/restricted-countries",
  ValidateUtil.request({ query: adminListQuerySchema }),
  AsyncHandlerUtil.wrap(adminController.listRestrictedCountries)
);

adminRoutes.post(
  "/restricted-countries",
  ValidateUtil.request({ body: createRestrictedCountrySchema }),
  AsyncHandlerUtil.wrap(adminController.createRestrictedCountry)
);

adminRoutes.patch(
  "/restricted-countries/:id",
  ValidateUtil.request({ params: adminIdParamSchema, body: updateRestrictedCountrySchema }),
  AsyncHandlerUtil.wrap(adminController.updateRestrictedCountry)
);

adminRoutes.delete(
  "/restricted-countries/:id",
  ValidateUtil.request({ params: adminIdParamSchema }),
  AsyncHandlerUtil.wrap(adminController.deleteRestrictedCountry)
);
