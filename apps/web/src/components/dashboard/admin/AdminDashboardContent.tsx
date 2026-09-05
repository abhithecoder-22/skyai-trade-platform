"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  useGetAdminStatsQuery,
  useGetAdminUsersQuery,
  useGetAdminProductsQuery,
  useGetOrdersQuery,
  useUpdateUserStatusMutation,
  useUpdateProductStatusMutation,
} from "@/services";
import { DashboardShell, StatusBadge, EmptyState, LoadingRows, StatCard, Pagination } from "@/components/dashboard/shared";
import { HsCodesManager } from "./HsCodesManager";
import { RestrictedCountriesManager } from "./RestrictedCountriesManager";

const PAGE_SIZE = 10;

const ORDER_STATUSES = ["PENDING", "COMPLIANCE_HOLD", "PAID", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"] as const;
const USER_ROLES = ["BUYER", "SELLER", "ADMIN"] as const;

export function AdminDashboardContent() {
  const { user, isLoading: authLoading } = useAuth("ADMIN");
  const [usersPage, setUsersPage] = useState(1);
  const [productsPage, setProductsPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState<"" | (typeof USER_ROLES)[number]>("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<"" | (typeof ORDER_STATUSES)[number]>("");

  const { data: statsData, isLoading: statsLoading } = useGetAdminStatsQuery(undefined, { skip: !user });
  const { data: usersData, isLoading: usersLoading } = useGetAdminUsersQuery(
    { page: usersPage, limit: PAGE_SIZE, role: roleFilter || undefined },
    { skip: !user }
  );
  const { data: productsData, isLoading: productsLoading } = useGetAdminProductsQuery(
    { page: productsPage, limit: PAGE_SIZE },
    { skip: !user }
  );
  const { data: ordersData, isLoading: ordersLoading } = useGetOrdersQuery(
    { page: ordersPage, limit: PAGE_SIZE, status: orderStatusFilter || undefined },
    { skip: !user }
  );
  const [updateUserStatus] = useUpdateUserStatusMutation();
  const [updateProductStatus] = useUpdateProductStatusMutation();

  if (authLoading || !user) return null;

  const stats = statsData?.data;
  const users = usersData?.data ?? [];
  const products = productsData?.data ?? [];
  const orders = ordersData?.data ?? [];

  return (
    <DashboardShell role="ADMIN" userName={user.fullName} title="Platform Overview">
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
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

      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Orders</h2>
          <select
            value={orderStatusFilter}
            onChange={(e) => {
              setOrderStatusFilter(e.target.value as typeof orderStatusFilter);
              setOrdersPage(1);
            }}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-500"
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        {ordersLoading ? (
          <LoadingRows />
        ) : orders.length === 0 ? (
          <EmptyState message="No orders yet." />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Placed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{o.id.slice(0, 8)}</td>
                    <td className="px-4 py-3 text-slate-600">{o.isInternational ? "International" : "Domestic"}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {o.totalAmount} {o.currency}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-4 py-3 text-slate-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination page={ordersPage} limit={PAGE_SIZE} total={ordersData?.meta.total ?? 0} onPageChange={setOrdersPage} />
          </div>
        )}
      </section>

      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Users</h2>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as typeof roleFilter);
              setUsersPage(1);
            }}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-500"
          >
            <option value="">All roles</option>
            {USER_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        {usersLoading ? (
          <LoadingRows />
        ) : users.length === 0 ? (
          <EmptyState message="No users yet." />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{u.fullName}</td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3 text-slate-600">{u.role}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.status === "ACTIVE" ? (
                        <button
                          onClick={() => updateUserStatus({ id: u.id, status: "SUSPENDED" })}
                          className="text-xs font-medium text-red-600 hover:text-red-700"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          onClick={() => updateUserStatus({ id: u.id, status: "ACTIVE" })}
                          className="text-xs font-medium text-emerald-600 hover:text-emerald-700"
                        >
                          Reactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination page={usersPage} limit={PAGE_SIZE} total={usersData?.meta.total ?? 0} onPageChange={setUsersPage} />
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-base font-semibold text-slate-900">Products</h2>
        {productsLoading ? (
          <LoadingRows />
        ) : products.length === 0 ? (
          <EmptyState message="No products listed yet." />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Origin</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{p.title}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {p.price} {p.currency}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{p.originCountry}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {p.status === "ACTIVE" ? (
                        <button
                          onClick={() => updateProductStatus({ id: p.id, status: "REJECTED" })}
                          className="text-xs font-medium text-red-600 hover:text-red-700"
                        >
                          Reject
                        </button>
                      ) : (
                        <button
                          onClick={() => updateProductStatus({ id: p.id, status: "ACTIVE" })}
                          className="text-xs font-medium text-emerald-600 hover:text-emerald-700"
                        >
                          Approve
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination page={productsPage} limit={PAGE_SIZE} total={productsData?.meta.total ?? 0} onPageChange={setProductsPage} />
          </div>
        )}
      </section>

      <RestrictedCountriesManager />
      <HsCodesManager />
    </DashboardShell>
  );
}
