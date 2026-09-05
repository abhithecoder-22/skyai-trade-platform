import { Suspense } from "react";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { AuthFooterLink, AuthSplitLayout } from "../shared";

export function ResetPasswordPageContent() {
  return (
    <AuthSplitLayout
      variant="login"
      title="Reset password"
      subtitle="Choose a new password for your account."
      footer={<AuthFooterLink href="/">← Back to home</AuthFooterLink>}
    >
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </AuthSplitLayout>
  );
}
