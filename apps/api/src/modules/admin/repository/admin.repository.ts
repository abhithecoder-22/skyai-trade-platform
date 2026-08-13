import { PaginationUtil } from "../../../core/utils";
import { AdminListQueryModel, AdminStatsModel, AdminUserModel } from "../model/admin.model";

export class AdminRepository {
  async findUsers(query: AdminListQueryModel): Promise<{ items: AdminUserModel[]; total: number }> {
    const { page, limit } = PaginationUtil.parse(query);
    void page;
    void limit;
    return { items: [], total: 0 };
  }

  async getStats(): Promise<AdminStatsModel> {
    return { totalUsers: 0, totalProducts: 0, totalOrders: 0, totalRevenue: 0 };
  }

  async updateUserStatus(id: string, status: string): Promise<AdminUserModel | null> {
    void id;
    void status;
    return null;
  }

  async updateProductStatus(id: string, status: string): Promise<boolean> {
    void id;
    void status;
    return true;
  }
}
