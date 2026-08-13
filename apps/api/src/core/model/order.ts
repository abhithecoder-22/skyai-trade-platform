import { OrderRepository } from "../../modules/order/repository/order.repository";
import { OrderService } from "../../modules/order/service/order.service";
import { OrderController } from "../../modules/order/controller/order.controller";

const orderRepository = new OrderRepository();
const orderService = new OrderService(orderRepository);
export const orderController = new OrderController(orderService);
