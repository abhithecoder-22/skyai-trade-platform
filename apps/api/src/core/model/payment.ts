import { PaymentRepository } from "../../modules/payment/repository/payment.repository";
import { PaymentService } from "../../modules/payment/service/payment.service";
import { PaymentController } from "../../modules/payment/controller/payment.controller";
import { OrderRepository } from "../../modules/order/repository/order.repository";

const paymentRepository = new PaymentRepository();
const orderRepository = new OrderRepository();
const paymentService = new PaymentService(paymentRepository, orderRepository);
export const paymentController = new PaymentController(paymentService);
