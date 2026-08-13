export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface ApiSuccessResponse<T> {
  data: T;
}

export interface ApiPaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
}
