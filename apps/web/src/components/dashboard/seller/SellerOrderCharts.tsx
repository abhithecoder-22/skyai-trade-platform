"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from "recharts";
import type { Order, OrderStatus } from "@/models";

// Single-series magnitude hue (categorical slot 1 — validated, see
// dataviz skill's reference palette).
const TREND_COLOR = "#2a78d6";

// Fixed status → color mapping (never cycled), validated together for
// colorblind-safe adjacent contrast — run:
// node scripts/validate_palette.js "#eda100,#e34948,#2a78d6,#4a3aa7,#1baf7a" --mode light
const STATUS_ORDER: { status: OrderStatus | "TERMINATED"; label: string; color: string }[] = [
  { status: "PENDING", label: "Pending", color: "#eda100" },
  { status: "COMPLIANCE_HOLD", label: "Compliance hold", color: "#e34948" },
  { status: "PAID", label: "Paid", color: "#2a78d6" },
  { status: "SHIPPED", label: "Shipped", color: "#4a3aa7" },
  { status: "DELIVERED", label: "Delivered", color: "#1baf7a" },
  { status: "TERMINATED", label: "Cancelled/refunded", color: "#94a3b8" },
];

const REVENUE_COUNTED_STATUSES: OrderStatus[] = ["PAID", "SHIPPED", "DELIVERED"];
const TREND_DAYS = 14;

function buildDailyTrend(orders: Order[]) {
  const days: { date: string; label: string; orders: number; revenue: number }[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = TREND_DAYS - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push({
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      orders: 0,
      revenue: 0,
    });
  }

  const byDate = new Map(days.map((d) => [d.date, d]));
  for (const order of orders) {
    const date = order.createdAt.slice(0, 10);
    const bucket = byDate.get(date);
    if (!bucket) continue; // outside the trend window
    bucket.orders += 1;
    if (REVENUE_COUNTED_STATUSES.includes(order.status)) {
      bucket.revenue += order.totalAmount;
    }
  }
  return days;
}

function buildStatusBreakdown(orders: Order[]) {
  const counts = new Map<string, number>();
  for (const order of orders) {
    const key = order.status === "CANCELLED" || order.status === "REFUNDED" ? "TERMINATED" : order.status;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return STATUS_ORDER.map((s) => ({ ...s, count: counts.get(s.status) ?? 0 }));
}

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

/** Bookings/orders overview for the seller dashboard: order + revenue trend
 *  over the last two weeks, plus a breakdown by current status. Aggregated
 *  entirely client-side from the seller's own orders (already fetched for
 *  the "Orders to fulfil" list) — no separate analytics endpoint needed. */
export function SellerOrderCharts({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return (
      <div className="mb-8 rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        No bookings yet — order and revenue charts will appear here once you receive your first order.
      </div>
    );
  }

  const trend = buildDailyTrend(orders);
  const statusBreakdown = buildStatusBreakdown(orders);
  const currency = orders[0]?.currency ?? "USD";

  return (
    <div className="mb-8 grid gap-4 lg:grid-cols-3">
      <ChartCard title={`Revenue, last ${TREND_DAYS} days`}>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={trend} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={TREND_COLOR} stopOpacity={0.25} />
                <stop offset="100%" stopColor={TREND_COLOR} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#eef2f7" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} interval={2} />
            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={36} />
            <Tooltip
              {...tooltipStyle}
              formatter={(value) => [`${Number(value).toFixed(2)} ${currency}`, "Revenue"]}
            />
            <Area type="monotone" dataKey="revenue" stroke={TREND_COLOR} strokeWidth={2} fill="url(#revenueFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title={`Bookings, last ${TREND_DAYS} days`}>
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

      <ChartCard title="Orders by status">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={statusBreakdown} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 0 }}>
            <CartesianGrid horizontal={false} stroke="#eef2f7" />
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="label"
              tick={{ fontSize: 11, fill: "#52514e" }}
              axisLine={false}
              tickLine={false}
              width={110}
            />
            <Tooltip {...tooltipStyle} formatter={(value) => [value, "Orders"]} />
            <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={16}>
              {statusBreakdown.map((s) => (
                <Cell key={s.status} fill={s.color} />
              ))}
              <LabelList dataKey="count" position="right" style={{ fill: "#52514e", fontSize: 11, fontWeight: 600 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
