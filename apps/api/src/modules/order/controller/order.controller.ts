import { Response } from "express";
import { ResponseUtil } from "../../../core/utils/response.util";
import { AuthRequest } from "../../../middleware/auth.middleware";
import { OrderService } from "../service/order.service";
import {
  AdvanceShipmentInputModel,
  CreateOrderInputModel,
  OrderListQueryModel,
  ReviewComplianceInputModel,
  ShipOrderInputModel,
} from "../model/order.model";

export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  create = async (req: AuthRequest, res: Response): Promise<Response> => {
    const buyerId = req.user?.id ?? "placeholder";
    const input = req.body as CreateOrderInputModel;
    const order = await this.orderService.create(buyerId, input);
    return ResponseUtil.created(res, order);
  };

  list = async (req: AuthRequest, res: Response): Promise<Response> => {
    const query = req.query as unknown as OrderListQueryModel;
    const scope = { userId: req.user?.id ?? "", role: req.user?.role ?? "BUYER" };
    const { items, meta } = await this.orderService.list(query, scope);
    return ResponseUtil.paginated(res, items, meta);
  };

  getById = async (req: AuthRequest, res: Response): Promise<Response> => {
    const order = await this.orderService.getById(req.params.id);
    return ResponseUtil.success(res, order);
  };

  ship = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as ShipOrderInputModel;
    const order = await this.orderService.ship(req.params.id, input);
    return ResponseUtil.success(res, order);
  };

  markDelivered = async (req: AuthRequest, res: Response): Promise<Response> => {
    const buyerId = req.user?.id ?? "";
    const order = await this.orderService.markDelivered(req.params.id, buyerId);
    return ResponseUtil.success(res, order);
  };

  advanceShipment = async (req: AuthRequest, res: Response): Promise<Response> => {
    const adminUserId = req.user?.id ?? "";
    const input = req.body as AdvanceShipmentInputModel;
    const order = await this.orderService.advanceShipment(req.params.id, input, adminUserId);
    return ResponseUtil.success(res, order);
  };

  reviewCompliance = async (req: AuthRequest, res: Response): Promise<Response> => {
    const adminUserId = req.user?.id ?? "";
    const input = req.body as ReviewComplianceInputModel;
    const order = await this.orderService.reviewCompliance(req.params.id, input, adminUserId);
    return ResponseUtil.success(res, order);
  };
}
