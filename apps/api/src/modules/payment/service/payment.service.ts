import { AppError } from "../../../middleware/error-handler";
import { config } from "../../../config";
import { PaymentRepository } from "../repository/payment.repository";
import { OrderRepository } from "../../order/repository/order.repository";
import { DocumentService } from "../../document/service/document.service";
import { ProductRepository } from "../../product/repository/product.repository";
import { AuthRepository } from "../../auth/repository/auth.repository";
import { MailerUtils } from "../../notification/utils/mailer.utils";
import { EmailTemplates } from "../../notification/utils/emailTemplates.utils";
import { CheckoutSessionModel, CreateCheckoutInputModel, WebhookResultModel } from "../model/payment.model";
import { PaymentUtils } from "../utils/payment.utils";

interface RazorpayWebhookPayload {
  event: string;
  payload?: {
    payment?: {
      entity?: {
        id: string;
        order_id: string;
        status: string;
      };
    };
  };
}

export class PaymentService {
  constructor(
    private readonly paymentRepository: PaymentRepository,
    private readonly orderRepository: OrderRepository,
    private readonly documentService: DocumentService,
    private readonly productRepository: ProductRepository,
    private readonly authRepository: AuthRepository
  ) {}

  async createCheckout(input: CreateCheckoutInputModel): Promise<CheckoutSessionModel> {
    const order = await this.orderRepository.findById(input.orderId);
    if (!order) {
      throw new AppError("NOT_FOUND", `Order with id '${input.orderId}' not found`, 404);
    }
    if (order.status === "COMPLIANCE_HOLD") {
      throw new AppError(
        "VALIDATION_ERROR",
        `Order cannot be paid: ${order.complianceResult.restrictedReason ?? "compliance hold"}`,
        422
      );
    }

    const existing = await this.paymentRepository.findByOrderId(input.orderId);
    if (existing?.status === "COMPLETED") {
      throw new AppError("VALIDATION_ERROR", "Order is already paid", 422);
    }
    if (existing?.status === "PENDING" && existing.razorpayOrderId) {
      return {
        razorpayOrderId: existing.razorpayOrderId,
        razorpayKeyId: config.razorpay.keyId,
        amount: existing.amount,
        currency: existing.currency,
      };
    }

    const razorpayOrder = await PaymentUtils.createRazorpayOrder(order.id, order.totalAmount, order.currency);
    await this.paymentRepository.create({
      orderId: order.id,
      razorpayOrderId: razorpayOrder.id,
      amount: order.totalAmount,
      currency: order.currency,
    });

    return {
      razorpayOrderId: razorpayOrder.id,
      razorpayKeyId: config.razorpay.keyId,
      amount: order.totalAmount,
      currency: order.currency,
    };
  }

  async handleWebhook(payload: Buffer, signature: string): Promise<WebhookResultModel> {
    const valid = PaymentUtils.verifyWebhookSignature(payload, signature);
    if (!valid) {
      throw new AppError("UNAUTHORIZED", "Invalid webhook signature", 401);
    }

    const body = JSON.parse(payload.toString()) as RazorpayWebhookPayload;
    const entity = body.payload?.payment?.entity;

    if (body.event === "payment.captured" && entity) {
      const payment = await this.paymentRepository.markCompleted(entity.order_id, entity.id);
      if (payment) {
        await this.orderRepository.markPaid(payment.orderId);
        // Fire-and-forget: neither must ever block/fail the webhook response.
        void this.documentService.generateForPaidOrder(payment.orderId);
        void this.notifyBuyerOfPayment(payment.orderId).catch((err) => {
          console.error(`[payment] Failed to notify buyer for order ${payment.orderId}:`, err);
        });
        return { received: true, event: body.event, orderId: payment.orderId };
      }
    }

    if (body.event === "payment.failed" && entity) {
      const payment = await this.paymentRepository.markFailed(entity.order_id);
      if (payment) {
        return { received: true, event: body.event, orderId: payment.orderId };
      }
    }

    return { received: true, event: body.event };
  }

  private async notifyBuyerOfPayment(orderId: string): Promise<void> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) return;

    const [buyer, product] = await Promise.all([
      this.authRepository.findById(order.buyerId),
      this.productRepository.findById(order.productId),
    ]);
    if (!buyer) return;

    const { subject, html } = EmailTemplates.paymentConfirmedForBuyer({
      productTitle: product?.title ?? "your order",
      totalAmount: order.totalAmount,
      currency: order.currency,
      orderUrl: `${config.appUrl}/orders/${order.id}`,
    });
    await MailerUtils.send({ to: buyer.email, subject, html });
  }
}
