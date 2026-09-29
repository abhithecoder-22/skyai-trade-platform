import { AppError } from "../../../middleware/error-handler";
import { PaginationUtil } from "../../../core/utils";
import { config } from "../../../config";
import { OrderRepository } from "../repository/order.repository";
import { ProductRepository } from "../../product/repository/product.repository";
import { ComplianceService } from "../../compliance/service/compliance.service";
import { AuthRepository } from "../../auth/repository/auth.repository";
import { MailerUtils } from "../../notification/utils/mailer.utils";
import { EmailTemplates } from "../../notification/utils/emailTemplates.utils";
import { S3Utils } from "../../document/utils/s3.utils";

// Signed product-thumbnail URLs live for an hour, matching ProductService's
// own TTL for the same kind of image.
const IMAGE_URL_TTL_SECONDS = 3600;
import {
  AdvanceShipmentInputModel,
  CreateOrderInputModel,
  OrderListQueryModel,
  OrderModel,
  ReviewComplianceInputModel,
  ShipOrderInputModel,
  ShipmentStatusModel,
} from "../model/order.model";

// The pipeline order — an admin can only move a shipment forward (or into
// EXCEPTION from anywhere), never backward, so the progress bar and history
// stay a coherent, one-directional timeline.
const PIPELINE_ORDER: ShipmentStatusModel[] = [
  "PENDING",
  "LABEL_CREATED",
  "PICKED_UP",
  "IN_TRANSIT",
  "CUSTOMS",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

// Flat placeholder shipping rates until real carrier-rate integration (DHL/FedEx) lands.
const DOMESTIC_SHIPPING_COST = 10;
const INTERNATIONAL_SHIPPING_COST = 45;

export interface OrderScope {
  userId: string;
  role: string;
}

export class OrderService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly productRepository: ProductRepository,
    private readonly complianceService: ComplianceService,
    private readonly authRepository: AuthRepository
  ) {}

  /** Resolves the product thumbnail's raw S3 key (set by the repository) to
   *  a signed, directly displayable URL — signing is a local computation, no
   *  network call, so doing this per-order is cheap even across a list. */
  private async resolveImageUrl(order: OrderModel): Promise<OrderModel> {
    if (!order.product.imageUrl) return order;
    const imageUrl = await S3Utils.getSignedDownloadUrl(order.product.imageUrl, IMAGE_URL_TTL_SECONDS);
    return { ...order, product: { ...order.product, imageUrl } };
  }

  async list(query: OrderListQueryModel, scope: OrderScope) {
    const { page, limit } = PaginationUtil.parse(query);
    const repoScope =
      scope.role === "SELLER" ? { sellerId: scope.userId } : scope.role === "ADMIN" ? {} : { buyerId: scope.userId };
    const { items, total } = await this.orderRepository.findMany(query, repoScope);
    return { items: await Promise.all(items.map((o) => this.resolveImageUrl(o))), meta: PaginationUtil.meta(page, limit, total) };
  }

  async getById(id: string): Promise<OrderModel> {
    const order = await this.orderRepository.findById(id);
    if (!order) throw new AppError("NOT_FOUND", `Order with id '${id}' not found`, 404);
    return this.resolveImageUrl(order);
  }

  async create(buyerId: string, input: CreateOrderInputModel): Promise<OrderModel> {
    const product = await this.productRepository.findById(input.productId);
    if (!product) {
      throw new AppError("NOT_FOUND", `Product with id '${input.productId}' not found`, 404);
    }
    if (product.status !== "ACTIVE") {
      throw new AppError("VALIDATION_ERROR", "This product is not available for purchase", 422);
    }
    if (product.sellerId === buyerId) {
      throw new AppError("VALIDATION_ERROR", "You cannot order your own product", 422);
    }

    const destinationCountry = input.shippingAddress.country;
    const isInternational = destinationCountry !== product.originCountry;

    // Order Compliance: run before the order is allowed to proceed to fulfillment.
    const complianceResult = await this.complianceService.check({
      hsCode: product.hsCode,
      originCountry: product.originCountry,
      destinationCountry,
    });

    const unitPrice = product.price;
    const shippingCost = isInternational ? INTERNATIONAL_SHIPPING_COST : DOMESTIC_SHIPPING_COST;
    const totalAmount = unitPrice * input.quantity + shippingCost;

    const order = await this.orderRepository.create({
      buyerId,
      sellerId: product.sellerId,
      productId: product.id,
      quantity: input.quantity,
      unitPrice,
      shippingCost,
      totalAmount,
      currency: product.currency,
      status: complianceResult.allowed ? "PENDING" : "COMPLIANCE_HOLD",
      isInternational,
      shippingAddress: input.shippingAddress,
      complianceResult,
    });

    // Fire-and-forget: notifying the seller must never block/fail order creation.
    void this.notifySellerOfNewOrder(order, product.title).catch((err) => {
      console.error(`[order] Failed to notify seller for order ${order.id}:`, err);
    });

    return this.resolveImageUrl(order);
  }

  private async notifySellerOfNewOrder(order: OrderModel, productTitle: string): Promise<void> {
    const seller = await this.authRepository.findById(order.sellerId);
    if (!seller) return;

    const { subject, html } = EmailTemplates.newOrderForSeller({
      productTitle,
      quantity: order.quantity,
      totalAmount: order.totalAmount,
      currency: order.currency,
      orderUrl: `${config.appUrl}/orders/${order.id}`,
    });
    await MailerUtils.send({ to: seller.email, subject, html });
  }

  async ship(id: string, input: ShipOrderInputModel): Promise<OrderModel> {
    const existing = await this.orderRepository.findById(id);
    if (!existing) throw new AppError("NOT_FOUND", `Order with id '${id}' not found`, 404);

    if (existing.status === "COMPLIANCE_HOLD" || !existing.complianceResult.allowed) {
      throw new AppError(
        "VALIDATION_ERROR",
        `Order cannot proceed to fulfillment: ${existing.complianceResult.restrictedReason ?? "compliance hold"}`,
        422
      );
    }
    if (existing.status !== "PAID") {
      throw new AppError("VALIDATION_ERROR", `Order must be PAID before it can be shipped (current: ${existing.status})`, 422);
    }

    const order = await this.orderRepository.markShipped(id, input.trackingNumber, input.carrier);
    if (!order) throw new AppError("NOT_FOUND", `Order with id '${id}' not found`, 404);
    return this.resolveImageUrl(order);
  }

  /** Admin-only manual logistics move: advances (or flags an exception on) a
   *  shipment's tracking pipeline. Stands in for real DHL/FedEx tracking
   *  webhooks until that integration is built. */
  async advanceShipment(id: string, input: AdvanceShipmentInputModel, adminUserId: string): Promise<OrderModel> {
    const existing = await this.orderRepository.findById(id);
    if (!existing) throw new AppError("NOT_FOUND", `Order with id '${id}' not found`, 404);
    if (!existing.shipment) {
      throw new AppError("VALIDATION_ERROR", "This order has no shipment yet — it must be shipped first", 422);
    }

    if (input.status !== "EXCEPTION") {
      const currentIndex = PIPELINE_ORDER.indexOf(existing.shipment.status);
      const targetIndex = PIPELINE_ORDER.indexOf(input.status);
      if (targetIndex === -1) {
        throw new AppError("VALIDATION_ERROR", `Cannot move back into a non-pipeline status: ${input.status}`, 422);
      }
      if (targetIndex <= currentIndex) {
        throw new AppError(
          "VALIDATION_ERROR",
          `Shipment is already at or past "${input.status}" (current: ${existing.shipment.status}) — the pipeline only moves forward`,
          422
        );
      }
    }

    const order = await this.orderRepository.advanceShipment(id, input, adminUserId);
    if (!order) throw new AppError("NOT_FOUND", `Order with id '${id}' not found`, 404);
    return this.resolveImageUrl(order);
  }

  /** Admin-only: the only way a COMPLIANCE_HOLD order ever leaves that
   *  status — neither the buyer (can't pay) nor the seller (can't ship) has
   *  any way to act on one otherwise. Approving releases it back to PENDING
   *  (and clears the block on the stored compliance result so ship() won't
   *  still refuse it later); rejecting cancels it outright. */
  async reviewCompliance(id: string, input: ReviewComplianceInputModel, adminUserId: string): Promise<OrderModel> {
    const existing = await this.orderRepository.findById(id);
    if (!existing) throw new AppError("NOT_FOUND", `Order with id '${id}' not found`, 404);
    if (existing.status !== "COMPLIANCE_HOLD") {
      throw new AppError(
        "VALIDATION_ERROR",
        `Only an order on COMPLIANCE_HOLD can be reviewed (current: ${existing.status})`,
        422
      );
    }

    const order = await this.orderRepository.reviewCompliance(id, input, adminUserId);
    if (!order) throw new AppError("NOT_FOUND", `Order with id '${id}' not found`, 404);
    return this.resolveImageUrl(order);
  }

  async markDelivered(id: string, buyerId: string): Promise<OrderModel> {
    const existing = await this.orderRepository.findById(id);
    if (!existing) throw new AppError("NOT_FOUND", `Order with id '${id}' not found`, 404);

    if (existing.buyerId !== buyerId) {
      throw new AppError("FORBIDDEN", "Only the buyer can confirm delivery of their own order", 403);
    }
    if (existing.status !== "SHIPPED") {
      throw new AppError(
        "VALIDATION_ERROR",
        `Order must be SHIPPED before it can be marked delivered (current: ${existing.status})`,
        422
      );
    }

    const order = await this.orderRepository.markDelivered(id);
    if (!order) throw new AppError("NOT_FOUND", `Order with id '${id}' not found`, 404);
    return this.resolveImageUrl(order);
  }
}
