import type { ApiPaginatedResponse, ApiSuccessResponse } from "../shared/api.model";

export interface AdminDailyTrendPoint {
  date: string;
  orders: number;
  revenue: number;
}

export interface AdminCountBreakdown {
  key: string;
  count: number;
}

export interface AdminStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  dailyTrend: AdminDailyTrendPoint[];
  ordersByStatus: AdminCountBreakdown[];
  usersByRole: AdminCountBreakdown[];
  productsByStatus: AdminCountBreakdown[];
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

export interface AdminHsCode {
  id: string;
  code: string;
  description: string;
  chapter: string;
  requiresLicense: boolean;
}

export interface CreateHsCodeRequest {
  code: string;
  description: string;
  chapter: string;
  requiresLicense?: boolean;
}

export type UpdateHsCodeRequest = Partial<CreateHsCodeRequest>;

export interface AdminRestrictedCountry {
  id: string;
  countryCode: string;
  hsCodePattern?: string;
  reason: string;
  isActive: boolean;
}

export interface CreateRestrictedCountryRequest {
  countryCode: string;
  hsCodePattern?: string;
  reason: string;
  isActive?: boolean;
}

export type UpdateRestrictedCountryRequest = Partial<CreateRestrictedCountryRequest>;

export type AdminStatsResponse = ApiSuccessResponse<AdminStats>;
export type AdminUserListResponse = ApiPaginatedResponse<AdminUser>;
export type AdminProductListResponse = ApiPaginatedResponse<AdminProduct>;
export type AdminHsCodeListResponse = ApiPaginatedResponse<AdminHsCode>;
export type AdminRestrictedCountryListResponse = ApiPaginatedResponse<AdminRestrictedCountry>;
