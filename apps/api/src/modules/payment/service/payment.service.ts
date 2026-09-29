import { AppError } from "../../../middleware/error-handler";
import { config } from "../../../config";
import { PaymentRepository } from "../repository/payment.repository";
import { OrderRepository } from "../../order/repository/order.repository";
import { DocumentService } from "../../document/service/document.service";
import { ProductRepository } from "../../product/repository/product.repository";
import { AuthRepository } from "../../auth/repository/auth.repository";
import { MailerUtils } from "../../notification/utils/mailer.utils";
import { EmailTemplates } from "../../notification/utils/emailTemplates.utils";
import {
  CheckoutSessionModel,
  CreateCheckoutBatchInputModel,
  CreateCheckoutInputModel,
  VerifyPaymentInputModel,
  VerifyPaymentResultModel,
  WebhookResultModel,
} from "../model/payment.model";
import { PaymentUtils } from "../utils/payment.utils";
import { OrderModel } from "../../order/model/order.model";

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
    await this.paymentRepository.upsertForOrder({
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

  /** Cart/multi-item checkout: pays for several existing orders in a single
   *  Razorpay transaction. All orders must belong to the requesting buyer
   *  and to the same seller (single-seller-per-checkout, per the MVP scope). */
  async createCheckoutBatch(buyerId: string, input: CreateCheckoutBatchInputModel): Promise<CheckoutSessionModel> {
    if (input.orderIds.length === 0) {
      throw new AppError("VALIDATION_ERROR", "At least one order is required", 422);
    }

    const orders = await Promise.all(input.orderIds.map((id) => this.orderRepository.findById(id)));
    const missingIndex = orders.findIndex((o) => !o);
    if (missingIndex !== -1) {
      throw new AppError("NOT_FOUND", `Order with id '${input.orderIds[missingIndex]}' not found`, 404);
    }
    const validOrders = orders as OrderModel[];

    for (const order of validOrders) {
      if (order.buyerId !== buyerId) {
        throw new AppError("FORBIDDEN", "You can only pay for your own orders", 403);
      }
    }
    const sellerIds = new Set(validOrders.map((o) => o.sellerId));
    if (sellerIds.size > 1) {
      throw new AppError("VALIDATION_ERROR", "All orders in one checkout must be from the same seller", 422);
    }
    for (const order of validOrders) {
      if (order.status === "COMPLIANCE_HOLD") {
        throw new AppError(
          "VALIDATION_ERROR",
          `Order ${order.id} cannot be paid: ${order.complianceResult.restrictedReason ?? "compliance hold"}`,
          422
        );
      }
      if (order.status !== "PENDING") {
        throw new AppError("VALIDATION_ERROR", `Order ${order.id} is not payable (status: ${order.status})`, 422);
      }
    }

    const currency = validOrders[0].currency;
    const totalAmount = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    const razorpayOrder = await PaymentUtils.createRazorpayOrder(input.orderIds.join(","), totalAmount, currency);
    await Promise.all(
      validOrders.map((order) =>
        this.paymentRepository.upsertForOrder({
          orderId: order.id,
          razorpayOrderId: razorpayOrder.id,
          amount: order.totalAmount,
          currency: order.currency,
        })
      )
    );

    return { razorpayOrderId: razorpayOrder.id, razorpayKeyId: config.razorpay.keyId, amount: totalAmount, currency };
  }

  async handleWebhook(payload: Buffer, signature: string): Promise<WebhookResultModel> {
    const valid = PaymentUtils.verifyWebhookSignature(payload, signature);
    if (!valid) {
      throw new AppError("UNAUTHORIZED", "Invalid webhook signature", 401);
    }

    const body = JSON.parse(payload.toString()) as RazorpayWebhookPayload;
    const entity = body.payload?.payment?.entity;

    if (body.event === "payment.captured" && entity) {
      const orderIds = await this.completePayment(entity.order_id, entity.id);
      return { received: true, event: body.event, orderIds };
    }

    if (body.event === "payment.failed" && entity) {
      const orderIds = await this.paymentRepository.markFailed(entity.order_id);
      return { received: true, event: body.event, orderIds };
    }

    return { received: true, event: body.event };
  }

  /** Confirms payment directly from what Razorpay Checkout hands the browser
   *  on success, instead of waiting on the webhook — the webhook requires
   *  Razorpay's servers to reach our API over the public internet, which
   *  `localhost` never is in local dev, and can also just be slow/delayed in
   *  production. Safe to run alongside the webhook: markCompleted() only
   *  touches payments still PENDING, so whichever path arrives first wins
   *  and the other becomes a no-op. */
  async verifyPayment(input: VerifyPaymentInputModel): Promise<VerifyPaymentResultModel> {
    const valid = PaymentUtils.verifyPaymentSignature(
      input.razorpayOrderId,
      input.razorpayPaymentId,
      input.razorpaySignature
    );
    if (!valid) {
      throw new AppError("UNAUTHORIZED", "Invalid payment signature", 401);
    }

    const orderIds = await this.completePayment(input.razorpayOrderId, input.razorpayPaymentId);
    return { verified: true, orderIds };
  }

  private async completePayment(razorpayOrderId: string, razorpayPaymentId: string): Promise<string[]> {
    const orderIds = await this.paymentRepository.markCompleted(razorpayOrderId, razorpayPaymentId);
    for (const orderId of orderIds) {
      await this.orderRepository.markPaid(orderId);
      // Fire-and-forget: neither must ever block/fail the caller (webhook response or verify request).
      void this.documentService.generateForPaidOrder(orderId);
      void this.notifyBuyerOfPayment(orderId).catch((err) => {
        console.error(`[payment] Failed to notify buyer for order ${orderId}:`, err);
      });
    }
    return orderIds;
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
