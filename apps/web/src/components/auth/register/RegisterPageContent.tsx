import { Suspense } from "react";
import { RegisterForm } from "./RegisterForm";
import { AuthFooterLink, AuthLink, AuthSplitLayout } from "../shared";

function RegisterFormFallback() {
  return <div className="h-72 animate-pulse rounded-lg bg-slate-100" />;
}

export function RegisterPageContent() {
  return (
    <AuthSplitLayout
      variant="register"
      title="Create account"
      subtitle="Get started with SKYAI in a few simple steps."
      footer={
        <div className="space-y-3 text-center">
          <p className="text-sm text-slate-600">
            Already have an account? <AuthLink href="/auth/login">Sign in</AuthLink>
          </p>
          <AuthFooterLink href="/">← Back to home</AuthFooterLink>
        </div>
      }
    >
      <Suspense fallback={<RegisterFormFallback />}>
        <RegisterForm />
      </Suspense>
    </AuthSplitLayout>
  );
}
