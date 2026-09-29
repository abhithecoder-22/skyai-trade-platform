"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getErrorMessage, useLoginMutation } from "@/services";
import { TokenUtil } from "@/utils";
import { AuthError, Button, GoogleAuthButton, InputField } from "../shared";

export function LoginForm() {
  const router = useRouter();
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const result = await login({ email, password }).unwrap();
      TokenUtil.set(result.data.token);

      const role = result.data.user.role;
      if (role === "SELLER") router.push("/dashboard/seller");
      else if (role === "ADMIN") router.push("/dashboard/admin");
      else router.push("/dashboard/buyer");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <AuthError message={error} />}

      <InputField
        label="Email"
        name="email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        required
        autoComplete="email"
      />

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="text-sm font-medium text-slate-700">
            Password
          </label>
          <Link href="/auth/forgot-password" className="text-xs font-medium text-brand-600 hover:text-brand-700">
            Forgot password?
          </Link>
        </div>
        <input
          id="password"
          name="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
          autoComplete="current-password"
          className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      <Button type="submit" loading={isLoading} className="w-full">
        Sign in
      </Button>

      <GoogleAuthButton label="Sign in with Google" />
    </form>
  );
}
