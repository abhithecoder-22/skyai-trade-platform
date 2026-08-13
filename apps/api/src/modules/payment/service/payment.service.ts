import { AppError } from "../../../middleware/error-handler";
import { PaymentRepository } from "../repository/payment.repository";
import { CheckoutSessionModel, CreateCheckoutInputModel, WebhookResultModel } from "../model/payment.model";
import { PaymentUtils } from "../utils/payment.utils";

export class PaymentService {
  constructor(private readonly paymentRepository: PaymentRepository) {}

  async createCheckout(input: CreateCheckoutInputModel): Promise<CheckoutSessionModel> {
    const existing = await this.paymentRepository.findByOrderId(input.orderId);
    if (existing?.status === "COMPLETED") {
      throw new AppError("VALIDATION_ERROR", "Order is already paid", 422);
    }
    return PaymentUtils.buildPlaceholderCheckout(input.orderId);
  }

  async handleWebhook(payload: Buffer, signature: string): Promise<WebhookResultModel> {
    void payload;
    void signature;
    return { received: true, event: "checkout.session.completed" };
  }
}
