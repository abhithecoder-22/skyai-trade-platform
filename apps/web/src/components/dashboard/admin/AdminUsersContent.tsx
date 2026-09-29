"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useGetAdminUsersQuery, useUpdateUserStatusMutation } from "@/services";
import { DashboardShell, StatusBadge, EmptyState, LoadingRows, Pagination } from "@/components/dashboard/shared";

const PAGE_SIZE = 10;
const USER_ROLES = ["BUYER", "SELLER", "ADMIN"] as const;

export function AdminUsersContent() {
  const { user, isLoading: authLoading } = useAuth("ADMIN");
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState<"" | (typeof USER_ROLES)[number]>("");
  const { data, isLoading } = useGetAdminUsersQuery({ page, limit: PAGE_SIZE, role: roleFilter || undefined }, { skip: !user });
  const [updateUserStatus] = useUpdateUserStatusMutation();

  if (authLoading || !user) return null;

  const users = data?.data ?? [];

  return (
    <DashboardShell role="ADMIN" userName={user.fullName} title="Users">
      <div className="mb-6 flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">Every registered account — suspend or reactivate access here.</p>
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as typeof roleFilter);
            setPage(1);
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

      {isLoading ? (
        <LoadingRows />
      ) : users.length === 0 ? (
        <EmptyState message="No users yet." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-indigo-50/70">
                <tr>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Sr. No</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Name</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Email</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Role</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Status</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u, i) => (
                  <tr key={u.id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3.5 text-slate-400">{(page - 1) * PAGE_SIZE + i + 1}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">{u.fullName}</td>
                    <td className="px-4 py-3.5 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3.5 text-slate-600">{u.role}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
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
          </div>
          <Pagination page={page} limit={PAGE_SIZE} total={data?.meta.total ?? 0} onPageChange={setPage} />
        </div>
      )}
    </DashboardShell>
  );
}
