import { PaymentRepository } from "../../modules/payment/repository/payment.repository";
import { PaymentService } from "../../modules/payment/service/payment.service";
import { PaymentController } from "../../modules/payment/controller/payment.controller";

const paymentRepository = new PaymentRepository();
const paymentService = new PaymentService(paymentRepository);
export const paymentController = new PaymentController(paymentService);
