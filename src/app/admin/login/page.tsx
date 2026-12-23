import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminSession } from "@/lib/auth";
import { readCmsDb } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const db = await readCmsDb();

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-black px-4 py-12">
      {/* Ambient dark radial + lime glow matching 2H Central Hub AuthLayout */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(198,245,50,0.15)_0%,transparent_60%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(0,0,0,0.75)_100%)]"
      />

      <div className="relative z-10 w-full max-w-[30rem] overflow-hidden rounded-2xl bg-[#1a1a1a] shadow-[0_40px_120px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.08)]">
        {/* Signature 2H brand accent bar */}
        <div
          aria-hidden
          className="h-1 w-full bg-gradient-to-r from-transparent via-primary to-transparent"
        />

        <div className="px-8 pt-9 pb-0 text-center sm:px-10 sm:pt-10">
          <div className="mb-6 flex flex-col items-center gap-2.5">
            {db.settings.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={db.settings.logoUrl}
                alt={db.settings.siteName}
                className="h-10 w-auto object-contain"
              />
            ) : (
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-base font-bold tracking-tight text-black shadow-[0_12px_28px_-10px_rgba(198,245,50,0.65)]">
                {db.settings.siteName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <span className="rounded-md bg-white/5 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
              {db.settings.siteName} · Admin
            </span>
          </div>

          <div className="mx-auto mb-6 h-px w-16 bg-white/10" />

          <h1 className="text-[1.6rem] font-semibold tracking-tight text-white">
            Welcome back
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Sign in with your administrator email and password to manage pages,
            media, and site settings.
          </p>
        </div>

        <div className="px-8 pt-7 pb-9 sm:px-10 sm:pb-10">
          <LoginForm />

          <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-5 text-xs text-white/45">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <ArrowLeft className="size-3.5" />
              Back to site
            </Link>
            <span>CMS Template</span>
          </div>
        </div>
      </div>
    </div>
  );
}
