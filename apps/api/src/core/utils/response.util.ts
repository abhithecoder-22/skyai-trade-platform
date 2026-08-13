import { Response } from "express";
import { ApiPaginatedResponse, ApiSuccessResponse, PaginationMeta } from "../types/common.model";

export class ResponseUtil {
  static success<T>(res: Response, data: T, statusCode = 200): Response<ApiSuccessResponse<T>> {
    return res.status(statusCode).json({ data });
  }

  static paginated<T>(
    res: Response,
    data: T[],
    meta: PaginationMeta
  ): Response<ApiPaginatedResponse<T>> {
    return res.status(200).json({ data, meta });
  }

  static created<T>(res: Response, data: T): Response<ApiSuccessResponse<T>> {
    return ResponseUtil.success(res, data, 201);
  }

  static noContent(res: Response): Response {
    return res.status(204).send();
  }
}
