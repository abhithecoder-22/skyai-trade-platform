import type { ApiPaginatedResponse, ApiSuccessResponse } from "../shared/api.model";

export interface AdminStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
}

export interface AdminProduct {
  id: string;
  sellerId: string;
  title: string;
  price: number;
  currency: string;
  originCountry: string;
  status: string;
}

export type AdminStatsResponse = ApiSuccessResponse<AdminStats>;
export type AdminUserListResponse = ApiPaginatedResponse<AdminUser>;
export type AdminProductListResponse = ApiPaginatedResponse<AdminProduct>;
