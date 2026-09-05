"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useResetPasswordMutation, getErrorMessage } from "@/services";
import { AuthError, Button, InputField } from "../shared";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <AuthError message="This reset link is missing its token. Request a new one from the forgot password page." />
    );
  }

  if (done) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Password updated. You can now sign in with your new password.
        </p>
        <Button className="w-full" onClick={() => router.push("/auth/login")}>
          Go to sign in
        </Button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await resetPassword({ token, newPassword }).unwrap();
      setDone(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <AuthError message={error} />}

      <InputField
        label="New password"
        name="newPassword"
        type="password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        placeholder="Enter your new password"
        required
        minLength={8}
        autoComplete="new-password"
      />

      <Button type="submit" loading={isLoading} className="w-full">
        Reset password
      </Button>
    </form>
  );
}
