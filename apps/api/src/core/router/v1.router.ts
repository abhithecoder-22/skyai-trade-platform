import { Router } from "express";
import { authRoutes } from "../../modules/auth/routes/auth.routes";
import { productRoutes } from "../../modules/product/routes/product.routes";
import { complianceRoutes } from "../../modules/compliance/routes/compliance.routes";
import { aiRoutes } from "../../modules/ai/routes/ai.routes";
import { orderRoutes } from "../../modules/order/routes/order.routes";
import { paymentRoutes } from "../../modules/payment/routes/payment.routes";
import { logisticsRoutes } from "../../modules/logistics/routes/logistics.routes";
import { documentRoutes } from "../../modules/document/routes/document.routes";
import { adminRoutes } from "../../modules/admin/routes/admin.routes";

export function createV1Router(): Router {
  const v1 = Router();

  v1.use("/auth", authRoutes);
  v1.use("/products", productRoutes);
  v1.use("/compliance", complianceRoutes);
  v1.use("/ai", aiRoutes);
  v1.use("/orders", orderRoutes);
  v1.use("/payments", paymentRoutes);
  v1.use("/logistics", logisticsRoutes);
  v1.use("/orders", documentRoutes);
  v1.use("/admin", adminRoutes);

  return v1;
}
