"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useResendVerificationMutation,
  getErrorMessage,
} from "@/services";
import { DashboardShell } from "@/components/dashboard/shared";
import { Button, InputField } from "@/components/auth/shared";

export function ProfileContent() {
  const { user, isLoading: authLoading } = useAuth();
  const [updateProfile, { isLoading: savingProfile }] = useUpdateProfileMutation();
  const [changePassword, { isLoading: savingPassword }] = useChangePasswordMutation();
  const [resendVerification, { isLoading: resending, isSuccess: resent }] = useResendVerificationMutation();

  const [profileForm, setProfileForm] = useState({ fullName: "", companyName: "", country: "" });
  const [profileError, setProfileError] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);

  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "" });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaved, setPasswordSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({ fullName: user.fullName, companyName: user.companyName ?? "", country: user.country ?? "" });
    }
  }, [user]);

  if (authLoading || !user) return null;

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError("");
    setProfileSaved(false);
    try {
      await updateProfile({
        fullName: profileForm.fullName,
        companyName: profileForm.companyName || undefined,
        country: profileForm.country ? profileForm.country.toUpperCase() : undefined,
      }).unwrap();
      setProfileSaved(true);
    } catch (err) {
      setProfileError(getErrorMessage(err));
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSaved(false);
    try {
      await changePassword(passwordForm).unwrap();
      setPasswordSaved(true);
      setPasswordForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setPasswordError(getErrorMessage(err));
    }
  };

  return (
    <DashboardShell role={user.role} userName={user.fullName} title="Profile">
      <div className="space-y-6">
        {!user.emailVerified && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-sm text-amber-800">
              {resent ? "Verification email sent — check your inbox." : "Your email address isn't verified yet."}
            </p>
            {!resent && (
              <Button
                type="button"
                variant="secondary"
                className="h-9 px-3"
                loading={resending}
                onClick={() => resendVerification({ email: user.email })}
              >
                Resend verification email
              </Button>
            )}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleProfileSubmit} className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">Account details</h2>
          {profileError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{profileError}</p>}
          {profileSaved && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Saved.</p>}

          <InputField label="Email" name="email" value={user.email} disabled className="opacity-60" />
          <InputField
            label="Full name"
            name="fullName"
            required
            value={profileForm.fullName}
            onChange={(e) => setProfileForm((f) => ({ ...f, fullName: e.target.value }))}
          />
          <InputField
            label="Company name (optional)"
            name="companyName"
            value={profileForm.companyName}
            onChange={(e) => setProfileForm((f) => ({ ...f, companyName: e.target.value }))}
          />
          <InputField
            label="Country (ISO 2-letter, optional)"
            name="country"
            maxLength={2}
            value={profileForm.country}
            onChange={(e) => setProfileForm((f) => ({ ...f, country: e.target.value }))}
            placeholder="US"
          />

          <div className="flex justify-end">
            <Button type="submit" loading={savingProfile}>
              Save changes
            </Button>
          </div>
        </form>

        {user.authProvider === "GOOGLE" ? (
          <div className="h-fit rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Change password</h2>
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
              <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true" className="shrink-0">
                <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.71-1.57 2.68-3.88 2.68-6.62z" />
                <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z" />
                <path fill="#FBBC05" d="M3.97 10.72A5.4 5.4 0 0 1 3.68 9c0-.6.1-1.18.28-1.72V4.95H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.05l3.01-2.33z" />
                <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z" />
              </svg>
              You sign in with Google — there's no SKYAI password to change here. Manage your password from your Google account instead.
            </p>
          </div>
        ) : (
          <form onSubmit={handlePasswordSubmit} className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Change password</h2>
            {passwordError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{passwordError}</p>}
            {passwordSaved && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Password updated.</p>}

            <InputField
              label="Current password"
              name="currentPassword"
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm((f) => ({ ...f, currentPassword: e.target.value }))}
            />
            <InputField
              label="New password"
              name="newPassword"
              type="password"
              required
              minLength={8}
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm((f) => ({ ...f, newPassword: e.target.value }))}
            />

            <div className="flex justify-end">
              <Button type="submit" loading={savingPassword}>
                Update password
              </Button>
            </div>
          </form>
        )}
        </div>
      </div>
    </DashboardShell>
  );
}
