import { AppError } from "../../../middleware/error-handler";
import { PaginationUtil } from "../../../core/utils";
import { OrderRepository } from "../repository/order.repository";
import { ProductRepository } from "../../product/repository/product.repository";
import { ComplianceService } from "../../compliance/service/compliance.service";
import {
  CreateOrderInputModel,
  OrderListQueryModel,
  OrderModel,
  ShipOrderInputModel,
} from "../model/order.model";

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
    private readonly complianceService: ComplianceService
  ) {}

  async list(query: OrderListQueryModel, scope: OrderScope) {
    const { page, limit } = PaginationUtil.parse(query);
    const repoScope =
      scope.role === "SELLER" ? { sellerId: scope.userId } : scope.role === "ADMIN" ? {} : { buyerId: scope.userId };
    const { items, total } = await this.orderRepository.findMany(query, repoScope);
    return { items, meta: PaginationUtil.meta(page, limit, total) };
  }

  async getById(id: string): Promise<OrderModel> {
    const order = await this.orderRepository.findById(id);
    if (!order) throw new AppError("NOT_FOUND", `Order with id '${id}' not found`, 404);
    return order;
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

    return this.orderRepository.create({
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
    return order;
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
    return order;
  }
}
