"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useVerifyEmailMutation, getErrorMessage } from "@/services";
import { AuthError, Button } from "../shared";

export function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [verifyEmail, { isLoading }] = useVerifyEmailMutation();
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    verifyEmail({ token })
      .unwrap()
      .then(() => setStatus("success"))
      .catch((err) => {
        setError(getErrorMessage(err));
        setStatus("error");
      });
    // Only run once per token — deliberately omitting verifyEmail from deps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (!token) {
    return <AuthError message="This verification link is missing its token." />;
  }

  if (status === "idle" || isLoading) {
    return <p className="text-sm text-slate-400">Verifying your email…</p>;
  }

  if (status === "error") {
    return <AuthError message={error} />;
  }

  return (
    <div className="space-y-4">
      <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
        Your email has been verified.
      </p>
      <Button className="w-full" onClick={() => router.push("/auth/login")}>
        Go to sign in
      </Button>
    </div>
  );
}
