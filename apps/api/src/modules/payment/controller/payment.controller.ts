import { Response } from "express";
import { ResponseUtil } from "../../../core/utils/response.util";
import { AuthRequest } from "../../../middleware/auth.middleware";
import { PaymentService } from "../service/payment.service";
import {
  CreateCheckoutBatchInputModel,
  CreateCheckoutInputModel,
  VerifyPaymentInputModel,
} from "../model/payment.model";

export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  createCheckout = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as CreateCheckoutInputModel;
    const session = await this.paymentService.createCheckout(input);
    return ResponseUtil.success(res, session);
  };

  createCheckoutBatch = async (req: AuthRequest, res: Response): Promise<Response> => {
    const buyerId = req.user?.id ?? "";
    const input = req.body as CreateCheckoutBatchInputModel;
    const session = await this.paymentService.createCheckoutBatch(buyerId, input);
    return ResponseUtil.success(res, session);
  };

  handleWebhook = async (req: AuthRequest, res: Response): Promise<Response> => {
    const signature = req.headers["x-razorpay-signature"] as string;
    const result = await this.paymentService.handleWebhook(req.body as Buffer, signature);
    return ResponseUtil.success(res, result);
  };

  verifyPayment = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as VerifyPaymentInputModel;
    const result = await this.paymentService.verifyPayment(input);
    return ResponseUtil.success(res, result);
  };
}
