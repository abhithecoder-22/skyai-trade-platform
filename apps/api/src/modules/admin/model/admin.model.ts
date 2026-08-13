export interface AdminStatsModel {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

export interface AdminUserModel {
  id: string;
  email: string;
  fullName: string;
  role: string;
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
}
