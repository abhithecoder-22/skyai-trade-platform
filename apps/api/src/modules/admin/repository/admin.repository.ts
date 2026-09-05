import { prisma } from "@skyai/database";
import { PaginationUtil } from "../../../core/utils";
import { AdminListQueryModel, AdminProductModel, AdminStatsModel, AdminUserModel } from "../model/admin.model";

const REVENUE_STATUSES = ["PAID", "SHIPPED", "DELIVERED"] as const;

export class AdminRepository {
  async findUsers(query: AdminListQueryModel): Promise<{ items: AdminUserModel[]; total: number }> {
    const { limit, skip } = PaginationUtil.parse(query);
    const where = query.role ? { role: query.role } : {};
    const [rows, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" } }),
      prisma.user.count({ where }),
    ]);
    return {
      items: rows.map((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        role: u.role,
        status: u.status,
      })),
      total,
    };
  }

  async findProducts(query: AdminListQueryModel): Promise<{ items: AdminProductModel[]; total: number }> {
    const { limit, skip } = PaginationUtil.parse(query);
    const [rows, total] = await Promise.all([
      prisma.product.findMany({ skip, take: limit, orderBy: { createdAt: "desc" } }),
      prisma.product.count(),
    ]);
    return {
      items: rows.map((p) => ({
        id: p.id,
        sellerId: p.sellerId,
        title: p.title,
        price: Number(p.price),
        currency: p.currency,
        originCountry: p.originCountry,
        status: p.status,
      })),
      total,
    };
  }

  async getStats(): Promise<AdminStatsModel> {
    const [totalUsers, totalProducts, totalOrders, revenue] = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: { in: [...REVENUE_STATUSES] } },
      }),
    ]);

    return {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: Number(revenue._sum.totalAmount ?? 0),
    };
  }

  async updateUserStatus(id: string, status: string): Promise<AdminUserModel | null> {
    try {
      const user = await prisma.user.update({
        where: { id },
        data: { status: status as "ACTIVE" | "INACTIVE" | "SUSPENDED" },
      });
      return { id: user.id, email: user.email, fullName: user.fullName, role: user.role, status: user.status };
    } catch {
      return null;
    }
  }

  async updateProductStatus(id: string, status: string): Promise<boolean> {
    try {
      await prisma.product.update({
        where: { id },
        data: { status: status as "ACTIVE" | "INACTIVE" | "REJECTED" },
      });
      return true;
    } catch {
      return false;
    }
  }
}
