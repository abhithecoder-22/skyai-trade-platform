import { OrderRepository } from "../../modules/order/repository/order.repository";
import { OrderService } from "../../modules/order/service/order.service";
import { OrderController } from "../../modules/order/controller/order.controller";
import { ProductRepository } from "../../modules/product/repository/product.repository";
import { ComplianceRepository } from "../../modules/compliance/repository/compliance.repository";
import { ComplianceService } from "../../modules/compliance/service/compliance.service";

const orderRepository = new OrderRepository();
const productRepository = new ProductRepository();
const complianceService = new ComplianceService(new ComplianceRepository());
const orderService = new OrderService(orderRepository, productRepository, complianceService);
export const orderController = new OrderController(orderService);
