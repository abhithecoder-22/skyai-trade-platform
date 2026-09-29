export interface AdminDailyTrendPointModel {
  date: string;
  orders: number;
  revenue: number;
}

export interface AdminCountBreakdownModel {
  key: string;
  count: number;
}

export interface AdminStatsModel {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  /** Oldest-first, one entry per day, for the trailing STATS_TREND_DAYS window. */
  dailyTrend: AdminDailyTrendPointModel[];
  ordersByStatus: AdminCountBreakdownModel[];
  usersByRole: AdminCountBreakdownModel[];
  productsByStatus: AdminCountBreakdownModel[];
}

export interface AdminUserModel {
  id: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
}

export interface AdminProductModel {
  id: string;
  sellerId: string;
  title: string;
  price: number;
  currency: string;
  originCountry: string;
  status: string;
}

export interface UpdateUserStatusInputModel {
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
}

export interface UpdateProductStatusInputModel {
  status: "ACTIVE" | "INACTIVE" | "REJECTED";
}

export interface AdminListQueryModel {
  page?: number;
  limit?: number;
  role?: "BUYER" | "SELLER" | "ADMIN";
}

export interface AdminHsCodeModel {
  id: string;
  code: string;
  description: string;
  chapter: string;
  requiresLicense: boolean;
}

export interface CreateHsCodeInputModel {
  code: string;
  description: string;
  chapter: string;
  requiresLicense?: boolean;
}

export type UpdateHsCodeInputModel = Partial<CreateHsCodeInputModel>;

export interface AdminRestrictedCountryModel {
  id: string;
  countryCode: string;
  hsCodePattern?: string;
  reason: string;
  isActive: boolean;
}

export interface CreateRestrictedCountryInputModel {
  countryCode: string;
  hsCodePattern?: string;
  reason: string;
  isActive?: boolean;
}

export type UpdateRestrictedCountryInputModel = Partial<CreateRestrictedCountryInputModel>;
