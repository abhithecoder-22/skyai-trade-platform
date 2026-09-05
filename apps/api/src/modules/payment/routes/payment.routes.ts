import { Router } from "express";
import { AsyncHandlerUtil, ValidateUtil } from "../../../core/utils";
import { paymentController } from "../../../core/model";
import { AuthMiddleware } from "../../../middleware/auth.middleware";
import { createCheckoutBatchSchema, createCheckoutSchema } from "../schema/payment.schema";

export const paymentRoutes = Router();

paymentRoutes.post(
  "/checkout",
  AuthMiddleware.authenticate,
  ValidateUtil.request({ body: createCheckoutSchema }),
  AsyncHandlerUtil.wrap(paymentController.createCheckout)
);

paymentRoutes.post(
  "/checkout-batch",
  AuthMiddleware.authenticate,
  ValidateUtil.request({ body: createCheckoutBatchSchema }),
  AsyncHandlerUtil.wrap(paymentController.createCheckoutBatch)
);

paymentRoutes.post(
  "/webhook",
  AsyncHandlerUtil.wrap(paymentController.handleWebhook)
);
