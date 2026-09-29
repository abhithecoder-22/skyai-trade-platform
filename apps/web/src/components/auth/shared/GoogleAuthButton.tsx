"use client";

import { useState } from "react";
import { supabase } from "@/utils";

// Toggle in .env with NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true/false — off by
// default until Google is configured as an OAuth provider in the Supabase
// dashboard (Authentication > Providers > Google). See
// docs/CLIENT_REQUIREMENTS.md for the setup steps.
const GOOGLE_AUTH_ENABLED = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";

interface GoogleAuthButtonProps {
  label?: string;
  /** Role to create the account with if this is a brand-new Google sign-in —
   *  ignored for an existing account. Omit on the login page (no role choice
   *  there); pass the selected role from the register page's role selector. */
  role?: "BUYER" | "SELLER";
}

export function GoogleAuthButton({ label = "Continue with Google", role }: GoogleAuthButtonProps) {
  const [error, setError] = useState("");

  if (!GOOGLE_AUTH_ENABLED) return null;

  const handleClick = async () => {
    setError("");
    if (!supabase) {
      setError("Google sign-in is not configured.");
      return;
    }
    const redirectTo = new URL("/auth/callback", window.location.origin);
    if (role) redirectTo.searchParams.set("role", role);

    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectTo.toString() },
    });
    if (oauthError) setError(oauthError.message);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">or</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <button
        type="button"
        onClick={handleClick}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 transition hover:bg-slate-50"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.71-1.57 2.68-3.88 2.68-6.62z"
          />
          <path
            fill="#34A853"
            d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z"
          />
          <path
            fill="#FBBC05"
            d="M3.97 10.72A5.4 5.4 0 0 1 3.68 9c0-.6.1-1.18.28-1.72V4.95H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.05l3.01-2.33z"
          />
          <path
            fill="#EA4335"
            d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"
          />
        </svg>
        {label}
      </button>

      {error && <p className="text-center text-xs text-red-600">{error}</p>}
    </div>
  );
}
