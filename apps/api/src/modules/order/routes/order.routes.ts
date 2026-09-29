import { Router } from "express";
import { AsyncHandlerUtil, ValidateUtil } from "../../../core/utils";
import { orderController } from "../../../core/model";
import { AuthMiddleware } from "../../../middleware/auth.middleware";
import {
  advanceShipmentSchema,
  createOrderSchema,
  orderIdParamSchema,
  orderListQuerySchema,
  reviewComplianceSchema,
  shipOrderSchema,
} from "../schema/order.schema";

export const orderRoutes = Router();

orderRoutes.post(
  "/",
  AuthMiddleware.authenticate,
  ValidateUtil.request({ body: createOrderSchema }),
  AsyncHandlerUtil.wrap(orderController.create)
);

orderRoutes.get(
  "/",
  AuthMiddleware.authenticate,
  ValidateUtil.request({ query: orderListQuerySchema }),
  AsyncHandlerUtil.wrap(orderController.list)
);

orderRoutes.get(
  "/:id",
  AuthMiddleware.authenticate,
  ValidateUtil.request({ params: orderIdParamSchema }),
  AsyncHandlerUtil.wrap(orderController.getById)
);

orderRoutes.patch(
  "/:id/ship",
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRole("SELLER"),
  ValidateUtil.request({ params: orderIdParamSchema, body: shipOrderSchema }),
  AsyncHandlerUtil.wrap(orderController.ship)
);

orderRoutes.patch(
  "/:id/deliver",
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRole("BUYER"),
  ValidateUtil.request({ params: orderIdParamSchema }),
  AsyncHandlerUtil.wrap(orderController.markDelivered)
);

orderRoutes.patch(
  "/:id/shipment/advance",
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRole("ADMIN"),
  ValidateUtil.request({ params: orderIdParamSchema, body: advanceShipmentSchema }),
  AsyncHandlerUtil.wrap(orderController.advanceShipment)
);

orderRoutes.patch(
  "/:id/compliance-review",
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRole("ADMIN"),
  ValidateUtil.request({ params: orderIdParamSchema, body: reviewComplianceSchema }),
  AsyncHandlerUtil.wrap(orderController.reviewCompliance)
);
