import { PaymentRepository } from "../../modules/payment/repository/payment.repository";
import { PaymentService } from "../../modules/payment/service/payment.service";
import { PaymentController } from "../../modules/payment/controller/payment.controller";
import { OrderRepository } from "../../modules/order/repository/order.repository";
import { documentService } from "./document";

const paymentRepository = new PaymentRepository();
const orderRepository = new OrderRepository();
const paymentService = new PaymentService(paymentRepository, orderRepository, documentService);
export const paymentController = new PaymentController(paymentService);
