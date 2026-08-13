import { Router } from "express";
import { AsyncHandlerUtil, ValidateUtil } from "../../../core/utils";
import { aiController } from "../../../core/model";
import { AuthMiddleware } from "../../../middleware/auth.middleware";
import { generateDescriptionSchema, suggestHsCodeSchema } from "../schema/ai.schema";

export const aiRoutes = Router();

aiRoutes.post(
  "/generate-description",
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRole("SELLER"),
  ValidateUtil.request({ body: generateDescriptionSchema }),
  AsyncHandlerUtil.wrap(aiController.generateDescription)
);

aiRoutes.post(
  "/suggest-hs-code",
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRole("SELLER"),
  ValidateUtil.request({ body: suggestHsCodeSchema }),
  AsyncHandlerUtil.wrap(aiController.suggestHsCode)
);
