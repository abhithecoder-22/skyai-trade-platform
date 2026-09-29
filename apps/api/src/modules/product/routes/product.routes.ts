import { Router } from "express";
import { AsyncHandlerUtil, ValidateUtil } from "../../../core/utils";
import { productController } from "../../../core/model";
import { AuthMiddleware } from "../../../middleware/auth.middleware";
import {
  createProductSchema,
  productIdParamSchema,
  productListQuerySchema,
  requestImageUploadSchema,
  updateProductSchema,
} from "../schema/product.schema";

export const productRoutes = Router();

productRoutes.get(
  "/",
  ValidateUtil.request({ query: productListQuerySchema }),
  AsyncHandlerUtil.wrap(productController.list)
);

productRoutes.get(
  "/mine",
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRole("SELLER"),
  ValidateUtil.request({ query: productListQuerySchema }),
  AsyncHandlerUtil.wrap(productController.listMine)
);

productRoutes.post(
  "/upload-image-url",
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRole("SELLER"),
  ValidateUtil.request({ body: requestImageUploadSchema }),
  AsyncHandlerUtil.wrap(productController.requestImageUpload)
);

productRoutes.get(
  "/:id",
  ValidateUtil.request({ params: productIdParamSchema }),
  AsyncHandlerUtil.wrap(productController.getById)
);

productRoutes.post(
  "/",
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRole("SELLER"),
  ValidateUtil.request({ body: createProductSchema }),
  AsyncHandlerUtil.wrap(productController.create)
);

productRoutes.patch(
  "/:id",
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRole("SELLER"),
  ValidateUtil.request({ params: productIdParamSchema, body: updateProductSchema }),
  AsyncHandlerUtil.wrap(productController.update)
);

productRoutes.delete(
  "/:id",
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRole("SELLER"),
  ValidateUtil.request({ params: productIdParamSchema }),
  AsyncHandlerUtil.wrap(productController.remove)
);
