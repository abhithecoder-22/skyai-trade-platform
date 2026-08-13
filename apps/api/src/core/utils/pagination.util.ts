import { PaginationMeta, PaginationQuery } from "../types/common.model";

export class PaginationUtil {
  static parse(query: PaginationQuery): { page: number; limit: number; skip: number } {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;
    return { page, limit, skip };
  }

  static meta(page: number, limit: number, total: number): PaginationMeta {
    return { page, limit, total };
  }
}
