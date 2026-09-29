import { prisma } from "@skyai/database";
import { PaginationUtil } from "../../../core/utils";
import {
  AdminHsCodeModel,
  AdminListQueryModel,
  AdminProductModel,
  AdminRestrictedCountryModel,
  AdminStatsModel,
  AdminUserModel,
  CreateHsCodeInputModel,
  CreateRestrictedCountryInputModel,
  UpdateHsCodeInputModel,
  UpdateRestrictedCountryInputModel,
} from "../model/admin.model";

const REVENUE_STATUSES = ["PAID", "SHIPPED", "DELIVERED"] as const;
const STATS_TREND_DAYS = 14;

/** Buckets orders (already filtered to the trend window) into one entry per
 *  day, oldest first, so the frontend can chart it directly with no gaps. */
function buildDailyTrend(
  orders: { createdAt: Date; totalAmount: unknown; status: string }[],
  trendStart: Date
): AdminStatsModel["dailyTrend"] {
  const days: AdminStatsModel["dailyTrend"] = [];
  const byDate = new Map<string, AdminStatsModel["dailyTrend"][number]>();
  for (let i = 0; i < STATS_TREND_DAYS; i++) {
    const d = new Date(trendStart);
    d.setDate(d.getDate() + i);
    const point = { date: d.toISOString().slice(0, 10), orders: 0, revenue: 0 };
    days.push(point);
    byDate.set(point.date, point);
  }

  for (const order of orders) {
    const bucket = byDate.get(order.createdAt.toISOString().slice(0, 10));
    if (!bucket) continue;
    bucket.orders += 1;
    if ((REVENUE_STATUSES as readonly string[]).includes(order.status)) {
      bucket.revenue += Number(order.totalAmount);
    }
  }
  return days;
}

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
    const trendStart = new Date();
    trendStart.setHours(0, 0, 0, 0);
    trendStart.setDate(trendStart.getDate() - (STATS_TREND_DAYS - 1));

    const [
      totalUsers,
      totalProducts,
      totalOrders,
      revenue,
      ordersByStatus,
      usersByRole,
      productsByStatus,
      recentOrders,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: { in: [...REVENUE_STATUSES] } },
      }),
      prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.user.groupBy({ by: ["role"], _count: { _all: true } }),
      prisma.product.groupBy({ by: ["status"], _count: { _all: true } }),
      // Trend window is small enough to aggregate in JS rather than needing
      // a raw date_trunc query — same approach as the seller order charts.
      prisma.order.findMany({
        where: { createdAt: { gte: trendStart } },
        select: { createdAt: true, totalAmount: true, status: true },
      }),
    ]);

    return {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: Number(revenue._sum.totalAmount ?? 0),
      dailyTrend: buildDailyTrend(recentOrders, trendStart),
      ordersByStatus: ordersByStatus.map((g) => ({ key: g.status, count: g._count._all })),
      usersByRole: usersByRole.map((g) => ({ key: g.role, count: g._count._all })),
      productsByStatus: productsByStatus.map((g) => ({ key: g.status, count: g._count._all })),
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

  // ─── HS codes ──────────────────────────────────────────
  async findHsCodes(query: AdminListQueryModel): Promise<{ items: AdminHsCodeModel[]; total: number }> {
    const { limit, skip } = PaginationUtil.parse(query);
    const [rows, total] = await Promise.all([
      prisma.hsCode.findMany({ skip, take: limit, orderBy: { code: "asc" } }),
      prisma.hsCode.count(),
    ]);
    return { items: rows, total };
  }

  async createHsCode(data: CreateHsCodeInputModel): Promise<AdminHsCodeModel> {
    return prisma.hsCode.create({
      data: { code: data.code, description: data.description, chapter: data.chapter, requiresLicense: data.requiresLicense ?? false },
    });
  }

  async updateHsCode(id: string, data: UpdateHsCodeInputModel): Promise<AdminHsCodeModel | null> {
    try {
      return await prisma.hsCode.update({ where: { id }, data });
    } catch {
      return null;
    }
  }

  async deleteHsCode(id: string): Promise<boolean> {
    try {
      await prisma.hsCode.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  // ─── Restricted countries ───────────────────────────────
  async findRestrictedCountries(
    query: AdminListQueryModel
  ): Promise<{ items: AdminRestrictedCountryModel[]; total: number }> {
    const { limit, skip } = PaginationUtil.parse(query);
    const [rows, total] = await Promise.all([
      prisma.restrictedCountry.findMany({ skip, take: limit, orderBy: { countryCode: "asc" } }),
      prisma.restrictedCountry.count(),
    ]);
    return {
      items: rows.map((r) => ({
        id: r.id,
        countryCode: r.countryCode,
        hsCodePattern: r.hsCodePattern ?? undefined,
        reason: r.reason,
        isActive: r.isActive,
      })),
      total,
    };
  }

  async createRestrictedCountry(data: CreateRestrictedCountryInputModel): Promise<AdminRestrictedCountryModel> {
    const row = await prisma.restrictedCountry.create({
      data: {
        countryCode: data.countryCode,
        hsCodePattern: data.hsCodePattern,
        reason: data.reason,
        isActive: data.isActive ?? true,
      },
    });
    return { id: row.id, countryCode: row.countryCode, hsCodePattern: row.hsCodePattern ?? undefined, reason: row.reason, isActive: row.isActive };
  }

  async updateRestrictedCountry(
    id: string,
    data: UpdateRestrictedCountryInputModel
  ): Promise<AdminRestrictedCountryModel | null> {
    try {
      const row = await prisma.restrictedCountry.update({ where: { id }, data });
      return { id: row.id, countryCode: row.countryCode, hsCodePattern: row.hsCodePattern ?? undefined, reason: row.reason, isActive: row.isActive };
    } catch {
      return null;
    }
  }

  async deleteRestrictedCountry(id: string): Promise<boolean> {
    try {
      await prisma.restrictedCountry.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }
}
