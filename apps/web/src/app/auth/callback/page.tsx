"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { dashboardPathForRole } from "@/hooks/useAuth";
import type { UserRole } from "@/models";
import { getErrorMessage, useGoogleOAuthMutation } from "@/services";
import { TokenUtil, supabase } from "@/utils";

function isBuyerOrSeller(value: string | null): value is Extract<UserRole, "BUYER" | "SELLER"> {
  return value === "BUYER" || value === "SELLER";
}

/** Landing page Supabase redirects to after `signInWithOAuth({ provider: "google" })`
 *  completes. Exchanges the resulting Supabase session for our own app JWT via
 *  POST /auth/oauth/google, then sends the user to their dashboard. The `role`
 *  query param (set by GoogleAuthButton on the register page) tells the backend
 *  which role to create a brand-new account with — ignored for an existing one. */
function AuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [googleOAuth] = useGoogleOAuthMutation();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function run() {
      if (!supabase) {
        setError("Google sign-in is not configured.");
        return;
      }

      const { data, error: sessionError } = await supabase.auth.getSession();
      const accessToken = data.session?.access_token;
      if (sessionError || !accessToken) {
        setError("Google sign-in failed. Please try again.");
        return;
      }

      const roleParam = searchParams.get("role");
      const role = isBuyerOrSeller(roleParam) ? roleParam : undefined;

      try {
        const result = await googleOAuth({ accessToken, role }).unwrap();
        TokenUtil.set(result.data.token);
        router.replace(dashboardPathForRole(result.data.user.role));
      } catch (err) {
        setError(getErrorMessage(err));
      }
    }

    void run();
  }, [googleOAuth, router, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="text-center">
        <p className="text-sm font-medium text-slate-600">
          {error ?? "Signing you in with Google…"}
        </p>
        {error && (
          <a href="/auth/login" className="mt-3 inline-block text-sm font-medium text-brand-600">
            Back to login
          </a>
        )}
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <p className="text-sm font-medium text-slate-600">Signing you in with Google…</p>
        </div>
      }
    >
      <AuthCallbackInner />
    </Suspense>
  );
}
