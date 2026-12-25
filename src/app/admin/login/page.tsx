import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminLoginPage() {
  const db = await readCmsDb();
  const initials = db.settings.siteName.slice(0, 2).toUpperCase();

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-[#161616] px-4 py-16 pb-28">
      <div
        aria-hidden
        className="pointer-events-none absolute top-[-18%] left-1/2 h-[380px] w-[640px] -translate-x-1/2 rounded-full bg-white/[0.04] blur-[80px]"
      />

      <div className="relative z-10 w-full max-w-[400px]">
        <div className="rounded-3xl bg-[linear-gradient(165deg,#2a2a2a_0%,#222_48%,#1d1d1d_100%)] p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_28px_80px_rgba(0,0,0,0.5)] outline outline-1 outline-white/[0.12] sm:p-9">
          <div className="mb-8 flex flex-col items-center text-center">
            {db.settings.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={db.settings.logoUrl}
                alt={db.settings.siteName}
                className="mb-5 h-12 w-auto object-contain"
              />
            ) : (
              <span className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-primary text-lg font-bold tracking-tight text-black">
                {initials}
              </span>
            )}
            <h1 className="text-[1.65rem] font-semibold tracking-tight text-white">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-white/50">
              Sign in to {db.settings.siteName}
            </p>
          </div>

          <LoginForm />
        </div>

        <div className="mt-6 flex items-center justify-center gap-3 text-[12px] text-white/38">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-3.5" />
            Back to site
          </Link>
          <span className="h-3 w-px bg-white/15" />
          <span>Powered by 2H Websolutions</span>
        </div>
      </div>
    </div>
  );
}
