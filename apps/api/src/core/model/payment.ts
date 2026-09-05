import { PaymentRepository } from "../../modules/payment/repository/payment.repository";
import { PaymentService } from "../../modules/payment/service/payment.service";
import { PaymentController } from "../../modules/payment/controller/payment.controller";
import { OrderRepository } from "../../modules/order/repository/order.repository";
import { ProductRepository } from "../../modules/product/repository/product.repository";
import { AuthRepository } from "../../modules/auth/repository/auth.repository";
import { documentService } from "./document";

const paymentRepository = new PaymentRepository();
const orderRepository = new OrderRepository();
const productRepository = new ProductRepository();
const authRepository = new AuthRepository();
const paymentService = new PaymentService(paymentRepository, orderRepository, documentService, productRepository, authRepository);
export const paymentController = new PaymentController(paymentService);
