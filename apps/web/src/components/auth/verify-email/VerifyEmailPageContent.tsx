import { Suspense } from "react";
import { VerifyEmailForm } from "./VerifyEmailForm";
import { AuthFooterLink, AuthSplitLayout } from "../shared";

export function VerifyEmailPageContent() {
  return (
    <AuthSplitLayout
      variant="login"
      title="Verify email"
      subtitle="Confirming your SKYAI account."
      footer={<AuthFooterLink href="/">← Back to home</AuthFooterLink>}
    >
      <Suspense fallback={null}>
        <VerifyEmailForm />
      </Suspense>
    </AuthSplitLayout>
  );
}
