import { AuthBrand } from "./AuthBrand";
import { AuthHero } from "./AuthHero";

interface AuthSplitLayoutProps {
  variant: "login" | "register";
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

export function AuthSplitLayout({
  variant,
  title,
  subtitle,
  children,
  footer,
}: AuthSplitLayoutProps) {
  return (
    <div className="min-h-screen bg-white">
      <div className="flex min-h-screen flex-col lg:flex-row">
        {/* Left panel — desktop only, no overlap */}
        <aside className="relative hidden overflow-hidden lg:block lg:w-[480px] lg:shrink-0 xl:w-[560px] 2xl:w-[640px]">
          <div className="h-full min-h-screen">
            <AuthHero variant={variant} />
          </div>
        </aside>

        {/* Right panel — form centered, scrolls if tall */}
        <main className="relative z-10 flex min-h-screen flex-1 flex-col">
          <div className="flex items-center border-b border-slate-100 px-5 py-4 lg:hidden">
            <AuthBrand />
          </div>

          <div className="flex flex-1 items-center justify-center overflow-y-auto px-5 py-10 sm:px-10 lg:px-16 xl:px-20">
            <div className="my-auto w-full max-w-[400px] py-4 lg:max-w-[440px] xl:max-w-[500px]">
              <div className="mb-8 text-center">
                <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                  {title}
                </h1>
                <p className="mt-2 text-sm text-slate-500 sm:text-base">{subtitle}</p>
              </div>

              <div className="relative z-10">{children}</div>

              <div className="relative z-10 mt-8 text-center">{footer}</div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
