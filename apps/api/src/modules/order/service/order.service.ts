import { AppError } from "../../../middleware/error-handler";
import { PaginationUtil } from "../../../core/utils";
import { OrderRepository } from "../repository/order.repository";
import {
  CreateOrderInputModel,
  OrderListQueryModel,
  OrderModel,
  ShipOrderInputModel,
} from "../model/order.model";

export class OrderService {
  constructor(private readonly orderRepository: OrderRepository) {}

  async list(query: OrderListQueryModel) {
    const { page, limit } = PaginationUtil.parse(query);
    const { items, total } = await this.orderRepository.findMany(query);
    return { items, meta: PaginationUtil.meta(page, limit, total) };
  }

  async getById(id: string): Promise<OrderModel> {
    const order = await this.orderRepository.findById(id);
    if (!order) throw new AppError("NOT_FOUND", `Order with id '${id}' not found`, 404);
    return order;
  }

  async create(buyerId: string, input: CreateOrderInputModel): Promise<OrderModel> {
    return this.orderRepository.create(buyerId, input);
  }

  async ship(id: string, input: ShipOrderInputModel): Promise<OrderModel> {
    const order = await this.orderRepository.markShipped(id, input.trackingNumber, input.carrier);
    if (!order) throw new AppError("NOT_FOUND", `Order with id '${id}' not found`, 404);
    return order;
  }
}
