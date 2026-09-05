import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { AuthFooterLink, AuthLink, AuthSplitLayout } from "../shared";

export function ForgotPasswordPageContent() {
  return (
    <AuthSplitLayout
      variant="login"
      title="Forgot password"
      subtitle="Enter your email and we'll send you a reset link."
      footer={
        <div className="space-y-3 text-center">
          <p className="text-sm text-slate-600">
            Remembered it? <AuthLink href="/auth/login">Sign in</AuthLink>
          </p>
          <AuthFooterLink href="/">← Back to home</AuthFooterLink>
        </div>
      }
    >
      <ForgotPasswordForm />
    </AuthSplitLayout>
  );
}
