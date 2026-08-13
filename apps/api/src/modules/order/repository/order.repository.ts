import { PaginationUtil } from "../../../core/utils";
import { CreateOrderInputModel, OrderListQueryModel, OrderModel } from "../model/order.model";

export class OrderRepository {
  async findMany(query: OrderListQueryModel): Promise<{ items: OrderModel[]; total: number }> {
    const { page, limit } = PaginationUtil.parse(query);
    void page;
    void limit;
    void query;
    return { items: [], total: 0 };
  }

  async findById(id: string): Promise<OrderModel | null> {
    void id;
    return null;
  }

  async create(buyerId: string, data: CreateOrderInputModel): Promise<OrderModel> {
    return {
      id: crypto.randomUUID(),
      buyerId,
      sellerId: "placeholder-seller",
      productId: data.productId,
      quantity: data.quantity,
      unitPrice: 0,
      shippingCost: 15,
      totalAmount: 15,
      currency: "USD",
      status: "PENDING",
      shippingAddress: data.shippingAddress,
      complianceResult: { allowed: true, warnings: [], requiresLicense: false, restrictedReason: null },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  async markShipped(id: string, trackingNumber: string, carrier: string): Promise<OrderModel | null> {
    const order = await this.findById(id);
    if (!order) return null;
    void trackingNumber;
    void carrier;
    return { ...order, status: "SHIPPED", updatedAt: new Date().toISOString() };
  }
}
