"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGetMeQuery } from "@/services";
import { TokenUtil } from "@/utils";
import type { UserRole } from "@/models";

export function dashboardPathForRole(role: UserRole): string {
  if (role === "SELLER") return "/dashboard/seller";
  if (role === "ADMIN") return "/dashboard/admin";
  return "/dashboard/buyer";
}

/** Client-side auth guard for dashboard pages: redirects to login if there's no
 *  token, and to the correct dashboard if the logged-in user's role doesn't
 *  match the page they're on (pass the role that page is meant for). */
export function useAuth(requiredRole?: UserRole) {
  const router = useRouter();
  const hasToken = typeof window !== "undefined" && TokenUtil.exists();

  const { data, isLoading, isError } = useGetMeQuery(undefined, { skip: !hasToken });
  const user = data?.data;

  useEffect(() => {
    if (!hasToken) {
      router.replace("/auth/login");
      return;
    }
    if (isError) {
      TokenUtil.remove();
      router.replace("/auth/login");
      return;
    }
    if (user && requiredRole && user.role !== requiredRole) {
      router.replace(dashboardPathForRole(user.role));
    }
  }, [hasToken, isError, user, requiredRole, router]);

  return { user, isLoading: isLoading || !hasToken, isReady: !!user };
}

export function logout(router: ReturnType<typeof useRouter>) {
  TokenUtil.remove();
  router.replace("/auth/login");
}
