import { Response } from "express";
import { ResponseUtil } from "../../../core/utils/response.util";
import { AuthRequest } from "../../../middleware/auth.middleware";
import { LogisticsService } from "../service/logistics.service";
import { ShippingQuoteInputModel } from "../model/logistics.model";

export class LogisticsController {
  constructor(private readonly logisticsService: LogisticsService) {}

  getQuote = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as ShippingQuoteInputModel;
    const result = await this.logisticsService.getQuote(input);
    return ResponseUtil.success(res, result);
  };
}
