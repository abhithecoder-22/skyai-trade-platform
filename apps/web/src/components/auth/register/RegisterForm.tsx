"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { UserRole } from "@/models";
import { getErrorMessage, useRegisterMutation } from "@/services";
import { AuthError, Button, GoogleAuthButton, InputField } from "../shared";
import { RoleSelector } from "./RoleSelector";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = (searchParams.get("role")?.toUpperCase() as UserRole) ?? "BUYER";

  const [register, { isLoading }] = useRegisterMutation();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Extract<UserRole, "BUYER" | "SELLER">>(
    defaultRole === "SELLER" ? "SELLER" : "BUYER"
  );
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await register({ email, password, fullName, role }).unwrap();
      router.push("/auth/login");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <AuthError message={error} />}

      <div className="space-y-2">
        <span className="block text-sm font-medium text-slate-700">I am a</span>
        <RoleSelector value={role} onChange={setRole} />
      </div>

      <InputField
        label="Full name"
        name="fullName"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        placeholder="Jane Seller"
        required
        autoComplete="name"
      />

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

      <InputField
        label="Password"
        name="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Min. 8 characters"
        minLength={8}
        required
        autoComplete="new-password"
      />

      <Button type="submit" loading={isLoading} className="w-full">
        Create account
      </Button>

      <GoogleAuthButton label="Sign up with Google" role={role} />

      <p className="text-center text-xs leading-relaxed text-slate-400">
        By signing up you agree to our Terms of Service and Privacy Policy.
      </p>
    </form>
  );
}
