import { Response } from "express";
import { ResponseUtil } from "../../../core/utils/response.util";
import { AuthRequest } from "../../../middleware/auth.middleware";
import { DocumentService } from "../service/document.service";

export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  listByOrder = async (req: AuthRequest, res: Response): Promise<Response> => {
    const documents = await this.documentService.listByOrder(req.params.id);
    return ResponseUtil.success(res, documents);
  };

  getDownloadUrl = async (req: AuthRequest, res: Response): Promise<Response> => {
    const result = await this.documentService.getDownloadUrl(req.params.documentId);
    return ResponseUtil.success(res, result);
  };
}
