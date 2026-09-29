"use client";

import { useAuth } from "@/hooks/useAuth";
import { DashboardShell } from "@/components/dashboard/shared";
import { RestrictedCountriesManager } from "./RestrictedCountriesManager";

export function AdminCountriesContent() {
  const { user, isLoading: authLoading } = useAuth("ADMIN");
  if (authLoading || !user) return null;

  return (
    <DashboardShell role="ADMIN" userName={user.fullName} title="Restricted Countries">
      <p className="mb-6 text-sm text-slate-500">
        Orders shipping to a restricted destination (optionally scoped to an HS code prefix) are held for compliance review.
      </p>
      <RestrictedCountriesManager />
    </DashboardShell>
  );
}
