import { Response } from "express";
import { ResponseUtil } from "../../../core/utils/response.util";
import { AuthRequest } from "../../../middleware/auth.middleware";
import { ComplianceService } from "../service/compliance.service";
import { ComplianceCheckInputModel } from "../model/compliance.model";

export class ComplianceController {
  constructor(private readonly complianceService: ComplianceService) {}

  check = async (req: AuthRequest, res: Response): Promise<Response> => {
    const input = req.body as ComplianceCheckInputModel;
    const result = await this.complianceService.check(input);
    return ResponseUtil.success(res, result);
  };

  searchHsCodes = async (req: AuthRequest, res: Response): Promise<Response> => {
    const q = req.query.q as string;
    const results = await this.complianceService.searchHsCodes(q);
    return ResponseUtil.success(res, results);
  };

  listRestricted = async (_req: AuthRequest, res: Response): Promise<Response> => {
    const countries = await this.complianceService.listRestrictedCountries();
    return ResponseUtil.success(res, countries);
  };
}
