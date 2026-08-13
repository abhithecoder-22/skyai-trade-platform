import { Router } from "express";
import { AsyncHandlerUtil, ValidateUtil } from "../../../core/utils";
import { complianceController } from "../../../core/model";
import { complianceCheckSchema, hsCodeSearchQuerySchema } from "../schema/compliance.schema";

export const complianceRoutes = Router();

complianceRoutes.post(
  "/check",
  ValidateUtil.request({ body: complianceCheckSchema }),
  AsyncHandlerUtil.wrap(complianceController.check)
);

complianceRoutes.get(
  "/hs-codes/search",
  ValidateUtil.request({ query: hsCodeSearchQuerySchema }),
  AsyncHandlerUtil.wrap(complianceController.searchHsCodes)
);

complianceRoutes.get(
  "/restricted-countries",
  AsyncHandlerUtil.wrap(complianceController.listRestricted)
);
