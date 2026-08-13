import { LoginForm } from "./LoginForm";
import { AuthFooterLink, AuthLink, AuthSplitLayout } from "../shared";

export function LoginPageContent() {
  return (
    <AuthSplitLayout
      variant="login"
      title="Sign in"
      subtitle="Welcome back. Enter your details below."
      footer={
        <div className="space-y-3 text-center">
          <p className="text-sm text-slate-600">
            Don&apos;t have an account? <AuthLink href="/auth/register">Sign up</AuthLink>
          </p>
          <AuthFooterLink href="/">← Back to home</AuthFooterLink>
        </div>
      }
    >
      <LoginForm />
    </AuthSplitLayout>
  );
}
