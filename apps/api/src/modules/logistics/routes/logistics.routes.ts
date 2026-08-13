import { Router } from "express";
import { AsyncHandlerUtil, ValidateUtil } from "../../../core/utils";
import { logisticsController } from "../../../core/model";
import { shippingQuoteSchema } from "../schema/logistics.schema";

export const logisticsRoutes = Router();

logisticsRoutes.post(
  "/quote",
  ValidateUtil.request({ body: shippingQuoteSchema }),
  AsyncHandlerUtil.wrap(logisticsController.getQuote)
);
