"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useGetAdminStatsQuery } from "@/services";
import { DashboardShell, LoadingRows, StatCard } from "@/components/dashboard/shared";
import { AdminOverviewCharts } from "./AdminOverviewCharts";

const SECTIONS = [
  { href: "/dashboard/admin/orders", label: "Orders" },
  { href: "/dashboard/admin/users", label: "Users" },
  { href: "/dashboard/admin/products", label: "Products" },
  { href: "/dashboard/admin/hs-codes", label: "HS Codes" },
  { href: "/dashboard/admin/countries", label: "Restricted Countries" },
] as const;

export function AdminDashboardContent() {
  const { user, isLoading: authLoading } = useAuth("ADMIN");
  const { data: statsData, isLoading: statsLoading } = useGetAdminStatsQuery(undefined, { skip: !user });

  if (authLoading || !user) return null;

  const stats = statsData?.data;

  return (
    <DashboardShell role="ADMIN" userName={user.fullName} title="Platform Overview">
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statsLoading || !stats ? (
          <>
            <LoadingRows rows={1} />
            <LoadingRows rows={1} />
            <LoadingRows rows={1} />
            <LoadingRows rows={1} />
          </>
        ) : (
          <>
            <StatCard label="Users" value={stats.totalUsers} />
            <StatCard label="Products" value={stats.totalProducts} />
            <StatCard label="Orders" value={stats.totalOrders} />
            <StatCard label="Revenue" value={`$${stats.totalRevenue.toFixed(2)}`} />
          </>
        )}
      </div>

      {statsLoading || !stats ? (
        <div className="mb-8 grid gap-4 lg:grid-cols-2">
          <LoadingRows rows={4} />
          <LoadingRows rows={4} />
        </div>
      ) : (
        <AdminOverviewCharts stats={stats} />
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">Manage:</span>
        {SECTIONS.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-brand-200 hover:text-brand-700"
          >
            {section.label}
          </Link>
        ))}
      </div>
    </DashboardShell>
  );
}
