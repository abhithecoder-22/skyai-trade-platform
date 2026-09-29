"use client";

import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import type { AdminStats } from "@/models";

// Single-series magnitude hue (categorical slot 1 — validated, see
// dataviz skill's reference palette).
const TREND_COLOR = "#2a78d6";

const tooltipStyle = {
  contentStyle: {
    borderRadius: 8,
    border: "1px solid #e2e8f0",
    fontSize: 12,
    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
  },
  labelStyle: { color: "#334155", fontWeight: 600 },
};

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="mb-4 text-sm font-semibold text-slate-700">{title}</p>
      {children}
    </div>
  );
}

/** Platform-wide revenue/orders trend for the admin dashboard, computed
 *  server-side (AdminService.getStats) so it covers every order, not just a
 *  page of them — unlike the seller charts, which aggregate client-side from
 *  an already-fetched page of the seller's own orders. */
export function AdminOverviewCharts({ stats }: { stats: AdminStats }) {
  if (stats.totalOrders === 0) {
    return (
      <div className="mb-8 rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        No orders yet — platform activity charts will appear here once the first order is placed.
      </div>
    );
  }

  const trend = stats.dailyTrend.map((d) => ({
    ...d,
    label: new Date(d.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
  }));

  return (
    <div className="mb-8 grid gap-4 lg:grid-cols-2">
      <ChartCard title={`Revenue, last ${trend.length} days`}>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={trend} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="adminRevenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={TREND_COLOR} stopOpacity={0.25} />
                <stop offset="100%" stopColor={TREND_COLOR} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#eef2f7" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} interval={2} />
            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={36} />
            <Tooltip {...tooltipStyle} formatter={(value) => [`$${Number(value).toFixed(2)}`, "Revenue"]} />
            <Area type="monotone" dataKey="revenue" stroke={TREND_COLOR} strokeWidth={2} fill="url(#adminRevenueFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title={`Orders placed, last ${trend.length} days`}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={trend} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#eef2f7" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} interval={2} />
            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={28} allowDecimals={false} />
            <Tooltip {...tooltipStyle} formatter={(value) => [value, "Orders"]} />
            <Bar dataKey="orders" fill={TREND_COLOR} radius={[4, 4, 0, 0]} maxBarSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
