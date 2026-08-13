export interface ApiSuccessResponse<T> {
  data: T;
}

export interface ApiPaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}

export type UserRole = "BUYER" | "SELLER" | "ADMIN";

export interface PaginationQuery {
  page?: number;
  limit?: number;
}
