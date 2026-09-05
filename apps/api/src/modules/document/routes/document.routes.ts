import { Router } from "express";
import { AsyncHandlerUtil, ValidateUtil } from "../../../core/utils";
import { documentController } from "../../../core/model";
import { AuthMiddleware } from "../../../middleware/auth.middleware";
import { orderIdParamSchema } from "../schema/document.schema";

export const documentRoutes = Router();

documentRoutes.get(
  "/:id/documents",
  AuthMiddleware.authenticate,
  ValidateUtil.request({ params: orderIdParamSchema }),
  AsyncHandlerUtil.wrap(documentController.listByOrder)
);

documentRoutes.get(
  "/:id/documents/:documentId/download",
  AuthMiddleware.authenticate,
  AsyncHandlerUtil.wrap(documentController.getDownloadUrl)
);
