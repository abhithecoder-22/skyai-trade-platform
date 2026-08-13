import { Response } from "express";
import { ResponseUtil } from "../../../core/utils/response.util";
import { AuthRequest } from "../../../middleware/auth.middleware";
import { AiService } from "../service/ai.service";
import { GenerateDescriptionInputModel, SuggestHsCodeInputModel } from "../model/ai.model";

export class AiController {
  constructor(private readonly aiService: AiService) {}

  generateDescription = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as GenerateDescriptionInputModel;
    const result = await this.aiService.generateDescription(input);
    return ResponseUtil.success(res, result);
  };

  suggestHsCode = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as SuggestHsCodeInputModel;
    const result = await this.aiService.suggestHsCode(input);
    return ResponseUtil.success(res, result);
  };
}
