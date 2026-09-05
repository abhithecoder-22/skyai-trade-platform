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
      <div className="max-w-xl space-y-8">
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

        <form onSubmit={handleProfileSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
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

        <form onSubmit={handlePasswordSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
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
      </div>
    </DashboardShell>
  );
}
