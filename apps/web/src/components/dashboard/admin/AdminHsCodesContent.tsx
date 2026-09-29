"use client";

import { useAuth } from "@/hooks/useAuth";
import { DashboardShell } from "@/components/dashboard/shared";
import { HsCodesManager } from "./HsCodesManager";

export function AdminHsCodesContent() {
  const { user, isLoading: authLoading } = useAuth("ADMIN");
  if (authLoading || !user) return null;

  return (
    <DashboardShell role="ADMIN" userName={user.fullName} title="HS Codes">
      <p className="mb-6 text-sm text-slate-500">
        Harmonized System codes drive compliance checks — flag which ones require an export license.
      </p>
      <HsCodesManager />
    </DashboardShell>
  );
}
